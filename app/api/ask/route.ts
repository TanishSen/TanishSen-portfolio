import Anthropic from "@anthropic-ai/sdk";
import { passFor } from "../voice/pass";
import type { Brain } from "./brain";
import { createHandler } from "./handler";

export const maxDuration = 15;

let brain: Brain | undefined;

/** Off unless the key is set. The orb then answers from its written notes. */
export const POST = createHandler(
  () => {
    const { ANTHROPIC_API_KEY: apiKey, ORB_MODEL: model } = process.env;
    if (!apiKey) return undefined;
    return (brain ??= { client: new Anthropic({ apiKey }), model: model || "claude-haiku-5-5" });
  },
  undefined,
  (text) => (process.env.ELEVENLABS_API_KEY ? passFor(text, process.env.ELEVENLABS_API_KEY) : undefined),
);
