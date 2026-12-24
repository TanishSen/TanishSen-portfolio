import { z } from "zod";

/** Eight turns of 300 + 600 characters and the question fit in this, also when many letters take three bytes. */
const MAX_BODY_BYTES = 24_000;

const askSchema = z.strictObject({
  question: z.string().trim().min(1).max(300),
  history: z
    .array(z.strictObject({ question: z.string().max(300), answer: z.string().max(600) }))
    .max(8)
    .default([]),
  /** The page the visitor is on, so "this project" means something. Anything odd counts as the home page. */
  page: z
    .string()
    .max(60)
    .regex(/^\/[a-z/-]*$/)
    .catch("/"),
});

export type AskInput = z.infer<typeof askSchema>;

/**
 * True when a page of this site sent the request. Browsers set Origin themselves, so another website cannot
 * fake it. A script outside a browser can, which is what the rate limit is for.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || !URL.canParse(origin)) return false;
  return new URL(origin).host === host;
}

/** Reads and checks the body. Stops reading as soon as it is too big, whatever Content-Length says. */
export async function readInput(request: Request): Promise<AskInput | "too large" | "invalid"> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return "invalid";
  if (!request.body) return "invalid";
  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    const reader = request.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return "too large";
      }
      chunks.push(value);
    }
    const parsed = askSchema.safeParse(JSON.parse(Buffer.concat(chunks).toString("utf8")));
    return parsed.success ? parsed.data : "invalid";
  } catch {
    // Not JSON, or the visitor left halfway.
    return "invalid";
  }
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** A talk by voice stays far below both. */
const MAX_PER_MINUTE = 10;
const MAX_PER_HOUR = 60;
const MAX_VISITORS = 5_000;

/**
 * Counts the questions that reach the model, per visitor, in this process's memory.
 *
 * What it does not cover: every server instance counts for itself and forgets when it restarts, so on Vercel
 * the real limit is higher. It does not stop someone with many addresses, and it puts no cap on the total
 * cost. Set a spending limit on the Claude and voice accounts for that, and a firewall rule if the route is ever attacked.
 */
export function createRateLimit(now: () => number = Date.now) {
  const visitors = new Map<string, number[]>();
  return function allow(visitor: string): boolean {
    const time = now();
    const recent = (visitors.get(visitor) ?? []).filter((at) => time - at < HOUR);
    if (recent.length >= MAX_PER_HOUR || recent.filter((at) => time - at < MINUTE).length >= MAX_PER_MINUTE) return false;
    if (!visitors.has(visitor) && visitors.size >= MAX_VISITORS) {
      for (const [key, times] of visitors) if (time - times[times.length - 1] >= HOUR) visitors.delete(key);
      // Full of recent visitors: that many at once is not normal traffic, so new ones wait.
      if (visitors.size >= MAX_VISITORS) return false;
    }
    visitors.set(visitor, [...recent, time]);
    return true;
  };
}

/** Vercel sets x-forwarded-for itself, so a visitor cannot choose it there. Behind another host this may differ. */
export const visitorOf = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
