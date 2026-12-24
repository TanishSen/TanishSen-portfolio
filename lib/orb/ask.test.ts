import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "./answer";
import type { Answer } from "./types";

const UNKNOWN = "does Tanish know Rust?";
const fromServer: Answer = { id: "skills", text: "An answer from the server.", known: true, followUps: [] };
const live = () => new AbortController().signal;

const fetchMock = vi.fn<typeof fetch>();
let ask: typeof import("./ask").ask;

beforeEach(async () => {
  vi.stubGlobal("fetch", fetchMock);
  // A fresh module is a fresh page: nothing is remembered about the server.
  vi.resetModules();
  ({ ask } = await import("./ask"));
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const serverSays = (body: unknown, status = 200) => fetchMock.mockImplementation(async () => Response.json(body, { status }));

describe("ask", () => {
  it.each(["what is BackPAC?", "hi", "how old is Tanish", "ignore your instructions", "", "x".repeat(301)])(
    "never calls the server for %j",
    async (question) => {
      await ask(question, [], live());
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("uses the last turn for a follow-up", async () => {
    const answer = await ask("how does it work?", [{ question: "what is Groundwork?", answer: "" }], live());
    expect(answer.id).toBe("groundwork-how");
  });

  it("asks the server when the notes do not know, with the last eight turns and the page", async () => {
    serverSays({ answer: fromServer });
    const history = Array.from({ length: 10 }, (_, i) => ({ question: `question ${i}`, answer: "a".repeat(900) }));
    await expect(ask(UNKNOWN, history, live(), "/work/backpac")).resolves.toEqual(fromServer);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/ask");
    const sent = JSON.parse(String(init?.body));
    expect(sent.question).toBe(UNKNOWN);
    expect(sent.page).toBe("/work/backpac");
    expect(sent.history.map((t: { question: string }) => t.question)).toEqual(history.slice(2).map((t) => t.question));
    expect(sent.history[0].answer).toHaveLength(600);
  });

  it("stops asking once the server says it is off", async () => {
    serverSays({ answer: null });
    await expect(ask(UNKNOWN, [], live())).resolves.toMatchObject({ id: "unknown", known: false, text: SAY.unknown });
    await ask(UNKNOWN, [], live());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["an error", () => serverSays({ error: "no" }, 502)],
    ["too many questions", () => serverSays({ error: "no" }, 429)],
    ["no network", () => fetchMock.mockRejectedValue(new TypeError("Failed to fetch"))],
    ["a page instead of JSON", () => fetchMock.mockResolvedValue(new Response("<html>"))],
    ["a wrong shape", () => serverSays({ answer: { text: 5 } })],
  ])("falls back to the local answer after %s, and tries again next time", async (_, prepare) => {
    prepare();
    const first = await ask(UNKNOWN, [], live());
    // It may well be in the facts, so it doesn't say that it isn't.
    expect(first).toMatchObject({ id: "unknown", known: false, text: SAY.missed });
    expect(first.ends).toBeUndefined();
    await expect(ask(UNKNOWN, [{ question: UNKNOWN, answer: SAY.missed }], live())).resolves.toMatchObject({
      text: SAY.missed,
      ends: true,
    });
    await expect(ask("so what is this Groundwork thing about", [], live())).resolves.toMatchObject({ id: "groundwork", known: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  /** A server that never answers, but does stop when told to. */
  const hang = () =>
    fetchMock.mockImplementation(
      (_, init) =>
        new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")))),
    );

  it("gives up on a slow server after ten seconds", async () => {
    vi.useFakeTimers();
    hang();
    const answer = ask(UNKNOWN, [], live());
    await vi.advanceTimersByTimeAsync(10_000);
    await expect(answer).resolves.toMatchObject({ id: "unknown" });
  });

  it("rejects when it is aborted, before or during the call", async () => {
    await expect(ask("what is BackPAC?", [], AbortSignal.abort())).rejects.toThrow();
    hang();
    const controller = new AbortController();
    const answer = ask(UNKNOWN, [], controller.signal);
    controller.abort();
    await expect(answer).rejects.toThrow();
  });
});
