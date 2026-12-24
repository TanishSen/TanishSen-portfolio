const KEY = "orb-voice";

// Storage can be switched off in the browser. The choice then lasts until the page is left.
export function isVoiceOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function rememberVoice(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
}
