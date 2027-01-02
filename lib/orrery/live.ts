// Scores for Orrery. The game itself does the work (server/live.js in
// github.com/TanishSen/orrery): it flies every trip again and keeps the ten best.
// This gives it a place to run and a Redis database to keep them in.
//
// Showing who else is playing is switched off for now, because it used up the free
// database's 500,000 commands in three days. To bring it back, take out
// `together: false` and createSparingStore here, and data-scores-only and data-board-at in
// scripts/copy-orrery.mjs. Until then pages only connect to begin and to hand in a trip.

import { AsyncLocalStorage } from "node:async_hooks";
import { upgradeWebSocket, waitUntil } from "@vercel/functions";
import { Redis } from "ioredis";
import { LARGEST, createLive, type Live } from "orrery/server/live.js";
import { createRedisStore } from "orrery/server/redis.js";
import { createSparingStore } from "orrery/server/sparing.js";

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
  const store = createSparingStore(createRedisStore({ redis, space }));
  return (live = createLive({ store, together: false, times: { turn: TURN } }));
}

// Only pages of this site may connect, so no other site can play as its visitors.
function fromHere(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}

const refuse = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

// The ten best for a page that isn't connected. Vercel keeps the answer for half a minute, so
// however many pages ask, the database hears of it twice a minute at most in each region.
const KEEP = "public, max-age=0, s-maxage=30, stale-while-revalidate=60";

export async function readBoard() {
  const orrery = game();
  if (!orrery) return refuse(503, "There is no database yet.");
  try {
    return Response.json({ players: await orrery.board() }, { headers: { "cache-control": KEEP } });
  } catch (error) {
    console.error("Orrery board:", error);
    return refuse(503, "The board can't be read now.");
  }
}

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
