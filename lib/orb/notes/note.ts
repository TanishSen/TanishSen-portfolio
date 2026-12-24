/** Projects and employers with their own notes. Written as one word, the way words.ts spells them. */
export const TOPICS = [
  "deepresearch",
  "backpac",
  "groundwork",
  "carsgoo",
  "pathfinding",
  "learnscope",
  "logomaker",
  "orrery",
  "dotbot",
  "safenest",
  "cardiogram",
  "technothon",
  "insight",
  "rezolve",
  "scenecoding",
  "celebal",
  "carboncrunch",
] as const;

export type Topic = (typeof TOPICS)[number];

export const isTopic = (word: string): word is Topic => (TOPICS as readonly string[]).includes(word);

/** The parts of a project's page, by their id there. A story uses the same ids for the chapters that have one. "studio" opens its graph in the editor. */
export const PARTS = ["top", "flow", "problem", "how", "hard", "facts", "studio", "posts", "visit"] as const;

export type Part = (typeof PARTS)[number];

/** One thing the orb can say about Tanish. */
export interface Note {
  id: string;
  /** How a visitor would ask for it. Also shown as a follow-up chip. */
  question: string;
  /** Other ways to ask. Matching is by words, so short forms are enough. */
  asks: string[];
  about?: Topic;
  /** The part of the project's page that shows it. Without one it is the top. */
  part?: Part;
  /** Read out loud, so: one to three short sentences, no symbols, no links, sixty words at most. */
  text: string;
  source: { label: string; href: string };
  /** Ids of the two notes that lead on from here. */
  next: [string, string];
}
