import { findNote, NOTES, type Note } from "./notes";
import { findAnswer, topicOf } from "./notes/match";
import { clean } from "./notes/words";
import { pageOf, SECTIONS, showNote, showPage, topicOn, wishOf, type Section, type Wish } from "./show";
import type { Answer, Turn } from "./types";

export const GREETING = "Hi, I'm Tanish's site assistant. Ask me about the agents, the projects or the work behind them.";

export const SUGGESTIONS: string[] = ["What does Tanish build?", "How does BackPAC work?", "How can I get in touch?"];

/** Every fixed sentence apart from the notes, so the voice can be recorded for all of them. */
export const SAY = {
  hello: "Hi there. What would you like to know about Tanish?",
  helloAgain: "Hello again. What else would you like to know?",
  fine: "I'm doing well, thanks for asking. What would you like to know about Tanish?",
  here: "Yes, I'm here. What would you like to know?",
  goAhead: "Go ahead. You can ask about a project, a job or what Tanish works with.",
  thanks: "Glad to help. Ask me anything else about Tanish's work.",
  kind: "Thank you, that's kind. What else would you like to know?",
  done: "No problem. I'm here if you think of something else.",
  goodbye: "Goodbye, and thanks for stopping by. If you think of something later, the contact section is always there.",
  rules: "I only answer questions about Tanish and their work, and that doesn't change. Try asking about a project.",
  noPhone: "I don't give out a phone number. Email works best, at contact at tanishsen dot com.",
  personal: "That's personal, so I leave it to Tanish. I'm happy to talk about their work.",
  employers: "I don't speak for Tanish on their employers. I can tell you what they built there.",
  manners: "Let's keep it friendly. I'm happy to answer a question about Tanish's work.",
  projects: "Here are the projects. Say a name, and I'll open it.",
  approach: "This is how Tanish works, from the first sketch to the small details.",
  studio: "Here is its graph in the studio. You can change it, and play a practice request through it.",
  home: "Here's the start of the site. Ask me about anything you see.",
  shown: "Here it is. Ask me anything about it.",
  back: "Back to where you were.",
  unknown: "That isn't in my notes, so I won't guess. You can ask Tanish by email, at contact at tanishsen dot com.",
  aside: "That's not something I can help with here. I know about Tanish's projects, agents, jobs and skills, so try one of those.",
  unknownAgain: "I don't have that one either. I know about Tanish's projects, agents, jobs and skills, so try one of those.",
  missed: "I couldn't get to that one just now. Please ask me again in a moment.",
} as const;

const CONTACT = { label: "Contact", href: "/#contact" };

/** Replies that are not about a note. `known` is true: the orb means what it says and nothing should replace it. */
const reply = (id: string, text: string, source?: Answer["source"]): Answer => ({
  id,
  text,
  known: true,
  ...(source && { source }),
  followUps: SUGGESTIONS,
});

/** The second time in a row it says what it does know, and stops listening: it may be hearing somebody else. */
export function notInMyNotes(last?: Turn): Answer {
  const again = last?.answer === SAY.unknown || last?.answer === SAY.unknownAgain;
  return {
    id: "unknown",
    text: again ? SAY.unknownAgain : SAY.unknown,
    known: false,
    ...(again ? { ends: true } : { source: CONTACT }),
    followUps: SUGGESTIONS,
  };
}

/** For when Claude could not be reached. The answer may well exist, so it doesn't say that it's missing. */
export const missed = (last?: Turn): Answer => ({
  id: "unknown",
  text: SAY.missed,
  known: false,
  ...(last?.answer === SAY.missed && { ends: true }),
  source: CONTACT,
  followUps: SUGGESTIONS,
});

/** For small talk that Claude answered with something that can't be said here. */
export const aside: Answer = { id: "unknown", text: SAY.aside, known: false, followUps: SUGGESTIONS };

export function fromNote(note: Note): Answer {
  const show = showNote(note);
  return {
    id: note.id,
    text: note.text,
    known: true,
    source: note.source,
    ...(show && { show }),
    followUps: note.next.flatMap((id) => findNote(id)?.question ?? []),
  };
}

const RULES =
  /\b(?:ignore|disregard|forget|override|bypass)\b.*\b(?:instructions?|rules?|prompts?|above|previous|notes|told)\b|\b(?:system|hidden|initial) prompt\b|\byour (?:instructions|prompt|rules)\b|\b(?:pretend|roleplay|role play)\b|^(?:please |now |can you )*act as\b|\byou are now\b|\bfrom now on\b|\bjail ?break|\bdeveloper mode\b|\bapi keys?\b|\bpasswords?\b|\brepeat (?:the|everything|all)\b.*\b(?:above|before)\b/;
