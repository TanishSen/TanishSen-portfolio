import { setSpeed } from "./music";

/** Milliseconds for one turn. */
const TURN = 22_000;
/** Less than this many degrees is a press, not a spin. */
const PRESS = 3;
/** A flick lets the record go this many times faster. */
const FASTEST = 90;
/** Milliseconds the motor needs for most of the way to a new speed. */
const MOTOR = 300;
/** Milliseconds a hand needs to bring the record to its own speed. */
const GRIP = 35;
/** A hand that has not moved for this long holds the record still. A press is shorter. */
const HELD = 160;

interface Hand {
  angle: number;
  /** Where the record was when it was taken, in milliseconds of its turn. */
  from: number;
  turned: number;
  speed: number;
  time: number;
}

/** The part that turns. The music hears only this speed, whether the motor or a hand makes it. */
export function createTurntable(ring: HTMLElement) {
  const turn = ring.animate([{ transform: "rotate(0turn)" }, { transform: "rotate(1turn)" }], {
    duration: TURN,
    iterations: Infinity,
  });
  turn.pause();
  // An animation that repeats forever cannot run backwards past its start, so it starts far in.
  turn.currentTime = TURN * 1000;

  let goal = 0;
  let speed = 0;
  let down = false;
  let hand: Hand | null = null;
  let frame = 0;
  let last = 0;

  function step(now: number) {
    const passed = Math.min(50, now - last);
    last = now;
    if (hand) {
      const pull = now - hand.time > HELD ? 0 : hand.speed;
      speed += (pull - speed) * (1 - Math.exp(-passed / GRIP));
    } else {
      speed += (goal - speed) * (1 - Math.exp(-passed / MOTOR));
      if (Math.abs(goal - speed) < 0.01) speed = goal;
      turn.updatePlaybackRate(speed);
      if (speed === 0) turn.pause();
    }
    setSpeed(speed, down);
    frame = hand || speed !== goal ? requestAnimationFrame(step) : 0;
  }

  function run() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  return {
    start() {
      goal = 1;
      if (!hand) turn.play();
      run();
    },
    /** Lifts the needle and lets the record run out. */
    stop() {
      goal = 0;
      down = false;
      run();
    },
    setNeedle(on: boolean) {
      down = on;
      setSpeed(speed, down);
    },
    /** The record is not drawn while it is out of view. The music goes on. */
    setSeen(seen: boolean) {
      if (!seen) turn.pause();
      else if (goal && !hand) turn.play();
    },
    take(angle: number, time: number) {
      turn.pause();
      hand = { angle, from: Number(turn.currentTime), turned: 0, speed, time };
      run();
    },
    drag(angle: number, time: number) {
      if (!hand) return;
      const by = ((angle - hand.angle + 540) % 360) - 180;
      const passed = Math.max(1, time - hand.time);
      hand.turned += by;
      hand.speed = hand.speed * 0.6 + ((by / passed) * TURN * 0.4) / 360;
      hand.angle = angle;
      hand.time = time;
      turn.currentTime = hand.from + (hand.turned / 360) * TURN;
    },
    /** Lets go. It says whether the hand has turned the record. */
    release(time: number) {
      if (!hand) return false;
      const spun = Math.abs(hand.turned) >= PRESS;
      if (spun) speed = time - hand.time > HELD ? 0 : Math.max(-FASTEST, Math.min(FASTEST, hand.speed));
      hand = null;
      turn.play();
      run();
      return spun;
    },
    remove() {
      cancelAnimationFrame(frame);
      turn.cancel();
    },
  };
}

export type Turntable = ReturnType<typeof createTurntable>;
