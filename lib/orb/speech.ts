/** Speaks answers with the voice that is built into the browser. */

import { wordTime } from "./mouth";

export interface SpeechHandlers {
  /** `upTo` counts characters from the start of the text. */
  onSaid: (upTo: number) => void;
  /** The voice starts this word now. `pace` 1 is the normal time, 2 takes twice as long. */
  onWord: (word: string, pace: number) => void;
  /** Called once: at the end, or as soon as it is clear that no voice will come. */
  onDone: (failed: boolean) => void;
}

export interface Speaker {
  speak: (text: string, from: number, handlers: SpeechHandlers) => void;
  /** Silent at once, and no handler is called afterwards. */
  stop: () => void;
}

export interface Piece {
  text: string;
  start: number;
  end: number;
}

// Chrome cuts off a long utterance after about 15 seconds. This many characters take about 12.
const LONGEST_PIECE = 180;
// Chrome can drop an utterance that is queued right after cancel().
const AFTER_CANCEL_MS = 80;
const NO_START_MS = 4000;
const NO_START_ONLINE_MS = 2500;
// A voice that is used for the first time needs more than half a second for its first word.
const NO_WORDS_MS = 900;
// How soon after its start a voice that does not report words begins to talk.
const FIRST_WORD_MS = 100;
// Nobody says a sentence this fast. The browser skipped it.
const TOO_FAST_MS = 60;

