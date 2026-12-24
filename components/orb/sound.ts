import { createMouth } from "@/lib/orb/mouth";

/** What can be heard right now. The conversation knows it, and the orb shows it. */
const mouth = createMouth();
const FADE_MS = 260;

let strength = 0;
let since = 0;

function heardAt(now: number) {
  return strength * Math.exp(-(now - since) / FADE_MS);
}

function hear(next: number) {
  const now = performance.now();
  strength = Math.max(next, heardAt(now));
  since = now;
}

export const sound = {
  onWord: (word: string, pace: number) => mouth.say(word, performance.now(), pace),
  onOpen: () => hear(0.5),
  onSound: hear,
  onQuiet() {
    mouth.hush();
    strength = 0;
  },
  shapeAt: mouth.shapeAt,
  heardAt,
};
