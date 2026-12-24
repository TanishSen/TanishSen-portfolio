import { GREETING, SAY } from "./answer";
import { NOTES } from "./notes";
import { FAILED } from "./session";

/** Everything the orb can say without a model. The voice route reads these out and nothing else. */
export const LINES: ReadonlySet<string> = new Set([GREETING, FAILED.text, ...Object.values(SAY), ...NOTES.map((note) => note.text)]);
