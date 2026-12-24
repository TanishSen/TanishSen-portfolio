// A stand-in for the Redis database, with only the commands the scoreboard uses.
// It keeps everything in memory and answers in Upstash's REST format.
import { createServer } from "node:http";

export async function startRedis() {
  const keys = new Map();
  const map = (key) => keys.get(key) ?? keys.set(key, new Map()).get(key);
  const ranked = (key) => [...map(key)].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1));

  const commands = {
    incr: (key) => keys.set(key, (keys.get(key) ?? 0) + 1).get(key),
    expire: () => 1,
    hsetnx: (key, field, value) => (map(key).has(field) ? 0 : (map(key).set(field, value), 1)),
    hget: (key, field) => map(key).get(field) ?? null,
    hmget: (key, ...fields) => fields.map((field) => map(key).get(field) ?? null),
    zscore: (key, member) => (map(key).has(member) ? String(map(key).get(member)) : null),
    zrevrank: (key, member) => (map(key).has(member) ? ranked(key).findIndex(([m]) => m === member) : null),
    zrange: (key, from, to) => ranked(key).slice(Number(from), Number(to) + 1).flatMap(([m, s]) => [m, String(s)]),
    // The one script the scoreboard runs: keep a score only if it is better.
    eval: (_script, _keys, scores, players, id, score, ranked, player) => {
      if (Math.floor(map(scores).get(id) ?? -1) >= Number(score)) return 0;
      map(scores).set(id, Number(ranked));
      map(players).set(id, player);
      return 1;
    },
  };

  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const body = JSON.parse(text);
    const many = Array.isArray(body[0]);
    const results = (many ? body : [body]).map(([name, ...args]) => ({
      result: commands[name.toLowerCase()](...args.map(String)),
    }));
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify(many ? results : results[0]));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { url: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() };
}
