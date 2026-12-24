/** Turns speech into text where the browser can. It runs only after a press on the microphone. */

export type MicProblem = "blocked" | "missing" | "silent" | "failed";

export interface ListenHandlers {
  /** The microphone is on. */
  onOpen: () => void;
  /** Something was said, from 0 for a sound to 1 for several words at once. */
  onSound: (strength: number) => void;
  onHeard: (text: string) => void;
  onDone: (text: string) => void;
  onProblem: (problem: MicProblem) => void;
}

export interface Listener {
  listen: (handlers: ListenHandlers) => void;
  /** Closes the microphone, and no handler is called afterwards. */
  stop: () => void;
}

// TypeScript has no types for the recognizer itself yet.
export interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onaudiostart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}

type RecognitionClass = new () => Recognition;

const PROBLEMS: Record<string, MicProblem> = {
  "not-allowed": "blocked",
  "service-not-allowed": "blocked",
  "audio-capture": "missing",
  "no-speech": "silent",
};

// Safari can keep the microphone open long after the last word.
const PAUSE_MS = 1800;

export function browserRecognition(): RecognitionClass | null {
  const scope = window as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

const ENGLISH = new Set("AU CA GB IE IN KE NG NZ PH SG US ZA".split(" "));

/** The visitor's own English where the recognizer knows it, because it hears an accent better that way. */
export function englishOf(language: string) {
  const [spoken, region = ""] = language.split(/[-_]/);
  return spoken.toLowerCase() === "en" && ENGLISH.has(region.toUpperCase()) ? `en-${region.toUpperCase()}` : "en-US";
}

export function joinResults(parts: string[]) {
  return parts.reduce((text, part) => {
    const next = part.trim();
    // Chrome on Android sends the whole sentence again in each result.
    if (next.toLowerCase().startsWith(text.toLowerCase())) return next;
    return `${text} ${next}`.trim();
  }, "");
}

export function createListener(RecognitionType: RecognitionClass, language = "en-US"): Listener {
  let current: Recognition | null = null;
  let pause: ReturnType<typeof setTimeout> | undefined;

  function stop() {
    clearTimeout(pause);
    const recognition = current;
    current = null;
    recognition?.abort();
  }

  function listen({ onOpen, onSound, onHeard, onDone, onProblem }: ListenHandlers) {
    stop();
    const recognition = new RecognitionType();
    current = recognition;
    let text = "";
    let problem: MicProblem | null = null;

    const finish = () => {
      if (current !== recognition) return;
      stop();
      if (text) onDone(text);
      else onProblem(problem ?? "silent");
    };

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onaudiostart = () => {
      if (current === recognition) onOpen();
    };
    recognition.onspeechstart = () => {
      if (current === recognition) onSound(0.4);
    };
    recognition.onresult = ({ results }) => {
      if (current !== recognition) return;
      const before = text.length;
      text = joinResults(Array.from(results, (result) => result[0].transcript));
      onHeard(text);
      onSound(Math.min(1, 0.5 + Math.max(0, text.length - before) * 0.04));
      clearTimeout(pause);
      pause = setTimeout(finish, PAUSE_MS);
    };
    recognition.onerror = ({ error }) => {
      problem = PROBLEMS[error] ?? "failed";
    };
    recognition.onend = finish;

    try {
      recognition.start();
    } catch {
      problem = "failed";
      finish();
    }
  }

  return { listen, stop };
}
