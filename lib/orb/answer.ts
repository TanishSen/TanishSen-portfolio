import { findNote, NOTES, type Note } from "./notes";
import { findAnswer, topicOf } from "./notes/match";
import { clean } from "./notes/words";
import type { Answer, Turn } from "./types";

export const GREETING = "Hi, I'm Tanish's site assistant. Ask me about the agents, the projects or the work behind them.";

export const SUGGESTIONS: string[] = ["What does Tanish build?", "How does BackPAC work?", "How can I get in touch?"];

const CONTACT = { label: "Contact", href: "/#contact" };

/** Replies that are not about a note. `known` is true: the orb means what it says and nothing should replace it. */
const reply = (id: string, text: string, source?: Answer["source"]): Answer => ({
  id,
  text,
  known: true,
  ...(source && { source }),
  followUps: SUGGESTIONS,
});

export const notInMyNotes = (): Answer => ({
  id: "unknown",
  text: "That isn't in my notes, so I won't guess. You can ask Tanish by email, at contact at tanishsen dot com.",
  known: false,
  source: CONTACT,
  followUps: SUGGESTIONS,
});

export function fromNote(note: Note): Answer {
  return {
    id: note.id,
    text: note.text,
    known: true,
    source: note.source,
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

const HELLO = /\b(?:hi+|hey+|hello+|yo|hola|namaste|howdy|greetings|good (?:morning|afternoon|evening)|there|again|tanish|assistant|orb|how are you(?: doing)?|how is it going|what is up|nice to meet you|can you hear me|are you there|today)\b/g;
const THANKS = /\b(?:(?:nice|good|great) (?:work|job|site)|well done|impressive|love (?:it|this|that)|this is|not bad|i|thank you|thanks?|thx|cheers|great|cool|nice|awesome|perfect|ok(?:ay)?|got it|good|so much|a lot|very much|very|for (?:the|your) help|for that|that (?:is|was)|wow|amazing|helpful|interesting|lovely|excellent|i see|alright|all right)\b/g;
const GOODBYE = /\b(?:bye+|goodbye|good night|see (?:you|ya)|later|take care|that (?:is|will be) all|i am done|stop|exit|close|quit|for now|have a (?:good|nice|great) (?:day|one|evening)|then|ok(?:ay)?|thank you|thanks?)\b/g;

/** True when a text is made of these phrases and nothing else. */
const isOnly = (text: string, phrases: RegExp) => text !== "" && text.replace(phrases, "").trim() === "";

/** Hellos, and the things the orb does not talk about. */
function smallTalk(question: string): Answer | undefined {
  const text = clean(question).replace(POLITE_INSULT, " ").replace(/\s+/g, " ").trim();
  if (text !== "tanish" && isOnly(text, HELLO)) return reply("hello", GREETING);
  if (isOnly(text, THANKS)) return reply("thanks", "Glad to help. Ask me anything else about Tanish's work.");
  if (isOnly(text, GOODBYE)) return reply("goodbye", "Goodbye, and thanks for stopping by. If you think of something later, the contact section is always there.", CONTACT);
  if (RULES.test(text)) return reply("rules", "I only answer questions about Tanish and their work, and that doesn't change. Try asking about a project.");
  if (PHONE.test(text)) return reply("private", "I don't give out a phone number. Email works best, at contact at tanishsen dot com.", CONTACT);
  if (PERSONAL.test(text)) return reply("private", "That's personal, so I leave it to Tanish. I'm happy to talk about their work.");
  if (EMPLOYER_OPINION.test(text) && !WHAT_WAS_IT_LIKE.test(text) && (AT_WORK.test(text) || EMPLOYERS.has(topicOf(text)))) {
    return reply("private", "I don't speak for Tanish on their employers. I can tell you what they built there.");
  }
  if (INSULT.test(text)) return reply("manners", "Let's keep it friendly. I'm happy to answer a question about Tanish's work.");
}

const AGAIN =
  /^(?:(?:please|can|could|you|sorry|pardon)\s+)*(?:say|repeat) (?:that|it)(?: again)?(?: please)?$|^(?:pardon|come again)$/;
const MORE = /^(?:(?:and|ok|okay|so|please|can|could|you|tell|me|say|give|a|bit|little|some|go|yes|sure|then)\s+)*(?:more|more about (?:it|that|this|them)|go on|continue|keep going|what else|and then|go deeper|elaborate|expand on (?:it|that|this))(?: please)?$/;
/** "There" and "it" point back at the last answer. "This site" does not. */
const POINTS_BACK = /\b(?:it|its|that|that one|there|this(?! (?:site|website|page|portfolio|orb|assistant))|the (?:app|project|agent|tool|game|same))\b/;

/** Answers a follow-up ("how does it work?") from what the last turn was about. */
function followUp(question: string, last: Turn): Note | undefined {
  const lastNote = NOTES.find((n) => n.text === last.answer) ?? findAnswer(last.question);
  const text = clean(question);
  if (MORE.test(text)) return lastNote && findNote(lastNote.next[0]);

  const topic = lastNote?.about ?? topicOf(last.question);
  if (!topic || topicOf(question)) return undefined;
  const inContext = findAnswer(question, topic);
  if (!inContext) return undefined;
  // "How do I contact them?" after a project is still a question about Tanish.
  return POINTS_BACK.test(text) ? inContext : (findAnswer(question) ?? inContext);
}

/**
 * Answers from the notes, in the browser and with no model. `last` is the previous turn, for follow-up questions.
 * When nothing fits it says so: `known` is false and the text never pretends otherwise.
 */
export function answerLocally(question: string, last?: Turn): Answer {
  if (last && AGAIN.test(clean(question))) return { ...reply("again", last.answer), followUps: SUGGESTIONS };
  const said = smallTalk(question);
  if (said) return said;
  const note = (last && followUp(question, last)) ?? findAnswer(question);
  return note ? fromNote(note) : notInMyNotes();
}
