import { createHandler } from "./handler";

export const maxDuration = 15;

/** Off unless both are set. A "provider/model" name goes through the Vercel AI Gateway, which reads the key itself. */
export const POST = createHandler(() =>
  process.env.ORB_MODEL && process.env.AI_GATEWAY_API_KEY ? process.env.ORB_MODEL : undefined,
);
