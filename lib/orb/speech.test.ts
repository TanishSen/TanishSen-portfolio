import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSpeaker, pickVoice, splitForSpeech, type SpeechHandlers } from "./speech";
import { wordTime } from "./mouth";

const voice = (name: string, lang: string) => ({ name, lang });

describe("splitForSpeech", () => {
  it("cuts at sentence ends and keeps the place in the text", () => {
    const text = "I use Next.js and FastAPI. Do you? Yes!";
    const pieces = splitForSpeech(text);
    expect(pieces.map((p) => p.text)).toEqual(["I use Next.js and FastAPI.", "Do you?", "Yes!"]);
    for (const piece of pieces) expect(text.slice(piece.start, piece.end)).toBe(piece.text);
  });

  it("keeps every piece short enough for Chrome and loses no words", () => {
    const text = `${"a long part of one sentence, ".repeat(12)}and the end.`;
    const pieces = splitForSpeech(text);
    expect(Math.max(...pieces.map((p) => p.text.length))).toBeLessThanOrEqual(180);
    expect(pieces.map((p) => p.text).join(" ")).toBe(text);
  });

  it("returns nothing for blank text", () => {
    expect(splitForSpeech("  ")).toEqual([]);
  });
});

describe("pickVoice", () => {
  it("skips the joke voices on a Mac", () => {
    const voices = [voice("Albert", "en-US"), voice("Zarvox", "en-US"), voice("Samantha", "en-US"), voice("Thomas", "fr-FR")];
    expect(pickVoice(voices, "de-DE")?.name).toBe("Samantha");
  });

  it("prefers a natural voice to a flat one on Windows", () => {
    const voices = [voice("Microsoft David - English (United States)", "en-US"), voice("Microsoft Ava Online (Natural) - English (United States)", "en-US")];
    expect(pickVoice(voices, "en-US")?.name).toContain("Ava");
  });

  it("follows the visitor's own English between equal voices", () => {
    const voices = [voice("Samantha", "en-US"), voice("Daniel", "en-GB")];
    expect(pickVoice(voices, "en-GB")?.name).toBe("Daniel");
  });

  it("reads Android's language codes", () => {
    expect(pickVoice([voice("Deutsch", "de_DE"), voice("English United Kingdom", "en_GB")], "en-GB")?.lang).toBe("en_GB");
  });

  it("has no answer without an English voice", () => {
    expect(pickVoice([voice("Thomas", "fr-FR")], "fr-FR")).toBeNull();
  });
});

class FakeUtterance {
  lang = "";
  voice: { name: string } | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onboundary: ((event: { name: string; charIndex: number }) => void) | null = null;
  constructor(public text: string) {}
}

function setUp(voices: Pick<SpeechSynthesisVoice, "name" | "lang" | "localService">[] = []) {
  const queue: FakeUtterance[] = [];
  const synth = {
    speaking: false,
    pending: false,
    speak: vi.fn((utterance: FakeUtterance) => {
      queue.push(utterance);
      synth.speaking = true;
    }),
    cancel: vi.fn(() => {
      synth.speaking = false;
    }),
    resume: vi.fn(),
    getVoices: () => voices,
  };
  const speaker = createSpeaker({
    synth: synth as unknown as SpeechSynthesis,
    Utterance: FakeUtterance as unknown as typeof SpeechSynthesisUtterance,
    language: "en-US",
  });
  const said: number[] = [];
  const handlers = { onSaid: (n) => said.push(n), onWord: vi.fn(), onDone: vi.fn() } satisfies SpeechHandlers;
  return { queue, synth, speaker, said, handlers };
}

