import Anthropic from "@anthropic-ai/sdk";
import { answerAtOnce, answerLocally } from "@/lib/orb/answer";
import { LINES } from "@/lib/orb/lines";
import type { Answer } from "@/lib/orb/types";
import { NEEDS_THE_OWNER } from "../owner-errors";
import { think, type Brain } from "./brain";
import { createRateLimit, isSameOrigin, readInput, visitorOf } from "./guard";

type Body = { answer: Answer | null } | { error: string };

const send = (body: Body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The route, with its brain passed in so the tests can use a fake one. Without a brain it answers null. */
export function createHandler(
  getBrain: () => Brain | undefined,
  allow = createRateLimit(),
  /** Makes the pass that lets the voice read a new text out. Nothing when the site has no recorded voice. */
  sign: (text: string) => string | undefined = () => undefined,
) {
  return async function handle(request: Request): Promise<Response> {
    if (!isSameOrigin(request)) return send({ error: "Not allowed." }, 403);
    const brain = getBrain();
    if (!brain) return send({ answer: null });

    const input = await readInput(request);
    if (input === "too large") return send({ error: "Too long." }, 413);
    if (input === "invalid") return send({ error: "Not a valid question." }, 400);

    // The browser already tried this. Doing it again keeps greetings, refusals and private questions away from the model.
    const conversation = [input.question, input.history.at(-1), input.history.map((turn) => turn.answer), input.page] as const;
    const ready = answerAtOnce(...conversation);
    if (ready) return send({ answer: ready });
    if (!allow(visitorOf(request))) return send({ error: "Too many questions. Try again in a minute." }, 429);

    try {
      const thought = await think(brain, input, request.signal);
      const written = answerLocally(...conversation);
      const answer = thought && (thought.known || !written.known) ? thought : written;
      const pass = LINES.has(answer.text) ? undefined : sign(answer.text);
      return send({ answer: { ...answer, ...(pass && { pass }) } });
    } catch (error) {
      const status = error instanceof Anthropic.APIError ? error.status : undefined;
      if (!request.signal.aborted) {
        // The kind of error only: a provider's message can hold the question or parts of the key.
        console.error("The orb could not think:", error instanceof Error ? error.name : "unknown error", status ?? "");
      }
      return NEEDS_THE_OWNER.has(status) ? send({ answer: null }) : send({ error: "The assistant could not answer." }, 502);
    }
  };
}
