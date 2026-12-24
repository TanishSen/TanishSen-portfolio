import type { Show } from "./show";

/** One reply from the orb. `text` is both the caption and what is said out loud. */
export interface Answer {
  id: string;
  text: string;
  /** False when the notes hold no answer, so nothing is made up. */
  known: boolean;
  /** Page the answer comes from. */
  source?: { label: string; href: string };
  /** Up to three questions that lead on from here. */
  followUps: string[];
  /** The page opens this while the orb talks. */
  show?: Show;
  /** The visitor is done, so the orb does not go on listening. */
  ends?: boolean;
  /** Lets the voice route read this text out, for a reply that is not one of the written lines. */
  pass?: string;
}

export interface Turn {
  question: string;
  answer: string;
}
