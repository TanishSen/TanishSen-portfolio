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
const noBoard = await none.readBoard();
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

test("without a database there is no live play, and no board", () => {
  for (const answer of [closed, noBoard]) assert.deepEqual([answer.status, answer.headers.get("cache-control")], [503, "no-store"]);
});

test("only a page of this site may connect, and only for live play", async () => {
  const [{ openLine }] = copies;
  assert.equal((await openLine(asking("http://site", {}))).status, 426);
  for (const origin of ["http://elsewhere", "null", undefined]) assert.equal((await openLine(asking(origin))).status, 403);
  const error = await new Promise((done) => connect(sites[0], "https://elsewhere.example").on("error", done));
  assert.match(error.message, /403/);
});

test("a score flown on one copy of the function is on the board of the other", async () => {
  const socket = connect(sites[0]);
  const over = new Promise((done) => socket.on("message", (data) => {
    const message = JSON.parse(data);
    if (message.t === "over" && message.score > 0) done(message);
  }));
  const vera = createPilot(socket, { name: "Vera", goal: () => 3 });
  socket.on("open", () => vera.hello());
  const { score, me } = await over;
  vera.stop();
  assert.equal(me.rank, 1);

  const ravi = visit(sites[1]);
  const { board, live } = await ravi.hears((m) => m.t === "welcome");
  assert.ok(board.some((p) => p.name === "Vera" && p.score >= score));
  assert.deepEqual(live.top, []); // nobody is told who is playing

  const answer = await copies[1].readBoard(); // the same without a connection
  assert.match(answer.headers.get("cache-control"), /s-maxage=30/);
  assert.deepEqual((await answer.json()).players, board);
});

test("a name and a PIN let the same player in on the other copy, and a wrong PIN doesn't", async () => {
  const first = visit(sites[0]);
  await first.hears((m) => m.t === "welcome");
  first.say({ t: "join", name: "Pinned" });
  const { me } = await first.hears((m) => m.t === "joined");
  first.say({ t: "pin", pin: "482915" });
  assert.equal((await first.hears((m) => m.t === "pin")).me.pin, true);

  const second = visit(sites[1]);
  await second.hears((m) => m.t === "welcome");
  second.say({ t: "signin", name: "Pinned", pin: "482916" });
  assert.match((await second.hears((m) => m.t === "signin")).problem, /don't go together/);
  const from = second.count;
  second.say({ t: "signin", name: "Pinned", pin: "482915" });
  assert.equal((await second.hears((m) => m.t === "signin", from)).me.id, me.id);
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
  const later = visit(sites[1]); // what somebody who comes now is told
  const { board } = await later.hears((m) => m.t === "welcome");
  assert.ok(!board.some((p) => p.name === "Cheat"));
});
