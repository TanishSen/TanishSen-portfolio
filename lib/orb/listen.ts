/** Turns speech into text where the browser can. It runs only after a press on the microphone. */

export type MicProblem = "blocked" | "missing" | "silent" | "failed";

export interface ListenHandlers {
  onHeard: (text: string) => void;
  onBeat: (strength: number) => void;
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

export function joinResults(parts: string[]) {
  return parts.reduce((text, part) => {
    const next = part.trim();
    // Chrome on Android sends the whole sentence again in each result.
    if (next.toLowerCase().startsWith(text.toLowerCase())) return next;
    return `${text} ${next}`.trim();
  }, "");
}

export function createListener(RecognitionType: RecognitionClass): Listener {
  let current: Recognition | null = null;
  let pause: ReturnType<typeof setTimeout> | undefined;

  function stop() {
    clearTimeout(pause);
    const recognition = current;
    current = null;
    recognition?.abort();
  }

  function listen({ onHeard, onBeat, onDone, onProblem }: ListenHandlers) {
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

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = ({ results }) => {
      if (current !== recognition) return;
      text = joinResults(Array.from(results, (result) => result[0].transcript));
      onHeard(text);
      onBeat(0.8);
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
