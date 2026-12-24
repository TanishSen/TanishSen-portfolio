import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * A pass lets the voice route read out a text that a model wrote for this site. Without one, anybody could
 * have the route read any text on my bill. It is tied to the exact words and says nothing about the secret.
 */
export function passFor(text: string, secret: string) {
  return createHmac("sha256", secret).update(`orb line\n${text}`).digest("base64url");
}

export function isPassFor(text: string, pass: string, secret: string) {
  const given = Buffer.from(pass);
  const right = Buffer.from(passFor(text, secret));
  return given.length === right.length && timingSafeEqual(given, right);
}
