import { answerLocally } from "./answer";
import type { Answer, Turn } from "./types";

/** The same limits as app/api/ask/guard.ts, so a question that would be refused is never sent. */
const MAX_QUESTION = 300;
const MAX_TURNS = 4;
const MAX_ANSWER = 600;
/** A little longer than the server gives the model, so the server gets to answer first. */
const TIMEOUT_MS = 10_000;

/** Set once the server says it has no model. It stays set until the page is loaded again. */
let serverIsOff = false;

/**
 * Answers one question. The notes in the browser come first. Only when they do not know the answer, and the
 * site has a model set up, the server agent gets a try. Never rejects, except when `signal` is aborted.
 */
export async function ask(question: string, history: Turn[], signal: AbortSignal): Promise<Answer> {
  signal.throwIfAborted();
  const local = answerLocally(
    question,
    history.at(-1),
    history.map((turn) => turn.answer),
  );
  if (local.known || serverIsOff || !question.trim() || question.length > MAX_QUESTION) return local;

  const answer = await askServer(question, history.slice(-MAX_TURNS), signal);
  signal.throwIfAborted();
  return answer ?? local;
}

async function askServer(question: string, history: Turn[], signal: AbortSignal): Promise<Answer | undefined> {
  const request = new AbortController();
  const stop = () => request.abort();
  const timer = setTimeout(stop, TIMEOUT_MS);
  signal.addEventListener("abort", stop);
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        history: history.map((turn) => ({
          question: turn.question.slice(0, MAX_QUESTION),
          answer: turn.answer.slice(0, MAX_ANSWER),
        })),
      }),
      signal: request.signal,
    });
    if (!response.ok) return undefined;
    const { answer } = (await response.json()) as { answer?: unknown };
    if (answer === null) serverIsOff = true;
    return isAnswer(answer) ? answer : undefined;
  } catch {
    // Offline, too slow or not JSON. The local answer is still there.
    return undefined;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}

function isAnswer(value: unknown): value is Answer {
  if (typeof value !== "object" || value === null) return false;
  const { id, text, known, followUps } = value as Partial<Answer>;
  return typeof id === "string" && typeof text === "string" && typeof known === "boolean" && Array.isArray(followUps);
}