/** Sentences, and parts of sentences where one is too long to say in one go. */
export function splitForSpeech(text: string): Piece[] {
  const pieces: Piece[] = [];
  for (const match of text.matchAll(/\S[\s\S]*?(?:[.!?]+["')]*(?=\s|$)|$)/g)) {
    let start = match.index;
    const end = start + match[0].length;
    while (end - start > LONGEST_PIECE) {
      const room = text.slice(start, start + LONGEST_PIECE);
      const comma = Math.max(room.lastIndexOf(", "), room.lastIndexOf("; "), room.lastIndexOf(": "));
      const space = room.lastIndexOf(" ");
      const length = comma > LONGEST_PIECE / 3 ? comma + 2 : space > 0 ? space + 1 : LONGEST_PIECE;
      pieces.push({ text: text.slice(start, start + length).trimEnd(), start, end: start + length });
      start += length;
    }
    if (end > start) pieces.push({ text: text.slice(start, end), start, end });
  }
  return pieces;
}

// Joke voices and very old ones that Apple still ships.
const POOR = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const BEST = /\b(natural|premium|enhanced|neural|siri)\b/i;
const GOOD = /^(samantha|daniel|karen|moira|tessa|serena|ava|allison|susan|tom)\b/i;
const FLAT = /^microsoft (david|zira|mark|hazel|george|susan)\b/i;

/** The most natural English voice on this device, close to the visitor's own English if there is a choice. */
export function pickVoice<V extends Pick<SpeechSynthesisVoice, "name" | "lang">>(voices: readonly V[], language: string): V | null {
  const wanted = language.replace("_", "-").toLowerCase();
  let best: V | null = null;
  let bestScore = -Infinity;
  for (const voice of voices) {
    const lang = voice.lang.replace("_", "-").toLowerCase();
    if (!/^en\b/.test(lang)) continue;
    let score = 0;
    if (POOR.test(voice.name)) score -= 100;
    if (BEST.test(voice.name)) score += 60;
    if (GOOD.test(voice.name)) score += 40;
    if (/^google\b/i.test(voice.name)) score += 30;
    if (FLAT.test(voice.name)) score -= 10;
    if (lang === wanted) score += 8;
    else if (lang === "en-us" || lang === "en-gb") score += 4;
    if (score > bestScore) [best, bestScore] = [voice, score];
  }
  return best;
}

export interface SpeechParts {
  synth: Pick<SpeechSynthesis, "speak" | "cancel" | "resume" | "getVoices" | "speaking" | "pending">;
  Utterance: new (text: string) => SpeechSynthesisUtterance;
  language: string;
}

export function browserSpeech(): SpeechParts | null {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return null;
  // The list is often empty at first. Asking for it makes the browser load it.
  window.speechSynthesis.getVoices();
  return { synth: window.speechSynthesis, Utterance: window.SpeechSynthesisUtterance, language: navigator.language };
}

export function createSpeaker({ synth, Utterance, language }: SpeechParts): Speaker {
  let cancelledAt = -Infinity;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  // Chrome forgets the end event of an utterance that nothing points to.
  // Events of an utterance that is no longer in here come too late and are ignored.
  const alive = new Set<SpeechSynthesisUtterance>();
  let deviceOnly = false;
  /** What the current voice does: its pace next to the normal one, and whether it says when a word starts. */
  let known: { voice: string | undefined; pace: number; reportsWords: boolean | null } = { voice: undefined, pace: 1, reportsWords: null };

  function learnPace(real: number, normal: number) {
    if (normal > 0) known.pace = Math.min(1.8, Math.max(0.55, known.pace + (real / normal - known.pace) * 0.2));
  }

  function meet(voice: SpeechSynthesisVoice | null) {
    if (known.voice !== voice?.name) known = { voice: voice?.name, pace: 1, reportsWords: null };
  }

  function chooseVoice() {
    return pickVoice(
      synth.getVoices().filter((voice) => voice.localService || !deviceOnly),
      language,
    );
  }

  function later(ms: number, act: () => void) {
    const timer = setTimeout(() => {
      timers.delete(timer);
      act();
    }, ms);
    timers.add(timer);
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers.clear();
  }

  function forget() {
    clearTimers();
    alive.clear();
  }

  function cancel() {
    forget();
    synth.cancel();
    cancelledAt = Date.now();
  }

  function stop() {
    if (synth.speaking || synth.pending) cancel();
    else forget();
  }

  function speak(text: string, from: number, { onSaid, onWord, onDone }: SpeechHandlers) {
    stop();
    const pieces = splitForSpeech(text).filter((piece) => piece.end > from);
    // One voice for the whole answer, even if a better one loads halfway.
    let voice = chooseVoice();
    meet(voice);

    const finish = (failed: boolean) => {
      stop();
      onDone(failed);
    };

    const noSound = (index: number) => {
      if (!voice || voice.localService) return finish(true);
      // This voice comes from a server and needs a good connection. The ones on the device do not.
      deviceOnly = true;
      voice = chooseVoice();
      meet(voice);
      cancel();
      later(AFTER_CANCEL_MS, () => say(index));
    };

    const say = (index: number) => {
      const piece = pieces[index];
      if (!piece) return finish(false);

      const askedAt = Date.now();
      let startedAt = 0;
      let last: { word: string; at: number; start: number; end: number } | null = null;
      const words = [...piece.text.matchAll(/\S+/g)];
      const utterance = new Utterance(piece.text);
      utterance.lang = voice?.lang.replace("_", "-") ?? "en-US";
      if (voice) utterance.voice = voice;

      const word = (text: string, end: number) => {
        onSaid(piece.start + end);
        onWord(text, known.pace);
      };

      /** Works out when each word comes, for a voice that does not tell. */
      const guess = (first: number, startsAt: number) => {
        let index = first;
        let at = startsAt;
        const now = Date.now() - startedAt;
        // Words that are over by now only count as said.
        for (; index < words.length && at < now; index++) {
          onSaid(piece.start + words[index].index + words[index][0].length);
          at += wordTime(words[index][0]) * known.pace;
        }
        const match = words[index];
        if (!match) return;
        later(at - now, () => {
          if (last) return;
          word(match[0], match.index + match[0].length);
          guess(index + 1, at + wordTime(match[0]) * known.pace);
        });
      };

      utterance.onstart = () => {
        if (!alive.has(utterance) || startedAt) return;
        startedAt = Date.now();
        clearTimers();
        // Some voices never report an end. Move on when it is long overdue.
        later(4000 + piece.text.length * 130, () => {
          cancel();
          later(AFTER_CANCEL_MS, () => next(index));
        });
        if (known.reportsWords === false) guess(0, FIRST_WORD_MS);
        else if (known.reportsWords === null) {
          later(NO_WORDS_MS, () => {
            if (last) return;
            known.reportsWords = false;
            guess(0, FIRST_WORD_MS);
          });
        }
      };
      utterance.onboundary = (event) => {
        if (!alive.has(utterance) || event.name === "sentence") return;
        known.reportsWords = true;
        const now = Date.now();
        let from = event.charIndex;
        if (last && from <= last.start) {
          // Around a number, Chrome reports the word before it again. The voice is at the next one.
          from = last.end;
        }
        const match = /\S+/.exec(piece.text.slice(from));
        if (!match) return;
        const start = from + match.index;
        // The second half of a word like "try-on" says nothing about how long the whole word takes.
        if (last && start >= last.end) learnPace(now - last.at, wordTime(last.word));
        last = { word: match[0], at: now, start, end: start + match[0].length };
        word(last.word, last.end);
      };
      utterance.onend = () => {
        if (!alive.has(utterance)) return;
        if (!startedAt && !last && Date.now() - askedAt < TOO_FAST_MS) noSound(index);
        else {
          if (known.reportsWords === false) learnPace(Date.now() - startedAt - FIRST_WORD_MS, words.reduce((sum, [text]) => sum + wordTime(text), 0));
          next(index);
        }
      };
      utterance.onerror = () => {
        if (alive.has(utterance)) noSound(index);
      };

      alive.add(utterance);
      later(voice && !voice.localService ? NO_START_ONLINE_MS : NO_START_MS, () => noSound(index));
      synth.speak(utterance);
    };

    const next = (index: number) => {
      forget();
      onSaid(pieces[index].end);
      say(index + 1);
    };

    // A paused queue stays paused, even for new utterances.
    synth.resume();
    // iOS only allows the first utterance inside the press itself, so do not wait without a reason.
    const wait = cancelledAt + AFTER_CANCEL_MS - Date.now();
    if (wait > 0) later(wait, () => say(0));
    else say(0);
  }

  return { speak, stop };
}
