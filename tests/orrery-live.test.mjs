// Live play, as it runs on this site: real WebSockets, a real Redis, and the same
// function Vercel calls.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { Redis } from "ioredis";
import { createPilot } from "orrery/server/pilot.js";
import WebSocket from "ws";
import { startVercel } from "./vercel.mjs";

const url = `redis://127.0.0.1:${process.env.REDIS_PORT || 6379}`;
delete process.env.KV_URL;
delete process.env.REDIS_URL;
process.env.VERCEL_ENV = `test-${Date.now()}`; // players nobody else can see

const asking = (origin, headers = { upgrade: "websocket" }) =>
  new Request("http://site/api/orrery/live", { headers: { host: "site", ...(origin && { origin }), ...headers } });

// One copy of the function with no database, and two with, the way Vercel runs them.
const none = await import("../lib/orrery/live.ts?none");
const closed = await none.openLine(asking("http://site"));
process.env.REDIS_URL = url;
const copies = await Promise.all(["one", "two"].map((n) => import(`../lib/orrery/live.ts?${n}`)));
const sites = await Promise.all(copies.map(({ openLine }) => startVercel(openLine)));

const open = new Set();
function connect({ host }, origin = `http://${host}`) {
  const socket = new WebSocket(`ws://${host}/api/orrery/live`, { origin });
  open.add(socket);
  return socket;
}

// Somebody who only says what the test tells them to.
function visit(site) {
  const socket = connect(site);
  const heard = [];
  const waiting = new Set();
  socket.on("open", () => socket.send('{"t":"hello"}'));
  socket.on("message", (data) => {
    heard.push(JSON.parse(data));
    for (const look of waiting) look();
  });
  return {
    socket,
    say: (message) => socket.send(JSON.stringify(message)),
    // The first message that fits, whether or not it has come yet. With `from`, only
    // the ones after that many count.
    get count() {
      return heard.length;
    },
    hears: (fits, from = 0) =>
      new Promise((done, failed) => {
        const late = setTimeout(() => failed(new Error(`never heard ${fits}`)), 15_000);
        const look = () => {
          const found = heard.slice(from).find(fits);
          if (!found) return;
          clearTimeout(late);
          waiting.delete(look);
          done(found);
        };
        waiting.add(look);
        look();
      }),
  };
}

after(async () => {
  for (const socket of open) socket.terminate();
  await new Promise((done) => setTimeout(done, 600));
  await Promise.all(sites.flatMap((site) => site.late));
  const redis = new Redis(url);
  try {
    const keys = await redis.keys(`orrery:${process.env.VERCEL_ENV}:*`);
    if (keys.length) await redis.del(keys);
  } finally {
    redis.disconnect();
    setTimeout(() => process.exit(), 100); // the copies keep their own lines to the database
  }
});

test("without a database there is no live play", () => assert.equal(closed.status, 503));

test("only a page of this site may connect, and only for live play", async () => {
  const [{ openLine }] = copies;
  assert.equal((await openLine(asking("http://site", {}))).status, 426);
  for (const origin of ["http://elsewhere", "null", undefined]) assert.equal((await openLine(asking(origin))).status, 403);
  const error = await new Promise((done) => connect(sites[0], "https://elsewhere.example").on("error", done));
  assert.match(error.message, /403/);
});

test("players on two copies of the function see each other join, score and leave", async () => {
  const [asha, ravi] = sites.map(visit);
  for (const [player, name] of [[asha, "Asha"], [ravi, "Ravi"]]) {
    const { game, demo } = await player.hears((m) => m.t === "welcome");
    assert.ok(game.seed >= 0 && demo === false);
    player.say({ t: "join", name });
    assert.equal((await player.hears((m) => m.t === "joined")).me.name, name);
  }
  await asha.hears((m) => m.t === "live" && m.here === 2 && m.top.some((p) => p.name === "Ravi"));

  // Somebody who really flies, on the other copy.
  const socket = connect(sites[1]);
  const vera = createPilot(socket, { name: "Vera" });
  socket.on("open", () => vera.hello());
  const { top, playing } = await asha.hears((m) => m.t === "live" && m.top[0]?.name === "Vera" && m.top[0].score > 0);
  assert.equal(top[0].state, "playing");
  assert.equal(playing, 1);

  vera.stop();
  ravi.socket.close();
  await asha.hears((m) => m.t === "live" && m.here === 2 && m.top.some((p) => p.name === "Ravi" && p.state === "disconnected"));
  assert.ok(sites[1].late.length > 0); // Vercel was asked to wait while that was written down
});

test("a score sent by hand does nothing", async () => {
  const cheat = visit(sites[0]);
  const { game } = await cheat.hears((m) => m.t === "welcome");
  cheat.say({ t: "join", name: "Cheat" });
  await cheat.hears((m) => m.t === "joined");
  cheat.say({ t: "start", game: game.id, wide: true, start: -1 });
  cheat.say({ t: "over", game: game.id, score: 9999 });
  // Faster than the comet can fly, so it isn't looked at yet.
  cheat.say({ t: "fly", game: game.id, from: 0, releases: [100, 200], step: 90_000 });
  assert.ok((await cheat.hears((m) => m.t === "wait")).ms > 600_000);
  // Letting go before the start is no trip at all.
  const from = cheat.count;
  cheat.say({ t: "fly", game: game.id, from: 0, releases: [5, 4], step: 6 });
  assert.match((await cheat.hears((m) => m.t === "void", from)).reason, /could not be checked/);
  await cheat.hears((m) => m.t === "live" && m.top.some((p) => p.name === "Cheat")); // it has been written down
  await new Promise((done) => setTimeout(done, 700)); // and so has the end of the trip
  const later = visit(sites[1]); // what somebody who comes now is told
  const { live, board } = await later.hears((m) => m.t === "welcome");
  assert.equal(live.top.find((p) => p.name === "Cheat").score, 0);
  assert.ok(!board.some((p) => p.name === "Cheat"));
});