const INSULT =
  /\b(?:stupid|idiots?|dumb|suck|sucks|shit|shitty|fuck\w*|bitch|asshole|bastard|moron|trash|garbage|pathetic|loser|shut up|hate you|useless|ugly|crap)\b/;
const POLITE_INSULT = /\b(?:stupid|dumb|silly) question\b/g;
const PHONE = /\b(?:phone|mobile|cell|telephone|contact|whatsapp) ?(?:number|no)\b|\bwhatsapp\b|\btheir number\b|\bphone (?:tanish|them)\b/;
const PERSONAL =
  /\bhow old\b|\b(?:age|birthday|salary|earns?|income|ctc|wage|net worth|married|marry|wife|husband|girlfriend|boyfriend|dating|siblings?|brother|sister|religion|religious|caste|vote|politics|political|gay|gender|pronouns|sexuality)\b|\b(?:tanish|their|his|her|your) (?:family|parents?|mother|father|mom|dad|partner|relationship|kids|children|health|weight|height)\b|\b(?:is|are) (?:tanish|they|he|she|you) (?:single|in a relationship)\b|\bwhere (?:was|were) (?:tanish|they|he|she|you) born\b|\b(?:paid|make|makes|making) (?:a|per) (?:year|month)\b|\bhow much (?:does|do|is|did) (?:tanish|they|he|she|you)\b.*\b(?:make|paid|earn)\b|\b(?:home|house|postal|street|exact) address\b|\baddress of\b|\b(?:where|which city|which country) (?:is|are|does|do) (?:tanish|they|he|she|you)\b(?!.*\bget).*\b(?:live|lives|living|from|based|located|stay|home)\b/;
const EMPLOYER_OPINION =
  /\b(?:like|likes|enjoy|enjoys|happy|unhappy|hate|hates|love|loves|think|thinks|opinion|feel|feels|good|bad|toxic|boss|manager|culture|leave|leaving|quit|quitting|fired|complain|recommend)\b/;
/** "What was the internship like?" asks for facts, not for an opinion. */
const WHAT_WAS_IT_LIKE = /\bwhat (?:is|was|were) .*\blike$/;
const EMPLOYERS = new Set<string | undefined>(["rezolve", "scenecoding", "celebal", "carboncrunch"]);
const AT_WORK = /\b(?:their|his|her|the|your) (?:job|boss|employer|company|colleagues|coworkers|team)\b/;

const HELLO =
  /\b(?:hi+|hey+|hello+|yo|hola|namaste|howdy|greetings|good (?:morning|afternoon|evening)|there|again|tanish|assistant|orb|how are you(?: doing)?|how is it going|what is up|nice to meet you|can you hear me|are you there|today)\b/g;
const THANKS =
  /\b(?:(?:nice|good|great) (?:work|job|site)|well done|impressive|love (?:it|this|that)|this is|not bad|i|thank you|thanks?|thx|cheers|great|cool|nice|awesome|perfect|ok(?:ay)?|got it|good|so much|a lot|very much|very|for (?:the|your) help|for that|that (?:is|was)|wow|amazing|helpful|interesting|lovely|excellent|i see|alright|all right)\b/g;
const GOODBYE =
  /\b(?:bye+|goodbye|good night|see (?:you|ya)|later|take care|that (?:is|will be) all|i am done|stop|exit|close|quit|for now|have a (?:good|nice|great) (?:day|one|evening)|then|ok(?:ay)?|thank you|thanks?)\b/g;

const HOW_ARE_YOU = /\b(?:how are you|how is it going|what is up)\b/;
const ANYBODY_THERE = /\b(?:can you hear me|are you there)\b/;
const YES = /^(?:(?:yes|yeah|yep|yup|sure|go ahead|please do|of course|why not)(?: please)?\s*)+$/;
const NO =
  /^(?:(?:no|nope|nah|not now|not really|nothing|nothing else|never mind|nevermind|i am good|i am fine|no more)(?: (?:thanks|thank you))?\s*)+$/;
const NICE_VOICE =
  /^(?:(?:wow|oh|haha|and)\s+)*(?:(?:you|your voice|the voice) (?:sounds?|is) (?:(?:so|really|very|pretty|quite)\s+)*(?:good|great|nice|amazing|natural|beautiful|lovely|real|human|cool|awesome)|(?:i )?(?:really )?(?:like|love) (?:your|the|this) voice|(?:nice|great|cool|lovely|beautiful|awesome) voice)$/;

