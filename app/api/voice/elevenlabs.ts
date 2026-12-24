import { z } from "zod";
import type { Line } from "@/lib/orb/line";

const TIMEOUT_MS = 20_000;
/** Wrong key, no credits left, or a voice this account may not use. Trying again changes nothing. */
const NEEDS_THE_OWNER = new Set([401, 402, 403, 404]);

export interface Voice {
  key: string;
  id: string;
  model: string;
  tuning?: Tuning;
}

/** How the voice speaks. What is left out keeps the voice's own setting. */
export interface Tuning {
  speed?: number;
  stability?: number;
  similarity_boost?: number;
  style?: number;
}

/** Reads the tuning from the server settings. Anything that is not a number is left out. */
export function tuningFrom(env: Record<string, string | undefined>): Tuning {
  const read = (name: string) => {
    const value = env[`ELEVENLABS_${name}`]?.trim();
    return value && Number.isFinite(Number(value)) ? Number(value) : undefined;
  };
  return { speed: read("SPEED"), stability: read("STABILITY"), similarity_boost: read("SIMILARITY_BOOST"), style: read("STYLE") };
}

export class VoiceError extends Error {
  override name = "VoiceError";
  constructor(
    readonly status: number,
    readonly lasting = NEEDS_THE_OWNER.has(status),
  ) {
    // The number only: the reply itself can name the voice or the account.
    super(`The voice service answered ${status}`);
  }
}

const replySchema = z.object({
  audio_base64: z.string().min(1),
  alignment: z
    .object({
      characters: z.array(z.string()),
      character_start_times_seconds: z.array(z.number()),
      character_end_times_seconds: z.array(z.number()),
    })
    .nullish(),
});

export async function record(text: string, { key, id, model, tuning = {} }: Voice): Promise<Line> {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(id)}/with-timestamps?output_format=mp3_44100_96`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ text, model_id: model, ...(Object.values(tuning).some((n) => n !== undefined) && { voice_settings: tuning }) }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new VoiceError(response.status);
  const { audio_base64: audio, alignment } = replySchema.parse(await response.json());
  return { audio, times: alignment ? wordTimes(text, alignment) : [] };
}

type Alignment = NonNullable<z.infer<typeof replySchema>["alignment"]>;

/** The service gives a time for every letter. The orb needs them for words. */
function wordTimes(text: string, alignment: Alignment): Line["times"] {
  const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = alignment;
  const fits = characters.join("") === text && [characters, starts, ends].every((list) => list.length === text.length);
  if (!fits) return [];
  const ms = (seconds: number) => Math.round(seconds * 1000);
  return [...text.matchAll(/\S+/g)].map(({ 0: word, index }) => [ms(starts[index]), ms(ends[index + word.length - 1])]);
}
