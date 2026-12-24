import { EMAIL } from "@/lib/constants";

/** The address as the voice has to say it. */
const SPOKEN = EMAIL.replace("@", " at ").replace(".", " dot ");

/** An answer as it should be read: the voice says the address in words, the page shows the real one. */
export function written(text: string, said: number) {
  const start = text.indexOf(SPOKEN);
  if (start < 0) return { text, said };
  const end = start + SPOKEN.length;
  const shorter = SPOKEN.length - EMAIL.length;
  return {
    text: text.slice(0, start) + EMAIL + text.slice(end),
    // The address lights up as one word once the voice has started on it.
    said: said <= start ? said : Math.max(said, end) - shorter,
  };
}
