/**
 * What the face of the orb does from one frame to the next: it breathes, blinks, looks around, talks
 * and plays. Nothing here draws. It started as the Dart code of my BackPAC orb.
 */
import type { Shape } from "./mouth";

export type Mood = "idle" | "listening" | "thinking" | "speaking" | "sorry";

export interface Point {
  x: number;
  y: number;
}

/** Lengths are in radii of the ball, y points up, and angles are in radians. */
export interface Face {
  time: number;
  /** How far the colors inside have turned. */
  spin: number;
  place: Point;
  /** The stretch of the ball: how much, and in which direction. */
  stretch: number;
  angle: number;
  /** How much larger it is than usual. */
  size: number;
  /** Height above the floor, for the shadow. */
  lift: number;
  /** Where the face points: to the right, up, and tilted. */
  turn: Point;
  tilt: number;
  /** 1 is open and 0 is shut. */
  leftEye: number;
  rightEye: number;
  /** 1 bends the eyes into a smile. */
  squint: number;
  mouth: Shape;
  /** -1 is sad, 1 is a big smile. */
  smile: number;
  /** How loud the orb or the visitor is. */
  loud: number;
  /** How much of each mood shows. */
  mix: Record<Exclude<Mood, "idle">, number>;
  /** The last touch, and how long ago it was in seconds. */
  touch: Point & { age: number };
}

const TAU = Math.PI * 2;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Follows its target without a jump. With less damping it swings past it first, like jelly. */
class Spring {
  private speed = 0;

  constructor(
    public value: number,
    private readonly stiffness: number,
    private readonly damping = 2 * Math.sqrt(stiffness),
  ) {}

  step(seconds: number, target: number) {
    // Small steps, so that a slow frame cannot throw it off.
    const steps = Math.ceil(seconds * 120);
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.speed += (this.stiffness * (target - this.value) - this.damping * this.speed) * dt;
      this.value += this.speed * dt;
    }
    return this.value;
  }

  jump(value: number) {
    this.value = value;
    this.speed = 0;
  }

  push(speed: number) {
    this.speed += speed;
  }
}

/** A smooth walk between -1 and 1 that never repeats in a visible way. */
const wander = (t: number) => Math.sin(t) * 0.5 + Math.sin(t * 1.7 + 1.3) * 0.3 + Math.sin(t * 2.9 + 4.1) * 0.2;

const TRICKS = ["look", "wink", "look", "tilt", "hop", "look", "peek", "roll"] as const;
export type Trick = (typeof TRICKS)[number];

const GRAVITY = 10;
const BLINK_SECONDS = 0.28;
const DOZE_AFTER = 40;
const LOOK_SECONDS = 1.4;

const SPIN: Record<Mood, number> = { idle: 0.16, listening: 0.1, thinking: 1.5, speaking: 0.3, sorry: 0.05 };
const SMILE: Record<Mood, number> = { idle: 0.55, listening: 0.4, thinking: 0.05, speaking: 0.6, sorry: -0.7 };
const LIDS: Record<Mood, number> = { idle: 1, listening: 1.14, thinking: 0.86, speaking: 1, sorry: 0.8 };

export interface Choreographer {
  setMood: (mood: Mood) => void;
  /** Where to look, from -1 to 1 each way. Null lets the eyes wander again. */
  lookAt: (at: Point | null) => void;
  /** The pointer is on the orb. */
  setNear: (near: boolean) => void;
  /** Pressed at a place on the ball. */
  press: (at: Point) => void;
  /** Pulled away from its place while it is held. */
  pull: (by: Point) => void;
  release: () => void;
  /** Stroked: how far the pointer moved over the ball. */
  stroke: (by: Point) => void;
  play: (trick: Trick) => void;
  /** One step on. `shape` is what the voice does with the mouth, `heard` how loud the visitor is. */
  step: (seconds: number, shape: Shape, heard: number) => Face;
  /** The face at rest in its mood, for visitors who want no motion. */
  still: () => Face;
  isDozing: () => boolean;
}

