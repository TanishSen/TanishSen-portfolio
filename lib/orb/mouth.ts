/**
 * Mouth shapes for English words. The browser keeps the sound of its voice to itself and only says
 * when a word starts, so the shapes come from the spelling: lips shut on m, b and p, round on o and
 * w, and wide on ee.
 */
export interface Shape {
  /** 0 shut, 1 wide open. */
  open: number;
  /** -1 round like oo, 1 stretched like ee. */
  wide: number;
}

interface Sound extends Shape {
  /** How long it lasts at a normal pace. */
  ms: number;
}

const SHUT: Shape = { open: 0, wide: 0 };

const sound = (open: number, wide: number, ms: number): Sound => ({ open, wide, ms });

/** The first line that fits the rest of the word is the next sound. */
const SPELLING: readonly (readonly [RegExp, Sound])[] = [
  [/^(?:eau|oo|ou|ew|ue|ui)/, sound(0.5, -0.95, 125)],
  [/^(?:ee|ea|ie|ey|ei)/, sound(0.4, 0.9, 125)],
  [/^(?:igh|ai|ay)/, sound(0.7, 0.6, 145)],
  [/^(?:oa|ow|oe|oi|oy)/, sound(0.6, -0.7, 140)],
  [/^a[uw]/, sound(0.8, -0.3, 135)],
  [/^(?:tch|sh|ch)/, sound(0.2, -0.5, 95)],
  [/^(?:wh|w|qu)/, sound(0.18, -1, 65)],
  [/^(?:mm?|bb?|pp?)/, sound(0, 0, 75)],
  [/^(?:ph|ff?|v)/, sound(0.06, 0.2, 80)],
  [/^a/, sound(0.88, 0.2, 105)],
  [/^o/, sound(0.75, -0.5, 105)],
  [/^e/, sound(0.52, 0.45, 80)],
  [/^i/, sound(0.45, 0.6, 80)],
  [/^u/, sound(0.52, -0.3, 85)],
  [/^y/, sound(0.36, 0.7, 85)],
  [/^r+/, sound(0.24, -0.35, 55)],
  [/^(?:th|ng|l+|ck)/, sound(0.26, 0.1, 60)],
  [/^([a-z])\1*/, sound(0.18, 0.25, 60)],
  // One digit is a word of its own.
  [/^\d/, sound(0.55, 0.2, 230)],
];

const LETTER_NAME = [sound(0.16, 0.1, 50), sound(0.55, 0.7, 150)];

/** Small words are said fast, and without much of the mouth. */
const SMALL = /^(?:a|an|and|are|as|at|by|can|could|for|from|in|is|it|its|of|on|or|should|that|the|their|them|they|to|was|with|would|you|your)$/;

export function soundsOf(word: string): Sound[] {
  const letters = word.replace(/['’]/g, "").replace(/[^\p{L}\d]+/gu, "");
  if (/^[A-Z]{2,5}$/.test(letters)) return [...letters].flatMap(() => LETTER_NAME);

  let rest = letters.toLowerCase();
  const small = SMALL.test(rest);
  // An e at the end is silent, as in "site".
  if (/[aeiouy].*[^aeiou]e$/.test(rest)) rest = rest.slice(0, -1);
  const sounds: Sound[] = [];
  while (rest) {
    const match = SPELLING.find(([spelling]) => spelling.test(rest));
    const length = match?.[0].exec(rest)?.[0].length ?? 1;
    if (match) sounds.push(small ? { ...match[1], open: match[1].open * 0.6, ms: match[1].ms * 0.62 } : match[1]);
    rest = rest.slice(length);
  }
  return sounds;
}

/** How long a voice stays silent after a word. Measured, like the times above, with the voices of macOS. */
export function pauseAfter(word: string) {
  if (/[.!?]["')\]]*$/.test(word)) return 420;
  return /[,;:]["')\]]*$/.test(word) ? 430 : 0;
}

/** How long a word takes at a normal pace, with the pause after it. */
export function wordTime(word: string) {
  return soundsOf(word).reduce((sum, { ms }) => sum + ms, 0) + pauseAfter(word);
}

export interface Mouth {
  /** The voice starts this word at `now`, in milliseconds. `pace` 1 is the normal time, 2 takes twice as long. */
  say: (word: string, now: number, pace: number) => void;
  hush: () => void;
  shapeAt: (now: number) => Shape;
}

export function createMouth(): Mouth {
  let sounds: Sound[] = [];
  let start = 0;
  let speed = 1;

  return {
    say(word, now, pace) {
      sounds = soundsOf(word);
      start = now;
      speed = pace;
    },
    hush() {
      sounds = [];
    },
    shapeAt(now) {
      let left = (now - start) / speed;
      if (left < 0) return SHUT;
      for (const [i, current] of sounds.entries()) {
        if (left < current.ms) {
          // Holds each shape for a moment, then flows into the next one.
          const next = sounds[i + 1] ?? SHUT;
          const t = Math.max(0, (left / current.ms - 0.4) / 0.6);
          const mix = t * t * (3 - 2 * t);
          return { open: current.open + (next.open - current.open) * mix, wide: current.wide + (next.wide - current.wide) * mix };
        }
        left -= current.ms;
      }
      return SHUT;
    },
  };
}
