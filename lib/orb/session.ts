import type { Listener, ListenHandlers, MicProblem } from "./listen";
import type { Speaker, SpeechHandlers } from "./speech";
import type { Answer, Turn } from "./types";

export type Phase = "closed" | "idle" | "listening" | "thinking" | "speaking";

export interface Question {
  id: number;
  from: "visitor";
  text: string;
}

export interface Reply {
  id: number;
  from: "orb";
  answer: Answer;
  /** Characters of the answer said out loud so far. */
  said: number;
  /** Set when it was shown to be read, because the voice was off or did not work. */
  silent: false | "off" | "broken";
}

export type Entry = Question | Reply;

export interface Session {
  phase: Phase;
  /** Goes up each time the orb starts or drops something. Events that carry an older number are late. */
  turn: number;
  entries: Entry[];
  /** Words the microphone has picked up so far. */
  heard: string;
  /** Answers are read out loud. */
  voice: boolean;
  /** The visitor is talking, not typing. After each spoken answer the orb listens again by itself. */
  handsFree: boolean;
  problem: MicProblem | null;
}

export type SessionEvent =
  | { type: "open"; greeting: Answer }
  | { type: "close" }
  | { type: "ask"; question: string; turn?: number }
  | { type: "answer"; turn: number; answer: Answer }
  | { type: "said"; turn: number; upTo: number }
  | { type: "spoken"; turn: number; failed?: boolean }
  | { type: "listen" }
  | { type: "heard"; turn: number; text: string }
  | { type: "unheard"; turn: number; problem: MicProblem }
  | { type: "stop" }
  | { type: "repeat" }
  | { type: "voice"; on: boolean };

export function newSession(voice: boolean): Session {
  return { phase: "closed", turn: 0, entries: [], heard: "", voice, handsFree: false, problem: null };
}

/** Every change to the conversation goes through here. An event that does not apply returns the same object. */
export function reduce(session: Session, event: SessionEvent): Session {
  switch (event.type) {
    case "open":
      if (session.phase !== "closed") return session;
      return session.entries.length > 0
        ? { ...halt(session), phase: "idle" }
        : withReply(halt(session), event.greeting);

    case "close":
      return session.phase === "closed" ? session : { ...halt(session), phase: "closed", handsFree: false, problem: null };

    case "ask": {
      const text = event.question.trim();
      if (session.phase === "closed" || !text || isLate(session, event.turn)) return session;
      const halted = halt(session);
      const question: Question = { id: halted.entries.length, from: "visitor", text };
      const handsFree = session.handsFree || session.phase === "listening";
      return { ...halted, phase: "thinking", handsFree, problem: null, entries: [...halted.entries, question] };
    }

    case "answer":
      if (session.phase !== "thinking" || isLate(session, event.turn)) return session;
      return withReply(session, event.answer);

    case "said":
      if (session.phase !== "speaking" || isLate(session, event.turn)) return session;
      return editLastReply(session, (reply) => (event.upTo > reply.said ? { ...reply, said: event.upTo } : reply));

    case "spoken": {
      if (session.phase !== "speaking" || isLate(session, event.turn)) return session;
      if (event.failed) {
        const mute: Session = { ...session, phase: "idle", voice: false, handsFree: false };
        return editLastReply(mute, (reply) => ({ ...reply, silent: "broken" }));
      }
      const over: Session = session.handsFree ? { ...halt(session), phase: "listening" } : { ...session, phase: "idle" };
      return editLastReply(over, (reply) => ({ ...reply, said: reply.answer.text.length }));
    }

    case "listen":
      if (session.phase === "closed" || session.phase === "listening") return session;
      return { ...halt(session), phase: "listening", handsFree: false, problem: null };

    case "heard":
      if (session.phase !== "listening" || isLate(session, event.turn)) return session;
      return { ...session, heard: event.text };

    case "unheard":
      if (session.phase !== "listening" || isLate(session, event.turn)) return session;
      // When the orb went on listening by itself, saying nothing is a way to end the talk and not a problem.
      return { ...halt(session), phase: "idle", handsFree: false, problem: session.handsFree ? null : event.problem };

    case "stop":
      if (session.phase === "closed" || session.phase === "idle") return session;
      return { ...halt(session), phase: "idle", handsFree: false };

    case "repeat": {
      const last = session.entries.at(-1);
      if (session.phase !== "idle" || last?.from !== "orb") return session;
      return readLastReply(session, isUnfinished(last) ? last.said : 0);
    }

    case "voice": {
      if (event.on === session.voice) return session;
      if (!event.on) {
        const quiet: Session = { ...session, voice: false, handsFree: false };
        if (session.phase !== "speaking") return quiet;
        return { ...editLastReply(halt(quiet), (reply) => ({ ...reply, silent: "off" })), phase: "idle" };
      }
      const last = session.entries.at(-1);
      return session.phase === "idle" && last?.from === "orb" && isUnfinished(last)
        ? readLastReply(session, last.said)
        : { ...session, voice: true };
    }
  }
}

