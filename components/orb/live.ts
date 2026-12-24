import { GREETING, SUGGESTIONS } from "@/lib/orb/answer";
import { ask } from "@/lib/orb/ask";
import { browserRecognition, createListener } from "@/lib/orb/listen";
import { createSession } from "@/lib/orb/session";
import { browserSpeech, createSpeaker } from "@/lib/orb/speech";
import { sound } from "./sound";
import { isVoiceOn, rememberVoice } from "./voice-choice";

const speech = browserSpeech();
const RecognitionType = browserRecognition();

const THINKING_MS = 700;

export const canSpeak = speech !== null;
export const canListen = RecognitionType !== null;

/** One conversation for the whole visit. It lives outside React, so changing page does not end it. */
export const session = createSession({
  // My own notes answer at once. The short wait shows that the question arrived and is being looked up.
  ask: async (...question) => {
    const [answer] = await Promise.all([ask(...question), new Promise((done) => setTimeout(done, THINKING_MS))]);
    return answer;
  },
  greeting: { id: "greeting", text: GREETING, known: true, followUps: SUGGESTIONS },
  speaker: speech && createSpeaker(speech),
  listener: RecognitionType && createListener(RecognitionType),
  voice: isVoiceOn(),
  face: sound,
});

export function setVoice(on: boolean) {
  rememberVoice(on);
  session.setVoice(on);
}

/** Reads the last answer out loud, also when the voice was off. */
export function hearAgain() {
  rememberVoice(true);
  session.repeat();
}
