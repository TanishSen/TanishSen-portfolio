import type { Note } from "./notes";
import { isTopic, type Part, type Topic } from "./notes/note";
import { topicOf } from "./notes/match";
import { fixNames, isFaint, keywords } from "./notes/words";

/** A spot on this site that the orb opens while it talks. */
export interface Show {
  /** An address on this site, or "back" for the page the visitor came from. */
  href: string;
  /** The project whose flow is played once it is in view. */
  play?: string;
}

/** The parts of the site with an address of their own. */
export const SECTIONS = {
  home: "/",
  about: "/#about",
  projects: "/#projects",
  agents: "/#agents",
  experience: "/#experience",
  skills: "/#skills",
  approach: "/#approach",
  contact: "/#contact",
  stories: "/stories",
  work: "/work",
  studio: "/studio",
} as const;

export type Section = keyof typeof SECTIONS;

const PROJECT_TOPICS = {
  "deep-research": "deepresearch",
  backpac: "backpac",
  groundwork: "groundwork",
  carsgoo: "carsgoo",
  pathfinding: "pathfinding",
  learnscope: "learnscope",
  "logo-maker": "logomaker",
  orrery: "orrery",
  dot: "dotbot",
  safenest: "safenest",
} as const satisfies Record<string, Topic>;

export type ProjectSlug = keyof typeof PROJECT_TOPICS;

export const PROJECT_SLUGS = Object.keys(PROJECT_TOPICS) as ProjectSlug[];

const STORY_TOPICS = { cardiogram: "cardiogram", technothon: "technothon", insight: "insight" } as const satisfies Record<string, Topic>;

export type StorySlug = keyof typeof STORY_TOPICS;

export const STORY_SLUGS = Object.keys(STORY_TOPICS) as StorySlug[];

/** The parts a story can open at. The tests compare them with the stories. */
const STORY_PARTS: Record<StorySlug, Part[]> = {
  cardiogram: ["problem", "how", "hard", "facts", "posts", "visit"],
  technothon: ["problem", "how", "facts"],
  insight: ["problem", "how", "facts"],
};

/** Everything with a page of its own. */
export type PageSlug = ProjectSlug | StorySlug;

const PAGE_TOPICS = { ...PROJECT_TOPICS, ...STORY_TOPICS };

export const PAGE_SLUGS: PageSlug[] = [...PROJECT_SLUGS, ...STORY_SLUGS];

const isStory = (slug: PageSlug): slug is StorySlug => slug in STORY_TOPICS;

/** The address of a project or a story. */
export const pageOf = (slug: PageSlug) => (isStory(slug) ? `/stories/${slug}` : `/work/${slug}`);

/** The studio only holds the agent projects. */
export const IN_STUDIO: readonly string[] = ["deep-research", "backpac", "groundwork"];

const slugOf = (topic?: Topic) => PAGE_SLUGS.find((slug) => PAGE_TOPICS[slug] === topic);

export function showPage(slug: PageSlug, part: Part = "top"): Show {
  const page = pageOf(slug);
  // A story has no graph. How the thing works is one of its chapters.
  if (isStory(slug)) {
    const chapter = part === "flow" ? "how" : part;
    return { href: STORY_PARTS[slug].includes(chapter) ? `${page}#${chapter}` : page };
  }
  if (part === "studio" && IN_STUDIO.includes(slug)) return { href: `/studio?flow=${slug}` };
  if (part === "flow" || part === "studio") return { href: `${page}#flow`, play: slug };
  return { href: part === "top" || part === "posts" || part === "visit" ? page : `${page}#${part}` };
}

/** The project or story a visitor is looking at, from the address of the page. */
export function topicOn(page = ""): Topic | undefined {
  const slug = PAGE_SLUGS.find((one) => pageOf(one) === page);
  return slug && PAGE_TOPICS[slug];
}

/** Asking to see something, not only to hear about it. */
const SEE =
  /\b(?:show|open|display|visit|navigate|launch|play|demonstrate|scroll)\b|\b(?:go|jump|head|move|switch|take (?:me|us)|bring (?:me|us)|get (?:me|us)) (?:back |over |down |up )?(?:in|into|to|through|home)\b|\b(?:bring|pull) (?:\w+ )?up\b|\b(?:let|can|could|may) (?:me|i|we) (?:please )?(?:see|look|view|watch)\b|\b(?:want|like|love) to (?:see|look|view|watch)\b|\bin action\b|\bwalk (?:me |us )?through\b/;
/** "How does it show results?" asks about the thing. It does not ask to be shown. */
const ABOUT_IT = /^(?:how|what|why|when|which|does|do|did|is|are|where) (?!.*\b(?:show|take|let) (?:me|us)\b)/;

export const asksToSee = (question: string) => {
  const text = fixNames(question);
  return SEE.test(text) && !ABOUT_IT.test(text);
};

const BACK =
  /^(?:please |can you |could you |now )*(?:go|take me|bring me) back(?: please)?$|^(?:go to |open |show me )?(?:the )?(?:previous|last) page$/;

