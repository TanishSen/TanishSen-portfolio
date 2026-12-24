import { NOTES } from "./index";
import { isTopic, TOPICS, type Note, type Topic } from "./note";
import { COMMON_WORDS, distance, fixNames, isFaint, keywords } from "./words";

/** Things people ask that no note answers. They weigh so much that nothing else in the question can carry it. */
const GAPS = `cost price users downloads revenue customers money profit investor invest funding android ios iphone tablet
  rating review subscription refund competitor better deadline buy sell employees ceo founder tutorial jukebox duration`;
const NOT_COVERED = new Set(keywords(GAPS));

/** Real words that sit close to a word in the notes. */
const NOT_TYPOS = new Set("contract protect table tables correctly".split(" "));

/** A name already limits the search to its own notes, so the rest of the question has to decide between them. */
const NAME = 0.5;
/** What a word is worth when only the answer has it, not the phrasing. */
const IN_ANSWER = 0.7;
const FAINT = 0.2;
const UNKNOWN_WORD = 1;

const MIN_SCORE = 0.6;
/** One word on its own can mean anything, so it has to be a phrasing by itself. */
const MIN_SCORE_ONE_WORD = 0.8;
/** How far the best note has to be ahead of a note on another subject. */
const MIN_LEAD = 0.02;

interface Phrase {
  note: Note;
  words: Set<string>;
  /** Words of the answer itself. A question that uses them is on the right track. */
  answer: Set<string>;
}

interface Index {
  phrases: Phrase[];
  weight: Map<string, number>;
  /** Every correctly spelt word the orb has seen. */
  spellings: Set<string>;
}

let index: Index | undefined;

/** Built on the first question, so a page view that never opens the orb pays nothing. */
function getIndex(): Index {
  if (index) return index;
  const phrases = NOTES.flatMap((note) => {
    const answer = new Set(keywords(note.text));
    return [note.question, ...note.asks].map((ask) => ({ note, answer, words: new Set(keywords(ask)) }));
  });

  const notesWith = new Map<string, Set<string>>();
  for (const { note, words, answer } of phrases) {
    for (const w of [...words, ...answer]) notesWith.set(w, (notesWith.get(w) ?? new Set()).add(note.id));
  }
  // A word found in few notes says more than one found in many: 1 for a single note, about 0.55 for half of them.
  const rarest = Math.log(1 + NOTES.length);
  const weight = new Map([...notesWith].map(([w, ids]) => [w, 0.4 + (0.6 * Math.log(1 + NOTES.length / ids.size)) / rarest]));

  const written = NOTES.flatMap((n) => [n.question, n.text, ...n.asks].flatMap((t) => fixNames(t).split(" ")));
  index = { phrases, weight, spellings: new Set([...TOPICS, "tanish", ...COMMON_WORDS, ...GAPS.split(/\s+/), ...written]) };
  return index;
}

const letters = (word: string) => [...word].sort().join("");

/** One question is read a few times, so each word is only looked up once. */
const read = new Map<string, string>();

/** Reads a misspelt word as the closest known one. Short words are left alone, unless two letters are swapped. */
export function correct(word: string): string {
  const known = read.get(word) ?? closest(word);
  if (read.size > 2000) read.clear();
  read.set(word, known);
  return known;
}

function closest(word: string): string {
  const { spellings } = getIndex();
  if (word.length < 4 || spellings.has(word) || NOT_TYPOS.has(word)) return word;
  let best = word;
  let bestDistance = word.length >= 9 ? 3 : 2;
  for (const known of spellings) {
    if (known[0] !== word[0]) continue;
    const longEnough = (word.length >= 5 && known.length >= 6) || isTopic(known) || known === "tanish";
    if (!longEnough && !(known.length === word.length && letters(known) === letters(word))) continue;
    const d = distance(word, known, bestDistance - 1);
    if (d < bestDistance) [best, bestDistance] = [known, d];
  }
  return best;
}

function heft(word: string) {
  if (NOT_COVERED.has(word)) return 3;
  if (isTopic(word)) return NAME;
  if (isFaint(word)) return FAINT;
  return getIndex().weight.get(word) ?? UNKNOWN_WORD;
}

export interface Match {
  note: Note;
  /** 0 to 1: how much of the question and the known phrasing overlap, rare words counting more. */
  score: number;
}

/**
 * Best notes for a question, best first. `topic` is what the conversation was already about: it limits the
 * search to that project but barely adds to the score, so an unrelated question still scores low.
 */
export function rank(question: string, topic?: Topic): Match[] {
  const asked = new Set(keywords(question, correct));
  if (topic) asked.add(topic);
  if (!asked.size) return [];
  const named = [...asked].filter(isTopic);
  let total = 0;
  for (const w of asked) total += heft(w);

  const best = new Map<string, Match>();
  for (const { note, words, answer } of getIndex().phrases) {
    // The question and the phrasing have to name the same projects, or neither names one.
    if (!named.every((n) => words.has(n)) || [...words].some((w) => isTopic(w) && !asked.has(w))) continue;
    const onTopic = !note.about || named.includes(note.about);
    let shared = 0;
    let size = 0;
    for (const w of words) {
      if (asked.has(w)) shared += 2 * heft(w);
      size += heft(w);
    }
    if (onTopic) for (const w of asked) if (!words.has(w) && answer.has(w)) shared += IN_ANSWER * heft(w);
    const score = Math.min(1, shared / (total + size));
    if (score > (best.get(note.id)?.score ?? 0)) best.set(note.id, { note, score });
  }
  return [...best.values()].sort((a, b) => b.score - a.score);
}

/** The project or employer a text names, if it names exactly one. */
export function topicOf(text: string): Topic | undefined {
  const named = keywords(text, correct).filter(isTopic);
  return named.length === 1 ? named[0] : undefined;
}

/** The one note that answers a question, or nothing when the match is weak or two notes fit equally well. */
export function findAnswer(question: string, topic?: Topic): Note | undefined {
  const [first, second] = rank(question, topic);
  const oneWord = keywords(question, correct).filter((w) => !isFaint(w)).length === 1;
  if (!first || first.score < (oneWord && !topic ? MIN_SCORE_ONE_WORD : MIN_SCORE)) return undefined;
  // Notes on one project are listed from general to detailed, so a tie between them goes to the general one.
  const rivals = second && (!first.note.about || first.note.about !== second.note.about);
  if (rivals && first.score < 1 && first.score - second.score < MIN_LEAD) return undefined;
  return first.note;
}

/** Loose search for the agent: the closest notes, even weak ones. It decides whether they answer the question. */
export function searchNotes(query: string, limit = 5): Note[] {
  return rank(query)
    .filter((m) => m.score > 0.15)
    .slice(0, limit)
    .map((m) => m.note);
}