/** Some of it has not been said out loud. */
export function isUnfinished(reply: Reply) {
  return reply.said < reply.answer.text.length;
}

/** What was asked and what the visitor got to hear or read of each answer. */
export function historyOf(entries: Entry[]): Turn[] {
  const turns: Turn[] = [];
  entries.forEach((entry, i) => {
    const before = entries[i - 1];
    if (entry.from !== "orb" || before?.from !== "visitor") return;
    const { text } = entry.answer;
    turns.push({ question: before.text, answer: entry.silent ? text : text.slice(0, entry.said) });
  });
  return turns;
}

export interface Parts {
  ask: (question: string, history: Turn[], signal: AbortSignal) => Promise<Answer>;
  greeting: Answer;
  /** Null when the browser has no speech. */
  speaker: Speaker | null;
  listener: Listener | null;
  voice: boolean;
  /** The face of the orb. It follows the sound, so it is told at once and not through the state. */
  face: Pick<SpeechHandlers, "onWord"> & Pick<ListenHandlers, "onSound" | "onOpen"> & { onQuiet: () => void };
}

export const FAILED: Answer = {
  id: "failed",
  text: "Something went wrong on my side. Please ask me again.",
  known: false,
  followUps: [],
};

/**
 * Runs the parts that make sound, listen and look things up. They only follow the state: a new
 * turn first silences whatever the old one started, then the phase says what to start.
 */
export function createSession({ ask, greeting, speaker, listener, voice, face }: Parts) {
  let session = newSession(voice && speaker !== null);
  let question: AbortController | null = null;
  const watchers = new Set<() => void>();

  function send(event: SessionEvent) {
    const before = session;
    session = reduce(before, event);
    if (session === before) return;

    const newTurn = session.turn !== before.turn;
    if (newTurn) {
      speaker?.stop();
      question?.abort();
      question = null;
      listener?.stop();
    }
    if (newTurn || session.phase !== before.phase) {
      face.onQuiet();
      start(session);
    }
    watchers.forEach((notify) => notify());
  }

  function start({ phase, turn, entries }: Session) {
    const last = entries.at(-1);
    if (phase === "thinking" && last?.from === "visitor") {
      const { signal } = (question = new AbortController());
      ask(last.text, historyOf(entries), signal).then(
        (answer) => send({ type: "answer", turn, answer }),
        () => send({ type: "answer", turn, answer: FAILED }),
      );
    }
    if (phase === "speaking" && last?.from === "orb") {
      speaker?.speak(last.answer.text, last.said, {
        onSaid: (upTo) => send({ type: "said", turn, upTo }),
        onWord: face.onWord,
        onDone: (failed) => send({ type: "spoken", turn, failed }),
      });
    }
    if (phase === "listening") {
      listener?.listen({
        onOpen: face.onOpen,
        onSound: face.onSound,
        onHeard: (text) => send({ type: "heard", turn, text }),
        onDone: (text) => send({ type: "ask", question: text, turn }),
        onProblem: (problem) => send({ type: "unheard", turn, problem }),
      });
    }
  }

  return {
    get: () => session,
    subscribe(notify: () => void) {
      watchers.add(notify);
      return () => void watchers.delete(notify);
    },
    open: () => send({ type: "open", greeting }),
    close: () => send({ type: "close" }),
    ask: (text: string) => send({ type: "ask", question: text }),
    listen: () => {
      if (listener) send({ type: "listen" });
    },
    stop: () => send({ type: "stop" }),
    repeat: () => {
      if (speaker) send({ type: "repeat" });
    },
    setVoice: (on: boolean) => {
      if (speaker) send({ type: "voice", on });
    },
  };
}

function isLate(session: Session, turn: number | undefined) {
  return turn !== undefined && turn !== session.turn;
}

/** Leaves the current turn. What was said stays, and everything still on its way becomes late. */
function halt(session: Session): Session {
  return { ...session, turn: session.turn + 1, heard: "" };
}

function withReply(session: Session, answer: Answer): Session {
  const reply: Reply = { id: session.entries.length, from: "orb", answer, said: 0, silent: session.voice ? false : "off" };
  const handsFree = session.handsFree && session.voice && !answer.ends;
  return { ...session, phase: session.voice ? "speaking" : "idle", handsFree, entries: [...session.entries, reply] };
}

function readLastReply(session: Session, said: number): Session {
  return { ...editLastReply(halt(session), (reply) => ({ ...reply, said, silent: false })), phase: "speaking", voice: true };
}

function editLastReply(session: Session, edit: (reply: Reply) => Reply): Session {
  const last = session.entries.at(-1);
  if (last?.from !== "orb") return session;
  const edited = edit(last);
  return edited === last ? session : { ...session, entries: [...session.entries.slice(0, -1), edited] };
}
