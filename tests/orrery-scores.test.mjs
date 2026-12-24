import assert from "node:assert/strict";
import { after, test } from "node:test";
import { STEP, createGame, release, shouldRelease, step } from "orrery/src/engine.js";
import { replay } from "orrery/src/replay.js";
import { startRedis } from "./redis.mjs";

const redis = await startRedis();
process.env.KV_REST_API_URL = redis.url;
process.env.VERCEL_ENV = redis.space; // a board nobody has used yet
process.env.KV_REST_API_TOKEN = "test";
const { readBoard, saveScore } = await import("../lib/orrery/scores.ts");
after(() => redis.stop());

// Flies a game until it has at least `goal` points, then misses on purpose.
function fly(seed, goal) {
  const game = createGame({ seed, heading: 0 });
  const run = { seed, wide: true, start: -1, releases: [] };
  for (let now = 0; now < 200000; now++) {
    const c = game.comet;
    const away = game.planets
      .slice(game.at + 1)
      .every((p) => (p.x - c.x) * Math.cos(c.heading) + (p.y - c.y) * Math.sin(c.heading) < 0);
    if ((game.score >= goal ? away : shouldRelease(game)) && release(game)) run.releases.push(now);
    if (step(game, STEP).some((e) => e.type === "lost")) return { run, score: game.score };
  }
  throw new Error("the comet was never lost");
}

const key = (letter) => letter.repeat(32);
let visitor = 0;
const save = (sent, address = `visitor ${visitor++}`) => saveScore(sent, address);
const scores = (body) => body.players.map((p) => [p.name, p.score]);

test("players are ranked by their best score", async () => {
  assert.deepEqual((await readBoard()).body, { players: [], you: null });
  const [low, high, higher] = [fly(1, 5), fly(2, 9), fly(6, 14)];

  await save({ name: "Asha", key: key("a"), run: low.run });
  const ravi = await save({ name: "  Ravi ", key: key("b"), run: high.run });
  assert.deepEqual(ravi.body.you, { name: "Ravi", score: high.score, rank: 1 });

  const better = await save({ name: "Asha", key: key("a"), run: higher.run });
  assert.deepEqual(scores(better.body), [["Asha", higher.score], ["Ravi", high.score]]);
  const worse = await save({ name: "ASHA", key: key("a"), run: low.run });
  assert.deepEqual(worse.body.you, { name: "Asha", score: higher.score, rank: 1 });
});

test("two scores sent at once keep the better one, with its own planets", async () => {
  const [good, poor] = [fly(8, 12), fly(9, 3)];
  for (const runs of [[good, poor], [poor, good]]) {
    const name = `Twice ${runs[0].score}`;
    await Promise.all(runs.map(({ run }) => save({ name, key: key("a"), run })));
    const { body } = await readBoard();
    const { score, planets } = body.players.find((p) => p.name === name);
    assert.deepEqual([score, planets], [good.score, replay(good.run).planets]);
  }
});

test("a name belongs to whoever used it first", async () => {
  const { status, body } = await save({ name: "asha", key: key("c"), run: fly(3, 20).run });
  assert.equal(status, 409);
  assert.match(body.error, /Somebody else/);
});

test("a name taken back by the site can't be used again, even by a score already on its way", async () => {
  const sent = (goal) => save({ name: "Gone", key: key("a"), run: fly(12, goal).run });
  const { score } = (await sent(4)).body.you;
  const [, late] = await Promise.all([redis.send([["HSET", `orrery:${redis.space}:owners`, "gone", "removed"]]), sent(25)]);
  assert.ok([200, 409].includes(late.status));
  assert.equal((await sent(30)).status, 409);
  const { you } = (await readBoard("Gone")).body;
  assert.equal(you.score === score, late.status === 409);
});

test("a score that wasn't flown is turned away", async () => {
  const { run } = fly(4, 6);
  for (const sent of [
    { name: "Cheat", key: key("d"), score: 9999 },
    { name: "Cheat", key: key("d"), run: { ...run, releases: [...run.releases, 1, 2] } },
    { name: "Cheat", key: "short", run },
    { name: "Cheat", run },
  ]) {
    assert.equal((await save(sent)).status, 400);
  }
  for (const sent of [null, 7, "text", {}, { name: 5, run }]) assert.equal((await save(sent)).status, 422);
});

test("rude names and odd ones are turned away", async () => {
  const { run } = fly(4, 6);
  for (const name of ["sh1thead", "<b>hi</b>", "x", "x".repeat(17)]) {
    assert.equal((await save({ name, key: key("d"), run })).status, 422, name);
  }
});

test("only ten are shown, and a player outside them is told where they stand", async () => {
  for (let i = 0; i < 10; i++) await save({ name: `Player ${i}`, key: key("e"), run: fly(20 + i, 8 + i).run });
  await save({ name: "123", key: key("f"), run: fly(40, 2).run });
  const { body } = await readBoard("123");
  assert.equal(body.players.length, 10);
  assert.equal(body.you.name, "123");
  assert.equal(body.you.rank, 16);
});

test("too many scores from one place have to wait", async () => {
  const { run } = fly(4, 6);
  const all = await Promise.all(Array.from({ length: 24 }, () => save({ name: "x", key: key("d"), run }, "one place")));
  assert.equal(all.filter((a) => a.status === 429).length, 4);
});
