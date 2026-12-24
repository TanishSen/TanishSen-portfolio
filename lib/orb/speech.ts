/** Speaks answers with the voice that is built into the browser. */

export interface SpeechHandlers {
  /** `upTo` counts characters from the start of the text. */
  onSaid: (upTo: number) => void;
  onBeat: (strength: number) => void;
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
const NO_WORDS_MS = 350;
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

  function speak(text: string, from: number, { onSaid, onBeat, onDone }: SpeechHandlers) {
    stop();
    const pieces = splitForSpeech(text).filter((piece) => piece.end > from);
    // One voice for the whole answer, even if a better one loads halfway.
    let voice = chooseVoice();

    const finish = (failed: boolean) => {
      stop();
      onDone(failed);
    };

    const noSound = (index: number) => {
      if (!voice || voice.localService) return finish(true);
      // This voice comes from a server and needs a good connection. The ones on the device do not.
      deviceOnly = true;
      voice = chooseVoice();
      cancel();
      later(AFTER_CANCEL_MS, () => say(index));
    };

    const say = (index: number) => {
      const piece = pieces[index];
      if (!piece) return finish(false);

      const askedAt = Date.now();
      let started = false;
      let words = false;
      const utterance = new Utterance(piece.text);
      utterance.lang = voice?.lang.replace("_", "-") ?? "en-US";
      if (voice) utterance.voice = voice;

      const hum = () => {
        onBeat(0.45 + Math.random() * 0.4);
        later(170 + Math.random() * 150, hum);
      };

      utterance.onstart = () => {
        if (!alive.has(utterance) || started) return;
        started = true;
        clearTimers();
        // Some voices never report an end. Move on when it is long overdue.
        later(4000 + piece.text.length * 130, () => {
          cancel();
          later(AFTER_CANCEL_MS, () => next(index));
        });
        // Others do not report words. Then the caption follows the sentence instead.
        later(NO_WORDS_MS, () => {
          if (words) return;
          onSaid(piece.end);
          hum();
        });
      };
      utterance.onboundary = (event) => {
        if (!alive.has(utterance) || event.name === "sentence") return;
        words = true;
        const word = /^\S*/.exec(piece.text.slice(event.charIndex))?.[0] ?? "";
        onSaid(piece.start + event.charIndex + word.length);
        onBeat(Math.min(1, 0.5 + word.length * 0.06));
      };
      utterance.onend = () => {
        if (!alive.has(utterance)) return;
        if (!started && !words && Date.now() - askedAt < TOO_FAST_MS) noSound(index);
        else next(index);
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