export function createFace(random: () => number = Math.random): Choreographer {
  let mood: Mood = "idle";
  let time = 0;
  let spin = 0.6;
  let quiet = 0;

  let look: Point | null = null;
  let gaze: Point = { x: 0, y: 0 };
  let gazeFor = 1.5;
  let near = false;
  let held = false;
  let pulled: Point = { x: 0, y: 0 };
  let petted = 0;

  let blinkIn = 2;
  let blink = -1;
  let wink = -1;
  let trick: Trick | null = null;
  let trickFor = 0;
  let trickIn = 3;
  let lean = 0;
  let deck: Trick[] = [];

  let height = 0;
  let speed = 0;
  let hops = 0;
  const touch = { x: 0, y: 0, age: 9 };

  const turnX = new Spring(0, 60, 11);
  const turnY = new Spring(0, 60, 11);
  const tilt = new Spring(0, 70, 11);
  const offX = new Spring(0, 190, 13);
  const offY = new Spring(0, 190, 13);
  const squash = new Spring(0, 260, 13);
  const size = new Spring(0, 90);
  const open = new Spring(0, 1900);
  const wide = new Spring(0, 900);
  const smile = new Spring(SMILE.idle, 70);
  const lids = new Spring(1, 80);
  const squint = new Spring(0, 90);
  const loud = new Spring(0, 260);
  const mix = { listening: new Spring(0, 45), thinking: new Spring(0, 45), speaking: new Spring(0, 45), sorry: new Spring(0, 45) };

  const wake = () => {
    quiet = 0;
  };

  function jump(power: number, times: number) {
    speed = power;
    hops = times;
    squash.push(-4);
  }

  function play(next: Trick) {
    trick = next;
    trickFor = next === "hop" ? 0.9 : next === "wink" ? 0.7 : 1.3;
    if (next === "hop") jump(2.1, 1);
    if (next === "wink") wink = 0;
    if (next === "tilt") lean = random() < 0.5 ? 0.2 : -0.2;
    if (next === "look") {
      gaze = { x: random() < 0.5 ? -0.8 : 0.8, y: random() * 0.9 - 0.35 };
      gazeFor = trickFor;
    }
  }

  function stepTricks(seconds: number) {
    if (trick) {
      trickFor -= seconds;
      if (trickFor <= 0) {
        trick = null;
        lean = 0;
        trickIn = 4 + random() * 5;
      }
      return;
    }
    // Moving about in the middle of a sentence looks absent-minded.
    if (mood !== "idle" || held || near || isDozing()) return;
    trickIn -= seconds;
    if (trickIn > 0) return;
    // Dealt like cards, so the same trick does not come three times in a row.
    if (deck.length === 0) deck = [...TRICKS].sort(() => random() - 0.5);
    play(deck.pop() ?? "look");
  }

  function stepBounce(seconds: number) {
    if (height === 0 && speed === 0) return;
    speed -= GRAVITY * seconds;
    height += speed * seconds;
    if (height > 0) return;
    const hit = -speed;
    height = 0;
    hops--;
    speed = hops > 0 ? hit * 0.55 : 0;
    squash.push(-hit * 2.6);
  }

  function stepLids(seconds: number) {
    if (wink >= 0 && (wink += seconds) > 0.5) wink = -1;
    if (blink >= 0) {
      if ((blink += seconds) > BLINK_SECONDS + 0.03) {
        blink = -1;
        // One blink in five is a double one.
        blinkIn = random() < 0.2 ? 0.08 : 2.4 + random() * 3.4;
      }
    } else if ((blinkIn -= seconds) <= 0) blink = 0;
  }

  function stepGaze(seconds: number) {
    gazeFor -= seconds;
    if (gazeFor > 0) return;
    gazeFor = LOOK_SECONDS + random() * 2;
    const lively = mood === "idle" ? 0.4 : 0.16;
    gaze =
      mood === "thinking"
        ? { x: (random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.25), y: 0.55 + random() * 0.25 }
        : { x: (random() * 2 - 1) * lively, y: (random() * 2 - 1) * lively * 0.6 };
  }

  function isDozing() {
    return mood === "idle" && quiet > DOZE_AFTER;
  }

  /** Thinking looks away. Every other mood pays attention to what the visitor does. */
  function aim(): Point {
    if (isDozing()) return { x: 0.1, y: -0.55 };
    if (mood === "thinking" || !look) return gaze;
    const care = mood === "speaking" ? 0.65 : 1;
    return { x: look.x * care, y: look.y * care };
  }

  return {
    setMood(next) {
      if (next === mood) return;
      // It has an answer: a small jump before it talks.
      if (next === "speaking") squash.push(5);
      if (next === "listening") squash.push(-3);
      mood = next;
      trick = null;
      lean = 0;
      trickIn = 3;
      gazeFor = 0;
      wake();
    },
    lookAt(at) {
      look = at && { x: clamp(at.x, -1, 1), y: clamp(at.y, -1, 1) };
      if (at) wake();
    },
    setNear(next) {
      if (next && !near) squash.push(2.5);
      near = next;
      wake();
    },
    press(at) {
      held = true;
      wake();
      Object.assign(touch, at, { age: 0 });
      squash.push(-7);
    },
    pull(by) {
      if (!held) return;
      // The further it is pulled, the harder it holds on.
      const far = Math.hypot(by.x, by.y);
      const give = far > 0 ? (0.42 * (1 - Math.exp(-far * 0.9))) / far : 0;
      pulled = { x: by.x * give, y: by.y * give };
    },
    release() {
      if (!held) return;
      held = false;
      pulled = { x: 0, y: 0 };
      wake();
    },
    stroke(by) {
      wake();
      spin += by.x * 0.5;
      petted = Math.min(3.2, petted + Math.hypot(by.x, by.y) * 0.5);
    },
    play,
    isDozing,

    step(seconds, shape, heard) {
      time += seconds;
      quiet += seconds;
      touch.age += seconds;
      petted = Math.max(0, petted - seconds * 1.1);
      stepTricks(seconds);
      stepBounce(seconds);
      stepLids(seconds);
      stepGaze(seconds);

      const dozing = isDozing();
      const happy = petted > 1.2;
      const speaking = mood === "speaking";
      spin += SPIN[mood] * seconds;

      const airborne = trick === "hop" ? clamp(height * 1.4, 0, 0.5) : 0;
      open.step(seconds, speaking ? shape.open : held ? 0.22 : trick === "peek" ? 0.14 : airborne);
      wide.step(seconds, speaking ? shape.wide : held ? -0.6 : 0);
      loud.step(seconds, speaking ? shape.open : mood === "listening" ? heard : 0);

      const target = aim();
      turnX.step(seconds, target.x);
      turnY.step(seconds, target.y + (speaking ? open.value * 0.1 : 0));
      const roll = trick === "roll" ? Math.sin((1.3 - trickFor) * 9) * 0.16 * (trickFor / 1.3) : 0;
      const nod = speaking ? wander(time * 1.9) * 0.05 : mood === "listening" ? 0.1 : mood === "thinking" ? 0.07 * Math.sign(target.x) : 0;
      tilt.step(seconds, lean + roll + nod + (dozing ? 0.12 : 0));

      smile.step(seconds, happy || trick === "hop" || trick === "wink" ? 0.95 : near && mood === "idle" ? 0.8 : dozing ? 0.2 : SMILE[mood]);
      squint.step(seconds, happy ? 1 : speaking ? clamp(open.value - 0.6, 0, 0.3) : trick === "hop" ? 0.7 : 0);
      lids.step(seconds, dozing ? 0.16 : held ? 1.2 : trick === "peek" || (near && mood === "idle") ? 1.12 : LIDS[mood]);
      squash.step(seconds, held ? -0.1 : 0);
      size.step(seconds, held ? -0.03 : trick === "peek" ? 0.07 : near && mood === "idle" ? 0.04 : loud.value * (speaking ? 0.035 : 0.06));
      offX.step(seconds, pulled.x + target.x * 0.035);
      offY.step(seconds, pulled.y + target.y * 0.025);
      for (const name of ["listening", "thinking", "speaking", "sorry"] as const) mix[name].step(seconds, mood === name ? 1 : 0);

      const breath = Math.sin((time * TAU) / (dozing ? 6.5 : 4.6)) * (dozing ? 0.02 : 0.013);
      const left = Math.min(lidAt(blink), winkAt(wink));
      // The second lid is a little late. Two lids that move exactly together look like a machine.
      const right = lidAt(blink - 0.025);

      return {
        time,
        spin,
        place: { x: offX.value + wander(time * 0.5) * 0.012, y: offY.value + height + wander(time * 0.4 + 7) * 0.012 + breath * 0.5 },
        ...bend(offX.value, offY.value, squash.value + breath, size.value),
        lift: height,
        turn: { x: turnX.value, y: turnY.value },
        tilt: tilt.value,
        leftEye: clamp(left * lids.value, 0, 1.3),
        rightEye: clamp(right * lids.value, 0, 1.3),
        squint: clamp(squint.value, 0, 1),
        mouth: { open: clamp(open.value, 0, 1), wide: clamp(wide.value, -1, 1) },
        smile: clamp(smile.value, -1, 1),
        loud: clamp(loud.value, 0, 1),
        mix: { listening: mix.listening.value, thinking: mix.thinking.value, speaking: mix.speaking.value, sorry: mix.sorry.value },
        touch: { ...touch },
      };
    },

    still() {
      const at = (name: Mood) => (mood === name ? 1 : 0);
      return {
        time: 0,
        spin: 0.6,
        place: { x: 0, y: 0 },
        stretch: 0,
        angle: 0,
        size: 0,
        lift: 0,
        turn: mood === "thinking" ? { x: 0.4, y: 0.6 } : { x: 0, y: 0 },
        tilt: 0,
        leftEye: LIDS[mood],
        rightEye: LIDS[mood],
        squint: 0,
        mouth: { open: mood === "speaking" ? 0.45 : 0, wide: 0.2 },
        smile: SMILE[mood],
        loud: mood === "speaking" || mood === "listening" ? 0.4 : 0,
        mix: { listening: at("listening"), thinking: at("thinking"), speaking: at("speaking"), sorry: at("sorry") },
        touch: { x: 0, y: 0, age: 9 },
      };
    },
  };
}

/** Pulled, the ball gets longer towards the pull. On its own it only gets taller or flatter. */
function bend(x: number, y: number, squash: number, size: number) {
  const pull = Math.hypot(x, y);
  // As two vectors of twice the angle, so that both can be added.
  const long = pull * 0.55;
  const twice = pull > 0.0001 ? 2 * Math.atan2(y, x) : 0;
  const tall = clamp(squash, -0.22, 0.22);
  const a = long * Math.cos(twice) - tall;
  const b = long * Math.sin(twice);
  return { stretch: clamp(Math.hypot(a, b), 0, 0.26), angle: Math.atan2(b, a) / 2, size };
}

/** Shuts fast and opens slowly, like a real lid. */
function lidAt(phase: number) {
  return close(phase, 0.08, 0.04, BLINK_SECONDS);
}

function winkAt(phase: number) {
  return close(phase, 0.1, 0.18, 0.5);
}

function close(phase: number, shutting: number, shut: number, all: number) {
  if (phase < 0 || phase > all) return 1;
  if (phase < shutting) return 1 - (phase / shutting) ** 2;
  if (phase < shutting + shut) return 0;
  return 1 - (1 - (phase - shutting - shut) / (all - shutting - shut)) ** 2;
}
