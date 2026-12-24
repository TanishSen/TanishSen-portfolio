import { describe, expect, it, vi } from "vitest";
import type { ListenHandlers } from "./listen";
import { createSession, historyOf, type Parts } from "./session";
import type { SpeechHandlers } from "./speech";
import type { Answer, Turn } from "./types";

const answer = (text: string): Answer => ({ id: text, text, known: true, followUps: [] });
const GREETING = answer("Hello there. Ask me anything.");

/** A session with a voice, a microphone and a lookup that the test controls by hand. */
function setUp(parts: Partial<Parts> = {}) {
  const log: string[] = [];
  const voice: { text: string; from: number; handlers: SpeechHandlers }[] = [];
  const mic: ListenHandlers[] = [];
  const asked: { question: string; history: Turn[]; signal: AbortSignal; reply: (a: Answer) => Promise<void>; fail: () => Promise<void> }[] = [];

  const session = createSession({
    greeting: GREETING,
    voice: true,
    face: { onWord: () => {}, onOpen: () => {}, onSound: () => {}, onQuiet: () => log.push("face rests") },
    speaker: {
      speak: (text, from, handlers) => {
        log.push(`speak ${text}`);
        voice.push({ text, from, handlers });
      },
      stop: () => log.push("voice stops"),
    },
    listener: {
      listen: (handlers) => {
        log.push("mic opens");
        mic.push(handlers);
      },
      stop: () => log.push("mic closes"),
    },
    ask: (question, history, signal) =>
      new Promise((resolve, reject) => {
        signal.addEventListener("abort", () => {
          log.push(`cancel ${question}`);
          reject(signal.reason);
        });
        asked.push({
          question,
          history,
          signal,
          reply: async (a) => resolve(a),
          fail: async () => reject(new Error("offline")),
        });
      }),
    ...parts,
  });
  const lastText = () => {
    const last = session.get().entries.at(-1);
    return last?.from === "orb" ? last.answer.text : last?.text;
  };
  return { session, log, voice, mic, asked, lastText };
}

describe("opening", () => {
  it("shows the greeting and speaks it inside the press itself", () => {
    const { session, voice, lastText } = setUp();
    session.open();
    expect(session.get().phase).toBe("speaking");
    expect(lastText()).toBe(GREETING.text);
    expect(voice).toHaveLength(1);
  });

  it("greets once when it is pressed twice quickly", () => {
    const { session, voice } = setUp();
    session.open();
    session.open();
    expect(voice).toHaveLength(1);
    expect(session.get().entries).toHaveLength(1);
  });

  it("shows the greeting without sound when the voice is off", () => {
    const { session, voice, lastText } = setUp({ voice: false });
    session.open();
    expect(session.get().phase).toBe("idle");
    expect(lastText()).toBe(GREETING.text);
    expect(voice).toHaveLength(0);
  });

  it("keeps the conversation and does not greet again", () => {
    const { session, voice } = setUp();
    session.open();
    session.close();
    session.open();
    expect(session.get().phase).toBe("idle");
    expect(session.get().entries).toHaveLength(1);
    expect(voice).toHaveLength(1);
  });
});

describe("a question", () => {
  it("goes from thinking to speaking to idle", async () => {
    const { session, asked, voice, lastText } = setUp();
    session.open();
    session.ask("  What do you build?  ");
    expect(session.get().phase).toBe("thinking");
    expect(asked[0].question).toBe("What do you build?");

    await asked[0].reply(answer("Agents."));
    expect(session.get().phase).toBe("speaking");
    expect(lastText()).toBe("Agents.");

    voice[1].handlers.onDone(false);
    expect(session.get().phase).toBe("idle");
  });

  it("ignores an empty question", () => {
    const { session, asked } = setUp();
    session.open();
    session.ask("   ");
    expect(asked).toHaveLength(0);
    expect(session.get().phase).toBe("speaking");
  });

  it("says so when the lookup breaks", async () => {
    const { session, asked, lastText } = setUp();
    session.open();
    session.ask("Hello?");
    await asked[0].fail();
    await vi.waitFor(() => expect(session.get().phase).toBe("speaking"));
    expect(lastText()).toMatch(/went wrong/);
  });
});

