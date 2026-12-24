import { describe, expect, it } from "vitest";
import { createFace, type Face, type Mood } from "./face";

const SHUT = { open: 0, wide: 0 };
const FRAME = 1 / 60;

/** Always the same luck, so every run plays the same way. */
function setUp(mood: Mood = "idle") {
  let seed = 7;
  const face = createFace(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
  face.setMood(mood);
  const run = (seconds: number, shape = SHUT, heard = 0) => {
    const frames: Face[] = [];
    for (let t = 0; t < seconds; t += FRAME) frames.push(face.step(FRAME, shape, heard));
    return frames;
  };
  return { face, run, last: (...args: Parameters<typeof run>) => run(...args).at(-1) as Face };
}

const blinks = (frames: Face[]) => frames.filter(({ leftEye }, i) => leftEye < 0.1 && (frames[i - 1]?.leftEye ?? 1) >= 0.1).length;

describe("the face", () => {
  it("blinks every few seconds, with both eyes", () => {
    const frames = setUp("listening").run(30);
    expect(blinks(frames)).toBeGreaterThan(4);
    expect(blinks(frames)).toBeLessThan(16);
    expect(frames.some(({ rightEye }) => rightEye < 0.1)).toBe(true);
  });

  it("moves its mouth with the voice, and within a tenth of a second", () => {
    const { last } = setUp("speaking");
    expect(last(1).mouth.open).toBeLessThan(0.02);
    expect(last(0.1, { open: 0.9, wide: -0.5 }).mouth.open).toBeGreaterThan(0.7);
    expect(last(0.15).mouth.open).toBeLessThan(0.1);
  });

  it("does not talk in any other mood", () => {
    expect(setUp("listening").last(1, { open: 0.9, wide: 0 }).mouth.open).toBe(0);
  });

  it("gets louder with what the visitor says", () => {
    const { last } = setUp("listening");
    expect(last(1).loud).toBeLessThan(0.02);
    expect(last(0.4, SHUT, 1).loud).toBeGreaterThan(0.8);
  });

  it("looks at the pointer, but looks up while it thinks", () => {
    const at = { x: 0.9, y: -0.6 };
    const listening = setUp("listening");
    listening.face.lookAt(at);
    expect(listening.last(1.5).turn).toMatchObject({ x: expect.closeTo(0.9, 1), y: expect.closeTo(-0.6, 1) });
    const thinking = setUp("thinking");
    thinking.face.lookAt(at);
    expect(thinking.last(1.5).turn.y).toBeGreaterThan(0.4);
  });

  it("gives way when it is pressed and swings back", () => {
    const { face, last } = setUp();
    face.press({ x: 0.2, y: 0.1 });
    expect(last(0.1).stretch).toBeGreaterThan(0.08);
    face.release();
    expect(last(2).stretch).toBeLessThan(0.05);
  });

  it("holds on when it is pulled away, and comes back", () => {
    const { face, last } = setUp();
    face.press({ x: 0, y: 0 });
    face.pull({ x: 8, y: 0 });
    const pulled = last(0.6).place.x;
    expect(pulled).toBeGreaterThan(0.3);
    expect(pulled).toBeLessThan(0.7);
    face.release();
    expect(Math.abs(last(2).place.x)).toBeLessThan(0.08);
  });

  it("smiles with its eyes when it is stroked, and stops after a while", () => {
    const { face, run, last } = setUp();
    for (let i = 0; i < 60; i++) {
      face.stroke({ x: 0.1, y: 0 });
      run(FRAME);
    }
    expect(last(0.2).squint).toBeGreaterThan(0.7);
    expect(last(5).squint).toBeLessThan(0.1);
  });

  it("lands again after a hop", () => {
    const { face, run } = setUp();
    face.play("hop");
    const heights = run(1.2).map(({ lift }) => lift);
    expect(Math.max(...heights)).toBeGreaterThan(0.12);
    expect(heights.at(-1)).toBe(0);
  });

  it("falls asleep when nothing happens, and wakes up for the pointer", () => {
    const { face, last } = setUp();
    expect(last(60).leftEye).toBeLessThan(0.3);
    expect(face.isDozing()).toBe(true);
    face.lookAt({ x: 0.2, y: 0 });
    expect(face.isDozing()).toBe(false);
    expect(Math.max(last(1).leftEye, last(0.4).leftEye)).toBeGreaterThan(0.9);
  });

  it.each<Mood>(["idle", "listening", "thinking", "speaking", "sorry"])("stays inside its canvas when %s and played with", (mood) => {
    const { face, run } = setUp(mood);
    for (let i = 0; i < 30; i++) {
      face.press({ x: 1, y: 1 });
      face.pull({ x: Math.cos(i) * 5, y: Math.sin(i) * 5 });
      for (const { place, stretch, size } of run(0.3, { open: 1, wide: 1 }, 1)) {
        expect(Math.hypot(place.x, place.y) + (1 + stretch) * (1 + size)).toBeLessThan(1 / 0.56 + 0.12);
      }
      face.release();
      run(0.1);
    }
  });

  it("shows each mood without any motion", () => {
    const { face } = setUp();
    const poses = (["idle", "listening", "thinking", "speaking", "sorry"] as const).map((mood) => {
      face.setMood(mood);
      expect(face.still()).toEqual(face.still());
      return JSON.stringify(face.still());
    });
    expect(new Set(poses).size).toBe(5);
  });
});