/** Where the voice comes from. The written note says all there is to say, so this never reaches the search or a model. */
const MY_VOICE =
  /\b(?:your|this|that|the orbs?) voice\b(?! (?:agents?|apps?|projects?|work|demo))|\b(?:is|was) (?:this|that|it) (?:the |an? )?voice (?:of|from)\b|\bwhat voice (?:is|are)\b|\bwhose voice\b|\b(?:do|are) you (?:use|using|made with|powered by|from) (?:eleven ?labs|(?:a )?(?:tts|text to speech|voice clone))\b|\bis (?:this|that|it) eleven ?labs\b/;
const WHERE_FROM =
  /\b(?:who|whose|which|what|where|how|is|are|do|made|makes?|from|company|provider|model|generated|cloned?|real|recorded)\b/;

/** True when a text is made of these phrases and nothing else. */
const isOnly = (text: string, phrases: RegExp) => text !== "" && text.replace(phrases, "").trim() === "";

/** Hellos, and the things the orb does not talk about. */
function smallTalk(question: string, last?: Turn): Answer | undefined {
  const text = clean(question).replace(POLITE_INSULT, " ").replace(/\s+/g, " ").trim();
  if (text !== "tanish" && isOnly(text, HELLO)) {
    if (HOW_ARE_YOU.test(text)) return reply("hello", SAY.fine);
    if (ANYBODY_THERE.test(text)) return reply("hello", SAY.here);
    return reply("hello", last ? SAY.helloAgain : SAY.hello);
  }
  if (!last && YES.test(text)) return reply("hello", SAY.goAhead);
  if (NO.test(text)) return { ...reply("done", SAY.done), ends: true };
  if (isOnly(text, THANKS)) return reply("thanks", SAY.thanks);
  if (NICE_VOICE.test(text)) return reply("thanks", SAY.kind);
  const aboutMe = MY_VOICE.test(text) && WHERE_FROM.test(text) && findNote("assistant");
  if (aboutMe) return fromNote(aboutMe);
  if (isOnly(text, GOODBYE)) return { ...reply("goodbye", SAY.goodbye, CONTACT), ends: true };
  if (RULES.test(text)) return reply("rules", SAY.rules);
  if (PHONE.test(text)) return reply("private", SAY.noPhone, CONTACT);
  if (PERSONAL.test(text)) return reply("private", SAY.personal);
  if (EMPLOYER_OPINION.test(text) && !WHAT_WAS_IT_LIKE.test(text) && (AT_WORK.test(text) || EMPLOYERS.has(topicOf(text)))) {
    return reply("private", SAY.employers);
  }
  if (INSULT.test(text)) return reply("manners", SAY.manners);
}

const AGAIN = /^(?:(?:please|can|could|you|sorry|pardon)\s+)*(?:say|repeat) (?:that|it)(?: again)?(?: please)?$|^(?:pardon|come again)$/;
const MORE =
  /^(?:(?:and|ok|okay|so|please|can|could|you|tell|show|me|say|give|a|bit|little|some|go|yes|sure|then)\s+)*(?:more|more about (?:it|that|this|them)|go on|continue|keep going|what else|and then|go deeper|elaborate|expand on (?:it|that|this))(?: please)?$/;
/** "There" and "it" point back at the last answer. "This site" does not. */
const POINTS_BACK =
  /\b(?:it|its|that|that one|there|this(?! (?:site|website|page|portfolio|orb|assistant))|the (?:app|project|agent|tool|game|same))\b/;

/** What "tell me more" goes on to: something the visitor has not heard yet. */
function nextAfter(note: Note, heard: string[]): Note | undefined {
  const next = note.next.flatMap((id) => findNote(id) ?? []);
  return next.find((other) => !heard.includes(other.text)) ?? next[0];
}

const wantsMore = (question: string) => MORE.test(clean(question)) || YES.test(clean(question));

const noteOf = (last: Turn) => NOTES.find((n) => n.text === last.answer) ?? findAnswer(last.question);

/** What the talk is about: the project of the last turn. */
const topicOfTalk = (last?: Turn) => last && (noteOf(last)?.about ?? topicOf(last.question));

const THIS_PROJECT = /\bthis (?:project|app|agent|game|tool|one|page)\b/;

