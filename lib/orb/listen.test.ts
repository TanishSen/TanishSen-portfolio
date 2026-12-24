import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createListener, englishOf, joinResults, type ListenHandlers, type Recognition } from "./listen";

let current: FakeRecognition;

describe("englishOf", () => {
  it.each([
    ["en-IN", "en-IN"],
    ["en_gb", "en-GB"],
    ["en", "en-US"],
    ["en-DE", "en-US"],
    ["hi-IN", "en-US"],
    ["de-DE", "en-US"],
    ["", "en-US"],
  ])("listens to %j as %s", (language, expected) => expect(englishOf(language)).toBe(expected));
});

class FakeRecognition implements Recognition {
  lang = "";
  continuous = true;
  interimResults = false;
  onaudiostart: Recognition["onaudiostart"] = null;
  onspeechstart: Recognition["onspeechstart"] = null;
  onresult: Recognition["onresult"] = null;
  onerror: Recognition["onerror"] = null;
  onend: Recognition["onend"] = null;
  start = vi.fn();
  abort = vi.fn(() => this.onend?.());
  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    current = this;
  }
  hear(...parts: string[]) {
    this.onresult?.({ results: parts.map((transcript) => [{ transcript }]) });
  }
}

const setUp = () => {
  const handlers = { onOpen: vi.fn(), onSound: vi.fn(), onHeard: vi.fn(), onDone: vi.fn(), onProblem: vi.fn() } satisfies ListenHandlers;
  const listener = createListener(FakeRecognition);
  listener.listen(handlers);
  return { handlers, listener };
};

describe("joinResults", () => {
  it("joins the parts of one sentence", () => {
    expect(joinResults(["what do", " you build"])).toBe("what do you build");
  });

  it("does not repeat a sentence that grows", () => {
    expect(joinResults(["what", "What do", "what do you build"])).toBe("what do you build");
  });
});

describe("createListener", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("hands over the text once, when the browser ends", () => {
    const { handlers } = setUp();
    current.hear("hello");
    expect(handlers.onHeard).toHaveBeenCalledWith("hello");
    current.onend?.();
    vi.advanceTimersByTime(5000);
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith("hello");
  });

  it("tells the orb when the microphone is on and how much is said", () => {
    const { handlers, listener } = setUp();
    current.onaudiostart?.();
    expect(handlers.onOpen).toHaveBeenCalledOnce();
    current.onspeechstart?.();
    current.hear("so");
    current.hear("so what do you build");
    const strengths = handlers.onSound.mock.calls.map(([strength]) => strength);
    expect(strengths).toEqual([...strengths].sort());
    expect(strengths).toHaveLength(3);
    listener.stop();
    current.onspeechstart?.();
    expect(handlers.onSound).toHaveBeenCalledTimes(3);
  });

  it("closes the microphone itself after a pause", () => {
    const { handlers } = setUp();
    current.hear("hello");
    vi.advanceTimersByTime(2000);
    expect(current.abort).toHaveBeenCalled();
    expect(handlers.onDone).toHaveBeenCalledExactlyOnceWith("hello");
  });

  it.each([
    ["not-allowed", "blocked"],
    ["audio-capture", "missing"],
    ["no-speech", "silent"],
    ["network", "failed"],
  ])("explains %s as %s", (error, problem) => {
    const { handlers } = setUp();
    current.onerror?.({ error });
    current.onend?.();
    expect(handlers.onProblem).toHaveBeenCalledExactlyOnceWith(problem);
  });

  it("reports nothing after it was stopped", () => {
    const { handlers, listener } = setUp();
    current.hear("hello");
    listener.stop();
    vi.advanceTimersByTime(5000);
    expect(handlers.onDone).not.toHaveBeenCalled();
    expect(handlers.onProblem).not.toHaveBeenCalled();
  });
});
