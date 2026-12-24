/** Side A. It is made by scripts/side-a.py, so nobody else holds a right to it. */
const FILE = "/music/side-a.mp3";
/** Seconds. The script prints them: the first bar is in the file twice, and the jump back lands between the two. */
const LOOP = { from: 4.4333, to: 84.4333 };
const LOUD = 0.9;
/** How much of it is left further down the page, and while the orb talks. */
const FAR = 0.45;
const BEHIND_A_VOICE = 0.12;

type Voice = "none" | "talking" | "listening";

interface Deck {
  context: AudioContext;
  /** Follows the record: 0 when it stands, 1 when it plays. */
  needle: GainNode;
  /** Follows the visitor: how near the record is, and whether someone is talking. */
  room: GainNode;
  levels: AnalyserNode;
  source: AudioBufferSourceNode | null;
}

let file: Promise<ArrayBuffer> | undefined;
let deck: Deck | undefined;
let near = true;
let voice: Voice = "none";

/** Fetches the music before the press, when a visitor reaches for the record. */
export function fetchMusic() {
  file ??= fetch(FILE)
    .then((answer) => {
      if (!answer.ok) throw new Error(`The music answered ${answer.status}`);
      return answer.arrayBuffer();
    })
    .catch((error: unknown) => {
      file = undefined;
      throw error;
    });
  return file;
}

function setUp(): Deck {
  const context = new AudioContext();
  const needle = new GainNode(context, { gain: 0 });
  const room = new GainNode(context, { gain: loudness() });
  const levels = new AnalyserNode(context, { fftSize: 1024, smoothingTimeConstant: 0.72 });
  needle.connect(levels);
  needle.connect(room).connect(context.destination);
  return { context, needle, room, levels, source: null };
}

function loudness() {
  if (voice === "listening") return 0;
  return LOUD * (voice === "talking" ? BEHIND_A_VOICE : near ? 1 : FAR);
}

function follow() {
  if (!deck) return;
  // Gone quickly when someone talks, back slowly.
  deck.room.gain.setTargetAtTime(loudness(), deck.context.currentTime, voice === "none" ? 0.5 : 0.08);
}

/** Gets the music ready. Call it inside a press, or the browser keeps the sound off. */
export async function prepareMusic() {
  deck ??= setUp();
  const { context, needle } = deck;
  const awake = context.resume();
  if (!deck.source) {
    // Decoding empties the buffer it gets, so it gets a copy.
    const buffer = await context.decodeAudioData((await fetchMusic()).slice(0));
    // A second press while it loaded may have been faster.
    if (!deck?.source && deck?.context === context) {
      deck.source = new AudioBufferSourceNode(context, { buffer, loop: true, loopStart: LOOP.from, loopEnd: LOOP.to, playbackRate: 0 });
      deck.source.connect(needle);
      deck.source.start();
    }
  }
  await awake;
}

/** A hand can turn the record ninety times too fast. The music only goes an octave up. */
function pitchOf(turns: number) {
  const fast = Math.abs(turns);
  return fast <= 1 ? fast : Math.min(2, 1 + 0.15 * Math.log2(fast));
}

/** The music goes as fast as the record turns, so it slows down and stops with it. It waits for the needle to go on. */
export function setSpeed(turns: number, down: boolean) {
  if (!deck) return;
  const { context, needle, source } = deck;
  if (down) source?.playbackRate.setTargetAtTime(pitchOf(turns), context.currentTime, 0.02);
  needle.gain.setTargetAtTime(down ? Math.min(1, Math.abs(turns) * 1.4) : 0, context.currentTime, down ? 0.06 : 0.12);
}

/** Saves work while nothing is heard. The record goes on from the same place. */
export function restMusic() {
  if (deck?.context.state === "running") void deck.context.suspend();
}

/** Ends the rest. True once there can be sound again: a phone may keep it for itself, for a call for example. */
export async function wakeMusic() {
  await deck?.context.resume().catch(() => {});
  return deck?.context.state === "running";
}

/** Lifts the record off for good, when its page is left. */
export function putAway() {
  const old = deck;
  deck = undefined;
  if (!old) return;
  old.needle.gain.setTargetAtTime(0, old.context.currentTime, 0.12);
  setTimeout(() => void old.context.close(), 700);
}

export function setNear(next: boolean) {
  near = next;
  follow();
}

/** The orb says when it talks or listens, and the music makes room. */
export function makeRoom(next: Voice) {
  if (next === voice) return;
  voice = next;
  follow();
}

/** Bass, low, middle and high, one for each bar in the wordmark: from and to in hertz, then how loud it is at rest and at its loudest, in decibels. */
const BANDS = [
  [40, 160, -50, -35],
  [160, 420, -48, -34],
  [420, 1100, -56, -34],
  [1100, 4200, -84, -50],
] as const;

let bins: Float32Array<ArrayBuffer> | undefined;

/** How loud each band is right now, from 0 to 1. */
export function readLevels(): number[] {
  if (!deck) return BANDS.map(() => 0);
  const { levels, context } = deck;
  bins ??= new Float32Array(levels.frequencyBinCount);
  levels.getFloatFrequencyData(bins);
  const wide = context.sampleRate / levels.fftSize;
  return BANDS.map(([low, high, quiet, loud]) => {
    let most = -Infinity;
    for (let k = Math.floor(low / wide); k <= high / wide; k++) most = Math.max(most, bins![k]);
    return Math.max(0, Math.min(1, (most - quiet) / (loud - quiet)));
  });
}
