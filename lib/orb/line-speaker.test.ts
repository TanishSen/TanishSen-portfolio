import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Line } from "./line";
import { createLineSpeaker, type LineParts } from "./line-speaker";

const TEXT = "Tanish builds agents.";
const LINE: Line = {
  audio: "",
  times: [
    [0, 300],
    [350, 700],
    [800, 1400],
  ],
};

const settle = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

function setUp(load: LineParts["load"] = async () => LINE, hasBrowserVoice = true) {
  let frame: (() => void) | undefined;
  const play = vi.fn(async () => {});
  const audio: LineParts["audio"] = { src: "", currentTime: 0, duration: 1.5, play, pause: vi.fn(), onended: null, onerror: null };
  const browser = { speak: vi.fn(), stop: vi.fn() };
  const loadSpy = vi.fn(load);
  const speaker = createLineSpeaker({
    audio,
    load: loadSpy,
    toUrl: () => "blob:line",
    onFrame: (act) => (frame = act),
    browser: hasBrowserVoice ? browser : null,
  });
  const heard: string[] = [];
  const paces: number[] = [];
  const handlers = {
    onSaid: vi.fn(),
    onWord: (word: string, pace: number) => {
      heard.push(word);
      paces.push(pace);
    },
    onDone: vi.fn(),
  };
  const at = (ms: number) => {
    audio.currentTime = ms / 1000;
    frame?.();
  };
  const end = () => (audio.onended as (() => void) | null)?.();
  return { speaker, audio, play, browser, load: loadSpy, handlers, heard, paces, at, end };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("a recorded line", () => {
  it("reports each word when it can be heard", async () => {
    const { speaker, handlers, heard, at, end } = setUp();
    speaker.speak(TEXT, 0, handlers);
    await settle();
    expect(heard).toEqual(["Tanish"]);
    at(340);
    expect(heard).toEqual(["Tanish"]);
    at(360);
    at(810);
    expect(heard).toEqual(["Tanish", "builds", "agents."]);
    expect(handlers.onSaid).toHaveBeenLastCalledWith(TEXT.length);
    expect(handlers.onDone).not.toHaveBeenCalled();
    end();
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("gives the mouth as long as the word really takes", async () => {
    const slow = { ...LINE, times: LINE.times.map(([a, b]) => [a * 2, b * 2] as [number, number]) };
    const normal = setUp();
    const long = setUp(async () => slow);
    for (const each of [normal, long]) {
      each.speaker.speak(TEXT, 0, each.handlers);
      await settle();
    }
    expect(long.paces[0] / normal.paces[0]).toBeCloseTo(2, 1);
  });

  it("jumps over words that were missed while the page was busy", async () => {
    const { speaker, handlers, heard, at } = setUp();
    speaker.speak(TEXT, 0, handlers);
    await settle();
    at(900);
    expect(heard).toEqual(["Tanish", "agents."]);
  });

  it("goes on from the word where it was stopped", async () => {
    const { speaker, audio, handlers, heard } = setUp();
    speaker.speak(TEXT, 6, handlers);
    await settle();
    expect(audio.currentTime).toBeCloseTo(0.35);
    expect(heard).toEqual(["builds"]);
  });

  it("works out the words when the voice only gave its sound", async () => {
    const { speaker, handlers, heard, at } = setUp(async () => ({ audio: "", times: [] }));
    speaker.speak(TEXT, 0, handlers);
    await settle();
    for (let ms = 0; ms <= 1500; ms += 50) at(ms);
    expect(heard).toEqual(["Tanish", "builds", "agents."]);
  });

  it("is fetched once, also when it was asked for ahead of time", async () => {
    const { speaker, load, handlers } = setUp();
    await speaker.prepare(TEXT, "a pass");
    speaker.speak(TEXT, 0, handlers);
    await settle();
    speaker.speak(TEXT, 0, handlers);
    await settle();
    expect(load).toHaveBeenCalledExactlyOnceWith(TEXT, "a pass");
  });
});

describe("stopping", () => {
  it("is silent at once and calls nothing afterwards", async () => {
    const { speaker, audio, handlers, heard, at, end } = setUp();
    speaker.speak(TEXT, 0, handlers);
    await settle();
    speaker.stop();
    expect(audio.pause).toHaveBeenCalled();
    at(900);
    end();
    expect(heard).toEqual(["Tanish"]);
    expect(handlers.onDone).not.toHaveBeenCalled();
  });

  it("does not start a line that arrives late", async () => {
    let arrive: (line: Line) => void = () => {};
    const { speaker, play, handlers } = setUp(() => new Promise((resolve) => (arrive = resolve)));
    speaker.speak(TEXT, 0, handlers);
    speaker.stop();
    arrive(LINE);
    await settle();
    expect(play).not.toHaveBeenCalled();
  });

  it("leaves the browser's voice alone unless it was talking", async () => {
    const { speaker, browser, handlers } = setUp();
    speaker.speak(TEXT, 0, handlers);
    await settle();
    speaker.stop();
    expect(browser.stop).not.toHaveBeenCalled();
  });
});

describe("the browser's voice takes over", () => {
  it("for the whole visit when the site has no recorded voice", async () => {
    const { speaker, load, browser, handlers } = setUp(async () => null);
    speaker.speak(TEXT, 6, handlers);
    await settle();
    expect(browser.speak).toHaveBeenCalledExactlyOnceWith(TEXT, 6, handlers);
    speaker.stop();
    expect(browser.stop).toHaveBeenCalled();
    speaker.speak("Another one.", 0, handlers);
    expect(browser.speak).toHaveBeenCalledTimes(2);
    expect(load).toHaveBeenCalledOnce();
  });

  it("for one line that did not arrive, and tries again the next time", async () => {
    let broken = true;
    const { speaker, load, play, browser, handlers } = setUp(async () => {
      if (broken) throw new Error("offline");
      return LINE;
    });
    speaker.speak(TEXT, 0, handlers);
    await settle();
    expect(browser.speak).toHaveBeenCalledOnce();
    broken = false;
    speaker.speak(TEXT, 0, handlers);
    await settle();
    expect(load).toHaveBeenCalledTimes(2);
    expect(play).toHaveBeenCalledOnce();
  });

  it("when the line takes too long, and the late one stays silent", async () => {
    let arrive: (line: Line) => void = () => {};
    const { speaker, play, browser, handlers } = setUp(() => new Promise((resolve) => (arrive = resolve)));
    speaker.speak(TEXT, 0, handlers);
    vi.advanceTimersByTime(5000);
    expect(browser.speak).toHaveBeenCalledOnce();
    arrive(LINE);
    await settle();
    expect(play).not.toHaveBeenCalled();
  });

  it("when the browser refuses to play", async () => {
    const { speaker, play, browser, handlers } = setUp();
    play.mockRejectedValueOnce(new Error("NotAllowedError"));
    speaker.speak(TEXT, 0, handlers);
    await settle();
    expect(browser.speak).toHaveBeenCalledOnce();
  });

  it("says that no voice will come when there is none either", async () => {
    const { speaker, handlers } = setUp(async () => null, false);
    speaker.speak(TEXT, 0, handlers);
    await settle();
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith(true);
  });
});
