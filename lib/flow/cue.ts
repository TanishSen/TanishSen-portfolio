/** Lets the orb play a flow, also on a page that is still opening. */
export interface Cue {
  flow: string;
  /** The page it has to be played on. The same flow can be on the home page too. */
  path: string;
}

let waiting: Cue | null = null;
const players = new Set<() => void>();

export function cueFlow(cue: Cue) {
  waiting = cue;
  players.forEach((check) => check());
}

/** Plays `flow` when it is cued: now, or later while the player is on the page. */
export function onCue(flow: string, play: () => void) {
  const check = () => {
    if (waiting?.flow !== flow || waiting.path !== window.location.pathname) return;
    waiting = null;
    play();
  };
  players.add(check);
  check();
  return () => void players.delete(check);
}