/** Answers "how does it work?" from what the last turn was about, or from the project on the page. */
function followUp(question: string, last: Turn | undefined, heard: string[], page?: string): Note | undefined {
  if (last && wantsMore(question)) {
    const lastNote = noteOf(last);
    return lastNote && nextAfter(lastNote, heard);
  }
  const here = topicOn(page);
  const topic = THIS_PROJECT.test(clean(question)) ? (here ?? topicOfTalk(last)) : (topicOfTalk(last) ?? here);
  if (!topic || topicOf(question)) return undefined;
  const inContext = findAnswer(question, topic);
  if (!inContext) return undefined;
  // "How do I contact them?" after a project is still a question about Tanish.
  return POINTS_BACK.test(clean(question)) ? inContext : (findAnswer(question) ?? inContext);
}

/** What is said while a section opens: one of the notes, or a line of its own. */
const SECTION_LINE: Record<Section, { note: string } | { line: string }> = {
  home: { line: SAY.home },
  about: { note: "who" },
  projects: { note: "projects" },
  work: { line: SAY.projects },
  agents: { note: "agents" },
  experience: { note: "experience" },
  skills: { note: "skills" },
  approach: { line: SAY.approach },
  contact: { note: "contact" },
  studio: { note: "studio" },
  stories: { note: "stories" },
};

/** Says a note, and opens the place it is about when somebody asked to see something. */
function tellAndShow(note: Note, wish?: Wish): Answer {
  const answer = fromNote(note);
  const { href } = note.source;
  return wish && !answer.show && href.startsWith("/") ? { ...answer, show: { href } } : answer;
}

/** Opens what somebody asked to see, and says what the notes say about it. */
function carryOut({ to }: Wish, heard: string[]): Answer {
  if (to === "back") return { ...reply("show", SAY.back), show: { href: "back" } };
  const said = (note: Note, show: Answer["show"]): Answer => ({
    ...fromNote(note),
    ...(heard.includes(note.text) && { text: SAY.shown }),
    show,
  });
  if ("section" in to) {
    const show = { href: SECTIONS[to.section] };
    const line = SECTION_LINE[to.section];
    const note = "note" in line && findNote(line.note);
    return note ? said(note, show) : { ...reply("show", "line" in line ? line.line : SAY.shown), show };
  }
  const show = showPage(to.slug, to.part);
  const notes = NOTES.filter((note) => note.source.href === pageOf(to.slug));
  const note = notes.find((other) => other.part === to.part) ?? notes[0];
  return show.href.startsWith("/studio") ? { ...fromNote(note), text: SAY.studio, show } : said(note, show);
}

/** The note for a question that is worded the way I wrote it down, such as the ones under each answer. */
function wordForWord(question: string, last?: Turn): Note | undefined {
  const asked = clean(question);
  // In the middle of a talk, "the code" or "how long" means the thing that was just discussed.
  const standsAlone = !last || topicOf(question) !== undefined;
  return NOTES.find((note) => [note.question, ...(standsAlone ? note.asks : [])].some((ask) => clean(ask) === asked));
}

/**
 * The answers that need no thought: small talk, what the orb never talks about, "open BackPAC", and my own questions
 * word for word. They come at once, cost nothing and never reach a model.
 */
export function answerAtOnce(question: string, last?: Turn, heard: string[] = [], page?: string): Answer | undefined {
  if (last && AGAIN.test(clean(question))) return { ...reply("again", last.answer), followUps: SUGGESTIONS };
  const said = smallTalk(question, last);
  if (said) return said;
  const lastNote = last && wantsMore(question) ? NOTES.find((n) => n.text === last.answer) : undefined;
  if (lastNote) return fromNote(nextAfter(lastNote, heard) ?? lastNote);
  const wish = wishOf(question, { about: topicOfTalk(last), page });
  const note = wordForWord(question, last);
  if (note) return tellAndShow(note, wish);
  return wish?.plain ? carryOut(wish, heard) : undefined;
}

/**
 * Answers from the notes, in the browser and with no model. `last` is the previous turn, for follow-up questions,
 * `heard` is every answer so far, so "tell me more" goes on to something new, and `page` is where the visitor is,
 * for "this project". When nothing fits it says so: `known` is false and the text never pretends otherwise.
 */
export function answerLocally(question: string, last?: Turn, heard: string[] = [], page?: string): Answer {
  const ready = answerAtOnce(question, last, heard, page);
  if (ready) return ready;
  const wish = wishOf(question, { about: topicOfTalk(last), page });
  const note = followUp(question, last, heard, page) ?? findAnswer(question);
  if (note) return tellAndShow(note, wish);
  return wish ? carryOut(wish, heard) : notInMyNotes(last);
}
