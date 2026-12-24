import { makeRoom } from "@/components/record/music";
import { GREETING, SUGGESTIONS } from "@/lib/orb/answer";
import { ask } from "@/lib/orb/ask";
import { createLineSpeaker } from "@/lib/orb/line-speaker";
import { browserRecognition, createListener, englishOf } from "@/lib/orb/listen";
import { createSession } from "@/lib/orb/session";
import { browserSpeech, createSpeaker } from "@/lib/orb/speech";
import { lineUrl, loadLine } from "./load-line";
import { player, unlockVoice } from "./player";
import { sound } from "./sound";
import { isVoiceOn, rememberVoice } from "./voice-choice";

const speech = browserSpeech();
const RecognitionType = browserRecognition();

const THINKING_MS = 700;
/** The orb thinks a little longer while the voice for its answer is on the way. */
const VOICE_MS = 3000;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export const canSpeak = speech !== null;
export const canListen = RecognitionType !== null;

const speaker =
  speech &&
  createLineSpeaker({
    audio: player(),
    load: loadLine,
    toUrl: lineUrl,
    onFrame: requestAnimationFrame,
    browser: createSpeaker(speech),
  });

// The panel loads when a visitor reaches for the orb. The greeting is then ready when they press it.
if (isVoiceOn()) void speaker?.prepare(GREETING);

/** One conversation for the whole visit. It lives outside React, so changing page does not end it. */
export const session = createSession({
  // My own notes answer at once. The short wait shows that the question arrived and is being looked up.
  ask: async (...question) => {
    const thinking = wait(THINKING_MS);
    const answer = await ask(...question, window.location.pathname);
    if (speaker && isVoiceOn()) await Promise.race([speaker.prepare(answer.text, answer.pass), wait(VOICE_MS)]);
    await thinking;
    return answer;
  },
  greeting: { id: "greeting", text: GREETING, known: true, followUps: SUGGESTIONS },
  speaker,
  listener: RecognitionType && createListener(RecognitionType, englishOf(navigator.language)),
  voice: isVoiceOn(),
  face: sound,
});

// The music of the record steps back while the orb talks, and is silent while it listens.
session.subscribe(() => {
  const { phase } = session.get();
  makeRoom(phase === "listening" ? "listening" : phase === "speaking" || phase === "thinking" ? "talking" : "none");
});

export function setVoice(on: boolean) {
  rememberVoice(on);
  unlockVoice();
  session.setVoice(on);
}

/** Reads the last answer out loud, also when the voice was off. */
export function hearAgain() {
  rememberVoice(true);
  unlockVoice();
  session.repeat();
}
