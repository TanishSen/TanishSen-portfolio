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

// Previews get a board of their own, away from the real one.
const space = process.env.VERCEL_ENV === "production" ? "orrery" : "orrery:test";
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
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  // Left to itself the client would turn a player called "123" into a number.
  redis = url && token ? new Redis({ url, token, automaticDeserialization: false }) : null;
  return redis;
}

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

  const top = (await db.zrange<string[]>(SCORES, 0, SHOWN - 1, { rev: true, withScores: true })).map(String);
  const ids = top.filter((_, i) => i % 2 === 0);
  const id = name && !nameProblem(name) ? nameId(name) : "";
  const wanted = id && !ids.includes(id) ? [...ids, id] : ids;
  // With its own parsing off, the client answers with plain lists of text.
  const [saved, rank, best] = wanted.length
    ? await db.pipeline().hmget(PLAYERS, ...wanted).zrevrank(SCORES, id).zscore(SCORES, id).exec<[(string | null)[], number | null, string | null]>()
    : [[], null, null];
  const about = (id: string) => {
    const text = saved[wanted.indexOf(id)];
    return text ? (JSON.parse(text) as Omit<Player, "score">) : null;
  };

  const players = ids.flatMap((id, i) => {
    const player = about(id);
    return player ? [{ ...player, score: Math.floor(Number(top[i * 2 + 1])) }] : [];
  });
  const mine = id && best !== null && rank !== null ? about(id) : null;
  const you = mine ? { name: mine.name, score: Math.floor(Number(best)), rank: Number(rank) + 1 } : null;
  return { status: 200, body: { players, you } };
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
  const id = nameId(name);
  const owner = hash(key);
  const [, held] = await db.pipeline().hsetnx(OWNERS, id, owner).hget(OWNERS, id).exec<[number, string]>();
  if (held !== owner) return refuse(409, "Somebody else has that name. Pick another.");

  const best = await db.zscore(SCORES, id);
  if (best === null || flight.score > Math.floor(Number(best))) {
    const player = JSON.stringify({ name: tidyName(name), planets: flight.planets });
    await db.pipeline().zadd(SCORES, { gt: true }, { score: ranked(flight.score), member: id }).hset(PLAYERS, { [id]: player }).exec();
  }
  return readBoard(tidyName(name));
}