describe("createSpeaker", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("speaks the first sentence at once, inside the press", () => {
    const { speaker, synth, handlers } = setUp();
    speaker.speak("One. Two.", 0, handlers);
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });

  it("goes sentence by sentence and reports each word", () => {
    const { speaker, queue, said, handlers } = setUp();
    speaker.speak("One two. Three.", 0, handlers);
    queue[0].onstart?.();
    queue[0].onboundary?.({ name: "word", charIndex: 4 });
    expect(said).toEqual([8]);
    queue[0].onend?.();
    expect(queue[1].text).toBe("Three.");
    queue[1].onstart?.();
    queue[1].onend?.();
    expect(said.at(-1)).toBe(15);
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("moves through the sentence when the voice does not report words", () => {
    const { speaker, queue, said, handlers } = setUp();
    speaker.speak("One two. Three.", 0, handlers);
    queue[0].onstart?.();
    vi.advanceTimersByTime(5000);
    expect(said[0]).toBeLessThan(8);
    expect(said).toContain(8);
  });

  it("names each word as it comes, so the mouth can follow", () => {
    const { speaker, queue, handlers } = setUp();
    speaker.speak("Hi, one try-on.", 0, handlers);
    queue[0].onstart?.();
    for (const charIndex of [0, 4, 8]) queue[0].onboundary?.({ name: "word", charIndex });
    expect(handlers.onWord.mock.calls.map(([word]) => word)).toEqual(["Hi,", "one", "try-on."]);
  });

  it("goes on to the next word when Chrome reports the one before it twice", () => {
    const { speaker, queue, said, handlers } = setUp();
    speaker.speak("In January 2026 again.", 0, handlers);
    queue[0].onstart?.();
    for (const charIndex of [0, 3, 3, 16]) queue[0].onboundary?.({ name: "word", charIndex });
    expect(handlers.onWord.mock.calls.map(([word]) => word)).toEqual(["In", "January", "2026", "again."]);
    expect(said).toEqual([2, 10, 15, 22]);
  });

  it("learns how fast the voice talks", () => {
    const { speaker, queue, handlers } = setUp();
    speaker.speak("question question question question question question question", 0, handlers);
    queue[0].onstart?.();
    for (let i = 0; i < 7; i++) {
      queue[0].onboundary?.({ name: "word", charIndex: i * 9 });
      vi.advanceTimersByTime(wordTime("question") * 1.5);
    }
    const paces = handlers.onWord.mock.calls.map(([, pace]) => pace);
    expect(paces[0]).toBe(1);
    expect(paces[6]).toBeGreaterThan(1.3);
    expect(paces[6]).toBeLessThan(1.5);
  });

  it("works out the words of a voice that does not report them, at once from the second sentence on", () => {
    const { speaker, queue, handlers } = setUp();
    speaker.speak("One two three four five six seven eight. Nine ten.", 0, handlers);
    queue[0].onstart?.();
    vi.advanceTimersByTime(850);
    expect(handlers.onWord).not.toHaveBeenCalled();
    vi.advanceTimersByTime(3000);
    // The words that were over by then are left out.
    const words = handlers.onWord.mock.calls.map(([word]) => word);
    expect(words).not.toContain("One");
    expect(words.at(-1)).toBe("eight.");
    queue[0].onend?.();
    queue[1].onstart?.();
    vi.advanceTimersByTime(150);
    expect(handlers.onWord.mock.lastCall?.[0]).toBe("Nine");
  });

  it("says no more words after it was stopped", () => {
    const { speaker, queue, handlers } = setUp();
    speaker.speak("One two three four five six seven eight.", 0, handlers);
    queue[0].onstart?.();
    vi.advanceTimersByTime(1200);
    const before = handlers.onWord.mock.calls.length;
    speaker.stop();
    vi.advanceTimersByTime(5000);
    expect(handlers.onWord).toHaveBeenCalledTimes(before);
  });

  it("starts again at the sentence it was stopped in", () => {
    const { speaker, queue, handlers } = setUp();
    speaker.speak("One two. Three four.", 12, handlers);
    expect(queue[0].text).toBe("Three four.");
  });

  it("waits a moment after a cancel, or Chrome drops the next sentence", () => {
    const { speaker, queue, synth, handlers } = setUp();
    speaker.speak("One.", 0, handlers);
    speaker.speak("Two.", 0, handlers);
    expect(synth.cancel).toHaveBeenCalledTimes(1);
    expect(queue).toHaveLength(1);
    vi.advanceTimersByTime(100);
    expect(queue[1].text).toBe("Two.");
  });

  it("reports nothing after it was stopped", () => {
    const { speaker, queue, said, handlers } = setUp();
    speaker.speak("One. Two.", 0, handlers);
    speaker.stop();
    queue[0].onstart?.();
    queue[0].onend?.();
    queue[0].onerror?.();
    vi.advanceTimersByTime(60_000);
    expect(queue).toHaveLength(1);
    expect(said).toEqual([]);
    expect(handlers.onDone).not.toHaveBeenCalled();
  });

  it("gives up when no sound starts", () => {
    const { speaker, handlers } = setUp();
    speaker.speak("One.", 0, handlers);
    vi.advanceTimersByTime(5000);
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("takes a voice on the device when the online one stays silent, and keeps it", () => {
    const { speaker, queue, handlers } = setUp([
      { name: "Google US English", lang: "en-US", localService: false },
      { name: "Fred", lang: "en-US", localService: true },
    ]);
    speaker.speak("One. Two.", 0, handlers);
    expect(queue[0].voice?.name).toBe("Google US English");
    vi.advanceTimersByTime(3000);
    expect(queue[1]).toMatchObject({ text: "One.", voice: { name: "Fred" } });
    expect(handlers.onDone).not.toHaveBeenCalled();

    queue[0].onstart?.();
    vi.advanceTimersByTime(5000);
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith(true);

    speaker.speak("Three.", 0, handlers);
    vi.advanceTimersByTime(100);
    expect(queue.at(-1)).toMatchObject({ text: "Three.", voice: { name: "Fred" } });
  });

  it("notices when the browser skips the sentence without a sound", () => {
    const { speaker, queue, handlers } = setUp();
    speaker.speak("One. Two.", 0, handlers);
    queue[0].onend?.();
    expect(queue).toHaveLength(1);
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("moves on when a voice never reports its end", () => {
    const { speaker, queue, handlers } = setUp();
    speaker.speak("One. Two.", 0, handlers);
    queue[0].onstart?.();
    vi.advanceTimersByTime(5000);
    expect(queue[1].text).toBe("Two.");
    expect(handlers.onDone).not.toHaveBeenCalled();
  });
});
