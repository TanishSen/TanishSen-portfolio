import { isVoiceOn } from "./voice-choice";

let audio: HTMLAudioElement | undefined;
let unlocked = false;

/** The one audio element for the whole visit. */
export const player = () => (audio ??= new Audio());

/** A tenth of a second of silence: 8 kHz, 8 bit, mono. */
const SILENCE = `data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACA${"gICA".repeat(266)}gA==`;

/**
 * iOS plays sound later only when the same element, or the same kind of voice, was used inside a press before.
 * The answer still has to load by then, so silence uses the press. Call this inside one.
 */
export function unlockVoice() {
  if (unlocked || !isVoiceOn()) return;
  unlocked = true;
  const element = player();
  element.src = SILENCE;
  // Refused, or replaced by the first answer. Neither needs anything.
  element.play().catch(() => {});
  if (!("speechSynthesis" in window)) return;
  const silence = new SpeechSynthesisUtterance(" ");
  silence.volume = 0;
  window.speechSynthesis.speak(silence);
}
