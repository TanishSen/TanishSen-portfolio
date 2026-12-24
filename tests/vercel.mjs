// Stands in for Vercel, which hands a function the raw connection when a browser
// asks for a WebSocket. Neither `next dev` nor `next start` can do that.
import { AsyncLocalStorage } from "node:async_hooks";
import { createServer } from "node:http";

const context = new AsyncLocalStorage();
globalThis[Symbol.for("@vercel/request-context")] = { get: () => context.getStore() };

export async function startVercel(answer) {
  const late = []; // work a function asked to finish after its reply
  const server = createServer((_, response) => response.writeHead(404).end());
  server.on("upgrade", async (req, socket, head) => {
    let taken = false;
    const upgradeWebSocket = () => {
      taken = true;
      return { req, socket, head };
    };
    const headers = { ...req.headers, "x-forwarded-for": req.socket.remoteAddress };
    const request = new Request(`http://${req.headers.host}${req.url}`, { headers });
    const response = await context.run({ upgradeWebSocket, waitUntil: (work) => late.push(work) }, () => answer(request));
    if (!taken) socket.end(`HTTP/1.1 ${response.status} No\r\nconnection: close\r\n\r\n`);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return {
    host: `127.0.0.1:${server.address().port}`,
    late,
    stop: () => server.close(),
  };
}
