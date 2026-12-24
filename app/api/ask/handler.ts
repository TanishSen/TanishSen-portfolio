import type { LanguageModel } from "ai";
import { answerLocally } from "@/lib/orb/answer";
import type { Answer } from "@/lib/orb/types";
import { answerWithModel } from "./agent";
import { createRateLimit, isSameOrigin, readInput, visitorOf } from "./guard";

type Body = { answer: Answer | null } | { error: string };

const send = (body: Body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The route, with its model passed in so the tests can use a fake one. Without a model it answers null. */
export function createHandler(getModel: () => LanguageModel | undefined, allow = createRateLimit()) {
  return async function handle(request: Request): Promise<Response> {
    if (!isSameOrigin(request)) return send({ error: "Not allowed." }, 403);
    const model = getModel();
    if (!model) return send({ answer: null });

    const input = await readInput(request);
    if (input === "too large") return send({ error: "Too long." }, 413);
    if (input === "invalid") return send({ error: "Not a valid question." }, 400);

    // The browser already tried this. Doing it again keeps greetings, refusals and known answers away from the model.
    const local = answerLocally(input.question, input.history.at(-1));
    if (local.known) return send({ answer: local });
    if (!allow(visitorOf(request))) return send({ error: "Too many questions. Try again in a minute." }, 429);

    try {
      return send({ answer: await answerWithModel(model, input, request.signal) });
    } catch (error) {
      if (!request.signal.aborted) {
        // The name only: a provider's message can hold the question or parts of the key.
        console.error("The ask agent failed:", error instanceof Error ? error.name : "unknown error");
      }
      return send({ error: "The assistant could not answer." }, 502);
    }
  };
}
