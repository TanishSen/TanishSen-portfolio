/**
 * How loud the orb looks. The browser does not share the sound of its voice, so each spoken or
 * heard word gives one push. It rises fast, falls slowly, and never goes through React.
 */
export interface Level {
  bump: (strength: number) => void;
  /** The level after `seconds` more have passed. */
  read: (seconds: number) => number;
}

const RISE = 0.045;
const HOLD = 0.11;
const FALL = 0.3;

export function createLevel(): Level {
  let push = 0;
  let value = 0;
  return {
    bump: (strength) => {
      push = Math.min(1, Math.max(push, strength));
    },
    read: (seconds) => {
      const pace = push > value ? RISE : FALL;
      value += (push - value) * (1 - Math.exp(-seconds / pace));
      push *= Math.exp(-seconds / HOLD);
      return value;
    },
  };
}

/** Shared by the voice, the microphone and the sphere. */
export const voiceLevel = createLevel();
