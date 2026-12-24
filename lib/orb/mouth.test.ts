import { describe, expect, it } from "vitest";
import { createMouth, pauseAfter, soundsOf, wordTime } from "./mouth";

describe("soundsOf", () => {
  it.each(["map", "bob", "pump"])("shuts the lips at both ends of %s", (word) => {
    const sounds = soundsOf(word);
    expect(sounds[0].open).toBe(0);
    expect(sounds.at(-1)?.open).toBe(0);
    expect(Math.max(...sounds.map(({ open }) => open))).toBeGreaterThan(0.4);
  });

  it("makes a round mouth for room and a wide one for see", () => {
    expect(soundsOf("room").some(({ wide }) => wide < -0.8)).toBe(true);
    expect(soundsOf("see").some(({ wide }) => wide > 0.8)).toBe(true);
  });

  it("leaves out the silent e", () => {
    expect(soundsOf("site")).toEqual(soundsOf("sit"));
    expect(soundsOf("the").at(-1)?.open).toBeGreaterThan(0);
  });

  it("opens once for each letter of a short name in capitals", () => {
    expect(soundsOf("AI").filter(({ open }) => open > 0.5)).toHaveLength(2);
    expect(soundsOf("SQL,").filter(({ open }) => open > 0.5)).toHaveLength(3);
  });

  it("has nothing to say for a dash", () => {
    expect(soundsOf("–")).toEqual([]);
  });
});

describe("wordTime", () => {
  it("adds a pause after a comma and at the end of a sentence", () => {
    expect(pauseAfter("word")).toBe(0);
    expect(wordTime("word,") - wordTime("word")).toBe(pauseAfter(","));
    expect(wordTime("word.”") - wordTime("word")).toBe(0);
    expect(wordTime('word."') - wordTime("word")).toBe(pauseAfter("."));
  });

  // What the voices Samantha and Daniel of macOS take on average, in milliseconds.
  it.each([
    ["question", 540],
    ["orchestrator", 720],
    ["flights", 405],
    ["cited", 425],
    ["find", 345],
    ["the", 85],
    ["with", 140],
  ])("comes close to a real voice for %s", (word, real) => {
    expect(Math.abs(wordTime(word) - real)).toBeLessThan(Math.max(100, real * 0.25));
  });
});

describe("createMouth", () => {
  it("opens in a word and is shut after it", () => {
    const mouth = createMouth();
    mouth.say("father", 1000, 1);
    expect(mouth.shapeAt(999).open).toBe(0);
    expect(mouth.shapeAt(1000 + 130).open).toBeGreaterThan(0.6);
    expect(mouth.shapeAt(1000 + wordTime("father") + 1).open).toBe(0);
  });

  it("takes longer for a slow voice", () => {
    const mouth = createMouth();
    mouth.say("father", 0, 2);
    expect(mouth.shapeAt(260).open).toBeGreaterThan(0.6);
    expect(mouth.shapeAt(wordTime("father") + 100).open).toBeGreaterThan(0);
  });

  it("never jumps from one shape to the next", () => {
    const mouth = createMouth();
    mouth.say("orchestrator", 0, 1);
    for (let t = 1; t < wordTime("orchestrator"); t++) {
      expect(Math.abs(mouth.shapeAt(t).open - mouth.shapeAt(t - 1).open)).toBeLessThan(0.06);
    }
  });

  it("shuts at once when the voice is stopped", () => {
    const mouth = createMouth();
    mouth.say("father", 0, 1);
    mouth.hush();
    expect(mouth.shapeAt(130).open).toBe(0);
  });
});
