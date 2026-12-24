// The top players of Orrery. Scores live in a Redis database, one best score for
// each name. A score only counts once the run behind it has been flown again
// here, so nobody can send a number they didn't earn.

import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { nameId, nameProblem, tidyName } from "orrery/src/names.js";
import { replay } from "orrery/src/replay.js";
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from "obscenity";

const SHOWN = 10;
const SENDS_A_MINUTE = 20;

// Previews, development and tests get boards of their own, away from the real one.
const { VERCEL_ENV: where = "development" } = process.env;
const space = where === "production" ? "orrery" : `orrery:${where}`;
const SCORES = `${space}:scores`; // name id -> best score
const PLAYERS = `${space}:players`; // name id -> { name, planets }
const OWNERS = `${space}:owners`; // name id -> a hash of the key that claimed it

const rude = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });

export type Player = { name: string; score: number; planets: number };
type You = { name: string; score: number; rank: number };
type Answer = { status: number; body: { error: string } | { players: Player[] | null; you: You | null } };

let redis: Redis | null | undefined;

// Null until a database is connected. The game then keeps scores on the device.
function database() {
  if (redis !== undefined) return redis;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  // Left to itself the client would turn a player called "123" into a number.
  redis = url && token ? new Redis({ url, token, automaticDeserialization: false }) : null;
  return redis;
}

// Each of these runs as one step in the database, so players sending scores at the
// same moment can't mix one run's score with another's planets.

// Claims the name if it's free, then keeps the score if it's the owner's best yet.
// Returns 0 when somebody else has the name.
const SAVE = `
redis.call("HSETNX", KEYS[3], ARGV[1], ARGV[5])
if redis.call("HGET", KEYS[3], ARGV[1]) ~= ARGV[5] then return 0 end
local best = redis.call("ZSCORE", KEYS[1], ARGV[1])
if not best or math.floor(tonumber(best)) < tonumber(ARGV[2]) then
  redis.call("ZADD", KEYS[1], ARGV[3], ARGV[1])
  redis.call("HSET", KEYS[2], ARGV[1], ARGV[4])
end
return 1`;

// The top players and the one who asked, each as { details, score }.
const READ = `
local function about(id) return { redis.call("HGET", KEYS[2], id), redis.call("ZSCORE", KEYS[1], id) } end
local top = {}
for i, id in ipairs(redis.call("ZREVRANGE", KEYS[1], 0, ARGV[1] - 1)) do top[i] = about(id) end
return { top, about(ARGV[2]), redis.call("ZREVRANK", KEYS[1], ARGV[2]) }`;

type Row = [details: string | null, score: string | null];

const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const refuse = (status: number, error: string): Answer => ({ status, body: { error } });
// No database yet is not a fault: the game sees there is no shared board.
const CLOSED: Answer = { status: 200, body: { players: null, you: null } };

// Whoever got to a score first stays ahead of a later tie. The whole part is the
// score, and the fraction falls as time goes by.
const ranked = (score: number) => score + 1 - Date.now() / 1e13;

export async function readBoard(name?: string | null): Promise<Answer> {
  const db = database();
  if (!db) return CLOSED;

  const id = name && !nameProblem(name) ? nameId(name) : "";
  const [top, own, rank] = await db.eval<[number, string], [Row[], Row, number | null]>(READ, [SCORES, PLAYERS], [SHOWN, id]);
  const player = ([details, score]: Row): Player[] =>
    details && score ? [{ ...(JSON.parse(details) as Omit<Player, "score">), score: Math.floor(Number(score)) }] : [];

  const [mine] = player(own);
  const you = mine && rank !== null ? { name: mine.name, score: mine.score, rank: Number(rank) + 1 } : null;
  return { status: 200, body: { players: top.flatMap(player), you } };
}

export async function saveScore(sent: unknown, address: string): Promise<Answer> {
  const db = database();
  if (!db) return CLOSED;

  // Count first, so a flood of made-up runs is turned away before any are flown.
  const visitor = `${space}:sends:${hash(address).slice(0, 24)}:${Math.floor(Date.now() / 60000)}`;
  const [sends] = await db.pipeline().incr(visitor).expire(visitor, 90).exec<[number, number]>();
  if (Number(sends) > SENDS_A_MINUTE) return refuse(429, "Too many scores at once. Try again in a minute.");

  const { name, key, run } = (sent && typeof sent === "object" ? sent : {}) as Record<string, unknown>;
  const problem = typeof name === "string" ? nameProblem(name) : "Add a name.";
  if (problem) return refuse(422, problem);
  if (rude.hasMatch(tidyName(name))) return refuse(422, "Pick another name.");
  if (typeof key !== "string" || !/^[0-9a-f]{32}$/.test(key)) return refuse(400, "That score could not be checked.");

  const flight = replay(run);
  if (!flight || flight.score < 1) return refuse(400, "That score could not be checked.");

  // The first device to use a name keeps it.
  const player = JSON.stringify({ name: tidyName(name), planets: flight.planets });
  const kept = await db.eval(SAVE, [SCORES, PLAYERS, OWNERS], [nameId(name), flight.score, ranked(flight.score), player, hash(key)]);
  if (!Number(kept)) return refuse(409, "Somebody else has that name. Pick another.");
  return readBoard(tidyName(name));
}
