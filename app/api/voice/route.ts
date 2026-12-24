import { unstable_cache } from "next/cache";
import { record } from "./elevenlabs";
import { createHandler } from "./handler";

export const maxDuration = 30;

/** Each line is recorded once and kept, also after a new deployment. Another voice or model makes a new recording. */
const recordOnce = unstable_cache(
  (text: string, id: string, model: string) => record(text, { key: process.env.ELEVENLABS_API_KEY ?? "", id, model }),
  ["orb-line"],
  { revalidate: false },
);

/** Off unless both the key and the voice are set. The orb then speaks with the browser's own voice. */
export const GET = createHandler(() => {
  const { ELEVENLABS_API_KEY: secret, ELEVENLABS_VOICE_ID: id, ELEVENLABS_MODEL: model } = process.env;
  return secret && id ? { secret, record: (text) => recordOnce(text, id, model || "eleven_v3") } : undefined;
});
