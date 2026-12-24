// Live play for Orrery: who is here, what they are flying, and who is ahead. The
// game itself does the work (server/live.js in github.com/TanishSen/orrery). This
// gives it a place to run and a Redis database to keep things in.
//
// Players are spread over as many copies of this function as Vercel starts, and
// each copy hears about the others through the database.

import { AsyncLocalStorage } from "node:async_hooks";
import { upgradeWebSocket, waitUntil } from "@vercel/functions";
import { Redis } from "ioredis";
import { LARGEST, createLive, type Live } from "orrery/server/live.js";
import { createRedisStore } from "orrery/server/redis.js";

const TURN = 270_000; // when to ask a browser for a new connection, a little before maxDuration

// Previews, development and tests get players of their own, away from the real ones.
const { VERCEL_ENV: where = "development" } = process.env;
const space = where === "production" ? "orrery" : `orrery:${where}`;

let live: Live | null | undefined;

// Null until a database is connected. The game then keeps scores on the device.
function game() {
  if (live !== undefined) return live;
  const url = process.env.REDIS_URL || process.env.KV_URL;
  if (!url) return (live = null);
  const redis = new Redis(url, { maxRetriesPerRequest: 2 });
  redis.on("error", (error) => console.error("Orrery database:", error.message));
  return (live = createLive({ store: createRedisStore({ redis, space }), times: { turn: TURN } }));
}

// Only pages of this site may connect, so no other site can play as its visitors.
function fromHere(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

const refuse = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

export async function openLine(request: Request) {
  if (request.headers.get("upgrade")?.toLowerCase() !== "websocket") return refuse(426, "This address is for live play.");
  if (!fromHere(request)) return refuse(403, "Only the game may connect.");
  const orrery = game();
  if (!orrery) return refuse(503, "There is no database yet.");
  // Vercel writes this header itself. It is only used to slow down floods, and only a hash is kept.
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  // A connection closes long after this returns, and Vercel would no longer know which
  // request is asking it to wait for the last of the work.
  const inThisRequest = AsyncLocalStorage.snapshot();
  const keepAlive = (work: Promise<unknown>) => inThisRequest(() => waitUntil(work));
  return upgradeWebSocket((socket) => orrery.accept(socket, { address, keepAlive }), { maxPayload: LARGEST });
}
