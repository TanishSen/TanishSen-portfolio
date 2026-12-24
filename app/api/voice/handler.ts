import type { Line } from "@/lib/orb/line";
import { LINES } from "@/lib/orb/lines";
import { VoiceError } from "./elevenlabs";
import { isPassFor } from "./pass";

/** The answers are at most sixty words. */
const MAX_TEXT = 600;

/** The words of a line never change, so a recording is good for as long as anybody keeps it. */
const KEEP = "public, max-age=86400, s-maxage=31536000";

type Body = { line: Line | null } | { error: string };

const send = (body: Body, status = 200, cache = "no-store") => Response.json(body, { status, headers: { "Cache-Control": cache } });

export interface Recorder {
  record: (text: string) => Promise<Line>;
  /** What passes for other texts are made with. */
  secret: string;
}

/** The route, with its recorder passed in so the tests can use a fake one. Without a recorder it answers null. */
export function createHandler(getRecorder: () => Recorder | undefined) {
  return async function handle(request: Request): Promise<Response> {
    const recorder = getRecorder();
    if (!recorder) return send({ line: null });

    const query = new URL(request.url).searchParams;
    const text = query.get("text") ?? "";
    const pass = query.get("pass") ?? "";
    const mine = LINES.has(text) || (text !== "" && text.length <= MAX_TEXT && isPassFor(text, pass, recorder.secret));
    if (!mine) return send({ error: "Not one of the orb's lines." }, 400);

    try {
      return send({ line: await recorder.record(text) }, 200, KEEP);
    } catch (error) {
      const known = error instanceof VoiceError;
      // Never the error itself: it can hold parts of the request.
      console.error("The voice failed:", known ? error.message : error instanceof Error ? error.name : "unknown error");
      return known && error.lasting ? send({ line: null }) : send({ error: "The voice did not answer." }, 502);
    }
  };
}