describe("interrupting", () => {
  it("keeps the words said so far when the visitor asks while it speaks", async () => {
    const { session, voice, asked, log } = setUp();
    session.open();
    session.ask("First");
    await asked[0].reply(answer("One two three four."));
    voice[1].handlers.onSaid(7);
    log.length = 0;

    session.ask("Second");
    expect(log[0]).toBe("voice stops");
    expect(session.get().phase).toBe("thinking");
    expect(asked[1].history).toEqual([{ question: "First", answer: "One two" }]);

    voice[1].handlers.onSaid(19);
    voice[1].handlers.onDone(false);
    expect(session.get().phase).toBe("thinking");
    expect(historyOf(session.get().entries)).toEqual([{ question: "First", answer: "One two" }]);
  });

  it("cancels the running question before it starts the next one", async () => {
    const { session, asked, log, lastText } = setUp();
    session.open();
    session.ask("First");
    log.length = 0;
    session.ask("Second");
    expect(log).toEqual(["voice stops", "cancel First", "mic closes", "face rests"]);

    await asked[0].reply(answer("Late"));
    expect(lastText()).toBe("Second");
    await asked[1].reply(answer("In time"));
    expect(lastText()).toBe("In time");
  });

  it("drops the answer when it is closed while thinking", async () => {
    const { session, asked, voice } = setUp();
    session.open();
    session.ask("First");
    session.close();
    expect(asked[0].signal.aborted).toBe(true);
    await asked[0].reply(answer("Late"));
    await Promise.resolve();
    expect(session.get().phase).toBe("closed");
    expect(session.get().entries).toHaveLength(2);
    expect(voice).toHaveLength(1);
  });

  it("stops everything when the page takes it away", () => {
    const { session, log, voice } = setUp();
    session.open();
    log.length = 0;
    session.close();
    expect(log).toEqual(["voice stops", "mic closes", "face rests"]);
    voice[0].handlers.onDone(false);
    expect(session.get().phase).toBe("closed");
  });

  it("goes on from where it was stopped", () => {
    const { session, voice } = setUp();
    session.open();
    voice[0].handlers.onSaid(12);
    session.stop();
    expect(session.get().phase).toBe("idle");
    session.repeat();
    expect(voice[1].from).toBe(12);
    voice[1].handlers.onDone(false);
    session.repeat();
    expect(voice[2].from).toBe(0);
  });
});

describe("the voice switch", () => {
  it("stops the voice and leaves the answer to read", () => {
    const { session } = setUp();
    session.open();
    session.setVoice(false);
    expect(session.get()).toMatchObject({ phase: "idle", voice: false });
    expect(session.get().entries[0]).toMatchObject({ silent: "off" });
  });

  it("reads the last answer when it is turned on", () => {
    const { session, voice } = setUp({ voice: false });
    session.open();
    session.setVoice(true);
    expect(session.get().phase).toBe("speaking");
    expect(voice[0].text).toBe(GREETING.text);
  });

  it("falls back to captions when the browser has no working voice", async () => {
    const { session, voice, asked } = setUp();
    session.open();
    voice[0].handlers.onDone(true);
    expect(session.get()).toMatchObject({ phase: "idle", voice: false });

    session.ask("Still there?");
    await asked[0].reply(answer("Yes."));
    expect(session.get().phase).toBe("idle");
    expect(voice).toHaveLength(1);
  });

  it("stays silent without speech support", () => {
    const { session } = setUp({ speaker: null });
    session.open();
    session.setVoice(true);
    session.repeat();
    expect(session.get()).toMatchObject({ phase: "idle", voice: false });
  });
});