const PART_WORDS: [Part, RegExp][] = [
  ["studio", /\b(?:studio|editor|edit)\b/],
  ["hard", /\b(?:hard\w*|difficult|challenges?|challenging|tricky|tough\w*)\b/],
  ["problem", /\b(?:problem|why)\b/],
  ["facts", /\b(?:facts|stack|techstack|tech|tools?|technolog\w+|links?|liner notes)\b/],
  ["flow", /\b(?:flow|graph|diagram|mechanism|works?|working|running|run|play|demo|in action|live|going on|happening|happens|request)\b/],
];

const SECTION_WORDS: [Section, RegExp][] = [
  ["studio", /\b(?:studio|editor|graph builder)\b/],
  ["stories", /\b(?:storypage|story|hackathons?|photos?|pictures|timeline)\b/],
  ["agents", /\bagents?\b/],
  ["experience", /\b(?:experience|jobs?|career|companies|employers?|worked)\b/],
  ["skills", /\b(?:skills?|stack|techstack|technolog\w+)\b/],
  ["approach", /\b(?:approach|process|how (?:they|tanish|you) works?)\b/],
  ["contact", /\b(?:contact|email|reach|get in touch)\b/],
  ["projects", /\b(?:projects|portfolio|work|apps?|builds?|built|case stud\w+)\b/],
  ["about", /\b(?:about|background|bio)\b/],
  ["home", /\b(?:home|homepage|start|top|beginning|main page)\b/],
];

/** Words that can stand around a command without changing it. */
const FILLER =
  /\b(?:tanish|section|page|part|site|screen|project|projects|here|now|first|next|main|whole|full|automatically|files?|quickly|down|back|over)\b/g;

const firstOf = <T>(words: [T, RegExp][], text: string) => words.find(([, pattern]) => pattern.test(text))?.[0];

/** "This project" is the one on the page. "It" can also be what was just talked about. */
const THIS_ONE = /\b(?:this|here)\b/;
const GOING_ON = /\bwhat (?:is|are) (?:this|(?:all )?(?:going on|happening))\b/;

export interface Wish {
  to: { slug: PageSlug; part?: Part } | { section: Section } | "back";
  /** Nothing else was asked, so no thought is needed. */
  plain: boolean;
}

/**
 * Reads what somebody wants to see: "open BackPAC", "show me how this works", "take me to the skills".
 * `about` is what the talk was about, and `page` where the visitor is, for "this" and "it".
 */
export function wishOf(question: string, { about, page }: { about?: Topic; page?: string } = {}): Wish | undefined {
  const text = fixNames(question);
  if (BACK.test(text)) return { to: "back", plain: true };
  const here = topicOn(page);
  const isAboutHere = here !== undefined && GOING_ON.test(text) && topicOf(question) === undefined;
  if (!asksToSee(question) && !isAboutHere) return undefined;

  const named = topicOf(question);
  const part = firstOf(PART_WORDS, text);
  const section = firstOf(SECTION_WORDS, text);
  const isPlain = (patterns: RegExp[]) => {
    const rest = patterns.reduce(
      (left, pattern) => left.replace(new RegExp(pattern, "g"), " "),
      text.replace(SEE, " ").replace(FILLER, " "),
    );
    return keywords(rest).every((word) => isTopic(word) || isFaint(word));
  };
  const partWords = PART_WORDS.map(([, pattern]) => pattern);

  if (named && !slugOf(named)) return { to: { section: "experience" }, plain: isPlain([/\b(?:at|job|work|experience)\b/]) };
  // "Show me the projects" on a project's page is not about that project.
  const isThis =
    THIS_ONE.test(text) || !section || (section === "projects" && !/\b(?:projects|all|other|else)\b/.test(text)) || part !== undefined;
  const slug = slugOf(named ?? (isThis ? (THIS_ONE.test(text) ? (here ?? about) : (about ?? here)) : undefined));
  // To play the game is to play the game, not its graph.
  if (slug)
    return { to: { slug, part: slug === "orrery" && /\bplay\b/.test(text) ? undefined : part }, plain: isPlain([...partWords, GOING_ON]) };
  if (section) return { to: { section }, plain: isPlain(SECTION_WORDS.filter(([name]) => name === section).map(([, pattern]) => pattern)) };
  // "Show me", or "show me this project" where there is none. "Show me the weather" is not about this site.
  return isPlain(partWords) ? { to: { section: "work" }, plain: true } : undefined;
}

/** Where a note about a project belongs on its page. The other notes only open something when somebody asks to see it. */
export function showNote(note: Note): Show | undefined {
  const slug = slugOf(note.about);
  return slug && showPage(slug, note.part);
}

/**
 * Leaves out a move that would only be in the way: somebody at work in the studio who did not ask to leave it, or
 * the top of the page they are reading.
 */
export function fits(show: Show, question: string, page: string): boolean {
  return asksToSee(question) || !(page.startsWith("/studio") || show.href === page);
}
