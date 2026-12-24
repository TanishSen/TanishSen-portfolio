// Upstash is Redis behind a web address. This puts the same kind of address in
// front of a plain Redis, so the tests run the scoreboard's real commands.
import { createServer } from "node:http";
import { connect } from "node:net";

const PORT = Number(process.env.REDIS_PORT || 6379);
const MORE = Symbol("the reply isn't all here yet");

// Reads one reply that starts at `i`. Returns it, and where the next one starts.
function read(buffer, i) {
  const end = buffer.indexOf("\r\n", i);
  if (end < 0) throw MORE;
  const kind = String.fromCharCode(buffer[i]);
  const text = buffer.subarray(i + 1, end).toString();
  let next = end + 2;
  if (kind === "+") return [text, next];
  if (kind === "-") return [new Error(text), next];
  if (kind === ":") return [Number(text), next];
  if (text === "-1") return [null, next];
  if (kind === "$") {
    const last = next + Number(text);
    if (buffer.length < last + 2) throw MORE;
    return [buffer.subarray(next, last).toString(), last + 2];
  }
  const list = [];
  for (let k = 0; k < Number(text); k++) {
    const [item, after] = read(buffer, next);
    list.push(item);
    next = after;
  }
  return [list, next];
}

function send(commands) {
  return new Promise((resolve, reject) => {
    const socket = connect(PORT, "127.0.0.1");
    let buffer = Buffer.alloc(0);
    for (const command of commands) {
      const words = command.map((word) => `$${Buffer.byteLength(String(word))}\r\n${word}\r\n`);
      socket.write(`*${words.length}\r\n${words.join("")}`);
    }
    socket.on("error", reject);
    socket.on("data", (data) => {
      buffer = Buffer.concat([buffer, data]);
      try {
        const replies = [];
        for (let i = 0; replies.length < commands.length; ) {
          const [reply, next] = read(buffer, i);
          replies.push(reply);
          i = next;
        }
        socket.end();
        resolve(replies);
      } catch (error) {
        if (error !== MORE) reject(error);
      }
    });
  });
}

export async function startRedis() {
  await send([["PING"]]); // fails at once if there is no Redis

  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const body = JSON.parse(text);
    const many = Array.isArray(body[0]);
    const replies = (await send(many ? body : [body])).map((r) => (r instanceof Error ? { error: r.message } : { result: r }));
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify(many ? replies : replies[0]));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    space: `test-${Date.now()}`,
    send,
    stop: () => server.close(),
  };
}
