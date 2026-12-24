import type { Line } from "./line";
import { pauseAfter, wordTime } from "./mouth";
import type { SpeechHandlers, Speaker } from "./speech";

/** How long an answer may stay silent before the browser's own voice takes over. A line nobody has heard yet needs a few seconds. */
const LONGEST_WAIT_MS = 8000;
const SLOWEST = 2.5;
const FASTEST = 0.4;

export interface LineSpeaker extends Speaker {
  /** Fetches the voice for a text ahead of time. Resolves when it is here, or when it will not come. */
  prepare: (text: string, pass?: string) => Promise<void>;
}

export interface LineParts {
  audio: Pick<HTMLAudioElement, "src" | "currentTime" | "duration" | "play" | "pause" | "onended" | "onerror">;
  /** Null when the site has no recorded voice. Rejects when this one line did not arrive. */
  load: (text: string, pass?: string) => Promise<Line | null>;
  toUrl: (line: Line) => string;
  /** Runs a function on the next frame. */
  onFrame: (act: () => void) => void;
  /** The voice of the browser, for a site or a line without a recording. */
  browser: Speaker | null;
}

interface Clip {
  url: string;
  times: Line["times"];
}

/** Speaks with recorded lines, and reports each word at the moment it can be heard. */
export function createLineSpeaker({ audio, load, toUrl, onFrame, browser }: LineParts): LineSpeaker {
  const clips = new Map<string, Promise<Clip | null>>();
  let off = false;
  /** Goes up whenever something starts or stops. Whatever carries an older number is late. */
  let turn = 0;
  let waiting: ReturnType<typeof setTimeout> | undefined;
  let browserSpeaks = false;

  function clipOf(text: string, pass?: string) {
    let clip = clips.get(text);
    if (!clip) {
      clip = load(text, pass).then((line) => {
        if (!line) off = true;
        return line && { url: toUrl(line), times: line.times };
      });
      clips.set(text, clip);
      clip.catch(() => clips.delete(text));
    }
    return clip;
  }

  function stop() {
    turn++;
    clearTimeout(waiting);
    audio.onended = audio.onerror = null;
    audio.pause();
    // Only when it is talking: cancelling the browser's voice for nothing also cancels its unlocking on iOS.
    if (browserSpeaks) browser?.stop();
    browserSpeaks = false;
  }

  function speak(text: string, from: number, handlers: SpeechHandlers) {
    stop();
    const mine = turn;

    const askBrowser = () => {
      if (mine !== turn) return;
      stop();
      if (!browser) return handlers.onDone(true);
      browserSpeaks = true;
      browser.speak(text, from, handlers);
    };
    if (off) return askBrowser();

    const play = ({ url, times }: Clip) => {
      const words = [...text.matchAll(/\S+/g)].map((match) => ({ text: match[0], end: match.index + match[0].length }));
      let next = Math.max(
        0,
        words.findIndex((word) => word.end > from),
      );
      const startAt = next > 0 && times.length > 0 ? times[next][0] / 1000 : 0;
      if (startAt === 0) next = 0;

      const follow = () => {
        if (mine !== turn) return;
        const now = audio.currentTime * 1000;
        let current = -1;
        while (next < words.length && times[next][0] <= now) current = next++;
        if (current >= 0) {
          const [start, end] = times[current];
          const { text: word, end: upTo } = words[current];
          handlers.onSaid(upTo);
          handlers.onWord(word, Math.min(SLOWEST, Math.max(FASTEST, (end - start) / Math.max(1, wordTime(word) - pauseAfter(word)))));
        }
        onFrame(follow);
      };

      audio.onended = () => {
        if (mine !== turn) return;
        stop();
        handlers.onDone(false);
      };
      audio.onerror = askBrowser;
      audio.src = url;
      if (startAt > 0) audio.currentTime = startAt;
      audio.play().then(() => {
        if (mine !== turn) return;
        // Some browsers forget a position that was set before the sound was loaded.
        if (audio.currentTime < startAt) audio.currentTime = startAt;
        if (times.length !== words.length)
          times = spread(
            words.map((word) => word.text),
            audio.duration * 1000,
          );
        follow();
      }, askBrowser);
    };

    waiting = setTimeout(askBrowser, LONGEST_WAIT_MS);
    clipOf(text).then((clip) => {
      if (mine !== turn) return;
      clearTimeout(waiting);
      if (clip) play(clip);
      else askBrowser();
    }, askBrowser);
  }

  return {
    speak,
    stop,
    prepare: (text, pass) =>
      off
        ? Promise.resolve()
        : clipOf(text, pass).then(
            () => {},
            () => {},
          ),
  };
}

/** Works out when each word comes, for a voice that only gave its sound. */
function spread(words: string[], duration: number): Line["times"] {
  const lengths = words.map(wordTime);
  const scale =
    (Number.isFinite(duration) ? duration : 0) /
      Math.max(
        1,
        lengths.reduce((sum, ms) => sum + ms, 0),
      ) || 1;
  let at = 0;
  return words.map((word, i) => {
    const start = at;
    at += lengths[i] * scale;
    return [start, at - pauseAfter(word) * scale];
  });
}
