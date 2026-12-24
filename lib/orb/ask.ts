import { answerAtOnce, answerLocally, missed } from "./answer";
import { fits } from "./show";
import type { Answer, Turn } from "./types";

/** The same limits as app/api/ask/guard.ts, so a question that would be refused is never sent. */
const MAX_QUESTION = 300;
const MAX_TURNS = 8;
const MAX_ANSWER = 600;
/** A little longer than the server gives the model, so the server gets to answer first. */
const TIMEOUT_MS = 10_000;

/** Set once the server says it has no model. It stays set until the page is loaded again. */
let serverIsOff = false;

/**
 * Answers one question. What needs no thought is answered in the browser. Claude thinks about the rest, on the
 * server. When it is off, too slow or fails, the notes in the browser answer. Never rejects, except when `signal`
 * is aborted.
 */
export async function ask(question: string, history: Turn[], signal: AbortSignal, page = "/"): Promise<Answer> {
  signal.throwIfAborted();
  const { show, ...answer } = await findOut(question, history, signal, page);
  return { ...answer, ...(show && fits(show, question, page) && { show }) };
}

async function findOut(question: string, history: Turn[], signal: AbortSignal, page: string): Promise<Answer> {
  const conversation = [question, history.at(-1), history.map((turn) => turn.answer), page] as const;
  const ready = answerAtOnce(...conversation);
  if (ready) return ready;

  const canAsk = !serverIsOff && question.trim() !== "" && question.length <= MAX_QUESTION;
  const answer = canAsk ? await askServer(question, history.slice(-MAX_TURNS), signal, page) : undefined;
  signal.throwIfAborted();
  if (answer) return answer;
  const note = answerLocally(...conversation);
  return canAsk && !serverIsOff && !note.known ? missed(history.at(-1)) : note;
}

async function askServer(question: string, history: Turn[], signal: AbortSignal, page: string): Promise<Answer | undefined> {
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
        page,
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