describe("the microphone", () => {
  it("closes before it answers and asks what it heard", async () => {
    const { session, mic, asked, log } = setUp();
    session.open();
    session.listen();
    expect(log.slice(-4)).toEqual(["voice stops", "mic closes", "face rests", "mic opens"]);
    mic[0].onHeard("what do");
    expect(session.get().heard).toBe("what do");

    log.length = 0;
    mic[0].onDone("what do you build");
    expect(log).toContain("mic closes");
    expect(asked[0].question).toBe("what do you build");
    expect(session.get().heard).toBe("");
  });

  it("explains a refusal and clears it with the next question", () => {
    const { session, mic } = setUp();
    session.open();
    session.listen();
    mic[0].onProblem("blocked");
    expect(session.get()).toMatchObject({ phase: "idle", problem: "blocked" });
    session.ask("Typed instead");
    expect(session.get().problem).toBeNull();
  });

  it("ignores words that arrive after it was closed", () => {
    const { session, mic, asked } = setUp();
    session.open();
    session.listen();
    session.stop();
    mic[0].onHeard("late");
    mic[0].onDone("late");
    expect(session.get()).toMatchObject({ phase: "idle", heard: "" });
    expect(asked).toHaveLength(0);
  });

  it("does nothing without speech recognition", () => {
    const { session } = setUp({ listener: null });
    session.open();
    session.listen();
    expect(session.get().phase).toBe("speaking");
  });
});

describe("talking without pressing again", () => {
  /** Asks by microphone and lets the voice finish its answer. */
  async function talk(reply: Partial<Answer> = {}) {
    const all = setUp();
    all.session.open();
    all.session.listen();
    all.mic[0].onDone("what do you build");
    await all.asked[0].reply({ ...answer("Agents."), ...reply });
    all.voice.at(-1)?.handlers.onDone(false);
    return all;
  }

  it("listens again after a spoken answer to a spoken question", async () => {
    const { session, mic, asked } = await talk();
    expect(session.get().phase).toBe("listening");
    expect(session.get().entries.at(-1)).toMatchObject({ said: "Agents.".length });
    mic[1].onDone("tell me more");
    expect(asked[1].question).toBe("tell me more");
    expect(asked[1].history).toEqual([{ question: "what do you build", answer: "Agents." }]);
  });

  it("goes on for more than one round", async () => {
    const { session, mic, asked, voice } = await talk();
    mic[1].onDone("tell me more");
    await asked[1].reply(answer("More."));
    voice.at(-1)?.handlers.onDone(false);
    expect(session.get().phase).toBe("listening");
    expect(mic).toHaveLength(3);
  });

  it.each(["silent", "blocked", "failed"] as const)("rests without a complaint when the next round is %s", async (problem) => {
    const { session, mic } = await talk();
    mic[1].onProblem(problem);
    expect(session.get()).toMatchObject({ phase: "idle", problem: null, handsFree: false });
  });

  it("does not listen after a goodbye", async () => {
    const { session, mic } = await talk({ ends: true });
    expect(session.get().phase).toBe("idle");
    expect(mic).toHaveLength(1);
  });

  it("does not listen after a typed question", async () => {
    const { session, asked, voice, mic } = setUp();
    session.open();
    session.ask("typed");
    await asked[0].reply(answer("Agents."));
    voice.at(-1)?.handlers.onDone(false);
    expect(session.get().phase).toBe("idle");
    expect(mic).toHaveLength(0);
  });

  it("ends when the visitor presses stop, and a typed question then does not bring it back", async () => {
    const { session, asked, voice, mic } = await talk();
    session.stop();
    session.ask("typed");
    await asked[1].reply(answer("Typed answer."));
    voice.at(-1)?.handlers.onDone(false);
    expect(session.get().phase).toBe("idle");
    expect(mic).toHaveLength(2);
  });

  it("does not listen when the answer was only written", async () => {
    const { session, asked, mic } = setUp({ voice: false });
    session.open();
    session.listen();
    mic[0].onDone("what do you build");
    await asked[0].reply(answer("Agents."));
    expect(session.get()).toMatchObject({ phase: "idle", handsFree: false });
    expect(mic).toHaveLength(1);
  });
});
