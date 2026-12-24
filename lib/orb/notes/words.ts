import { isTopic } from "./note";

/**
 * Turns a typed or spoken question into the few words that matter.
 *
 * Three made-up words stand for whole phrases, so "how does it work" does not look like a question about work:
 * "mechanism" (how something works), "techstack" (what it is built with) and
 * "storypage" (the page with everything about Tanish). The notes use them too.
 */

/** Names, fixed first. Speech recognition splits or mishears most of them. */
const NAMES: [RegExp, string][] = [
  [/\b(?:the nation|(?:tanish|tannish|tanis|tarnish|danish|tennis|spanish|finish|vanish)[ -]?(?:sen|send|sends|sun|sand|son|sin|sent|singh))\b/g, "tanish"],
  [/\b(?:tannish|tarnish|taneesh|tanis|tanishs)\b/g, "tanish"],
  [/\b(?:back|bag|pack)[ -]?(?:pack|pac|pak|back|bag)s?\b/g, "backpac"],
  [/\bground[ -]?(?:works?|walk|word)\b/g, "groundwork"],
  [/\b(?:deep(?:er)?|cited)[ -]?(?:re)?[ -]?search(?:er)?(?: agent)?\b|\bresearch agent\b/g, "deepresearch"],
  [/\b(?:cars?[ -]?(?:goo|go|gu)|cargo)\b/g, "carsgoo"],
  [/\bpath[ -]?find(?:ing|er)\b(?: visuali[sz]er)?/g, "pathfinding"],
  [/\b(?:learn(?:ing)?|lens?)[ -]?scope\b/g, "learnscope"],
  [/\blogo[ -]?(?:maker|making|generator|skill)\b(?: skill)?/g, "logomaker"],
  [/\btech?n?o[ -]?thons?\b|\bsafe[ -]?(?:nest|ness|net|next)(?: hackathon)? (?:story|photos?|team|teammates)\b|\b404 brain not found\b/g, "technothon"],
  [/\bsafe[ -]?(?:nest|ness|net|next)\b/g, "safenest"],
  [/\bin[ -]?sight\b|\bsmart india hack ?a ?thon\b|\bdrishti(?:[ -]?x)?\b|\bs ?i ?h\b/g, "insight"],
  [/\bsun ?fox\b/g, "sunfox"],
  [/\b(?:cardi[oaey]|cardiac|card(?:io|ie)?|audio)[ -]?gra(?:m|ms|mme|nd|ham)\b/g, "cardiogram"],
  [/\b(?:h?or+[ae]r+y|or[ -]rery)\b/g, "orrery"],
  [/\bdo[ -]?t\b(?! com)(?: (?:t|chat ?bot|bot)\b)?/g, "dotbot"],
  [/\bre[sz]olved?(?: a ?i| eye)?\b/g, "rezolve"],
  [/\b(?:scenes?|seen|sin)[ -]?coding\b/g, "scenecoding"],
  [/\b(?:celeb(?:al|el|all|le)?|cerebral|celebrate)\b(?: technolog(?:y|ies))?/g, "celebal"],
  [/\bcarbon[ -]?(?:crunch|crush|brunch)\b/g, "carboncrunch"],
  [/\b(?:lang|land|long|language)[ -]?gra(?:ph|f)s?\b/g, "langgraph"],
  [/\b(?:lang|land|long|language|lane)[ -]?chains?\b/g, "langchain"],
  [/\bpipe[ -]?(?:cat|cut)\b/g, "pipecat"],
  [/\blive[ -]?kit\b/g, "livekit"],
  [/\b(?:git|get)[ -]?hub\b/g, "github"],
  [/\bchat gpt\b/g, "chatgpt"],
  [/\bopen ?ai\b/g, "openai"],
  [/\bc ?plus ?plus\b/g, "cplusplus"],
  [/\blinked?[ -]?in\b/g, "linkedin"],
  [/\bopen[ -]?sourced?\b/g, "opensource"],
  [/\bfull[ -]?stack\b/g, "fullstack"],
  [/\bfront[ -]?ends?\b/g, "frontend"],
  [/\bback[ -]?ends?\b/g, "backend"],
  [/\btype ?script\b/g, "typescript"],
  [/\bjava ?script\b/g, "javascript"],
  [/\bpost ?gres?(?: ?(?:sql|ql|sequel))?\b/g, "postgres"],
  [/\b(next|nest|node|three) ?js\b/g, "$1js"],
  [/\bfast ?api\b/g, "fastapi"],
  [/\bmongo(?: ?db)?\b/g, "mongodb"],
  [/\bchat ?bots?\b/g, "chatbot"],
  [/\bhack ?a ?thons?\b/g, "hackathon"],
  [/\bstories\b|\b(?:everything|all) (?:there is )?(?:about|on|to know about) (?:tanish|you|them|yourself)\b/g, "storypage"],
  [/\bb ?tech\b/g, "btech"],
  [/\bweb ?(?:site|page)s?\b|\bthis portfolio\b/g, "site"],
  [/\ba i\b/g, "ai"],
];

/** Turns of phrase, read after spelling is fixed. */
const IDIOMS: [RegExp, string][] = [
  [/\b(?:stupid|dumb|silly) question\b|\bwhat made\b/g, ""],
  [/\b(?:about|introduce|describe) yourself\b/g, "tanish"],
  [/\blooking for (?:an? |new |another )*(?:job|role|work|position|opportunit\w+)\b|\b(?:have|got) an? (?:job|role|position)\b|\b(?:available|open|free) (?:for|to)\b|\bwork (?:with (?:tanish|them|you)|together)\b/g, "hire"],
  [/\b(?:talk|speak|chat) (?:to|with) (?:tanish|them|him|her)\b/g, "contact"],
  [/\b(?:free|spare) time\b|\boutside (?:of )?(?:work|tech)\b|\bfor fun\b/g, "hobby"],
  [/\b(?:am i|is this) (?:talking|speaking|chatting) (?:to|with)\b/g, "real"],
  [/\bwrite to (?:tanish|you|them|him|her)\b/g, "contact"],
  [/\b(?:when|soon) can (?:tanish|you|they|he|she) (?:start|join)\b|\bcan (?:tanish|you|they|he|she) start\b|\b(?:start|joining) date\b|\bnotice period\b|\b(?:is|are) (?:tanish|you|they|he|she) (?:available|free)\b/g, "hire"],
  [/\bsystem design\b/g, "systemdesign"],
  [/\bget hold of\b|\bdrop (?:an? )?(?:email|mail|line|message)\b/g, "contact"],
  [/\bmak(?:e|es|ing) (?:things|stuff|facts) up\b|\bmade up\b/g, "fake"],
  [/\bruns? on\b/g, "techstack"],
  [/\bfor a living\b/g, "job"],
  [/\bat the moment\b/g, "now"],
  [/\bgood at\b/g, "skill"],
  [/\b(?:are you|is this) (?:an? )?(?:real |just )?ai\b/g, "robot"],
  [/\bout yet\b/g, "live"],
  [/\bhow many (?:people|users|players|visitors|students|customers)\b|\bwho (?:else )?uses\b|\bcompan(?:y|ies) (?:use|using)\b/g, "users"],
  [/\bcan i (?:use|see|view|read|test|play|download|install)\b/g, "try"],
  [/\bhow long (?:did|does|do|will|would) (?:it|that|this|\w+) take\b/g, "timeline"],
  [/\bhow long\b|\bhow many (?:years|months)\b/g, "duration"],
  [/\b(?:by|all) (?:themselves|himself|herself|yourself)\b|\bon (?:their|his|her|your) own\b|\bsolo\b/g, "alone"],
  // Asking for a lesson, a favour or a song is not asking about Tanish. See NOT_COVERED in match.ts.
  [/\bhow (?:do|can|should|to) (?:i )?(?:learn|build|make|write|fix|become|create)\b(?!.*\b(?:flow|graph)\b)/g, "tutorial"],
  [/\b(?:write|make|draw|fix|build|create|design|translate)\b.* for me\b/g, "tutorial"],
  [/\bclients? (?:say|think)\b/g, "review"],
  [/\bplay (?:some |a |me )*(?:music|songs?)\b/g, "jukebox"],
  [/\bused? to (?:build|make|create|write|develop)\b/g, "techstack"],
  [/\b(?:built|made|written|coded|developed|build|created|programmed|powered) (?:with|in|on|using)\b(?! (?:the )?(?:past|last))/g, "techstack"],
  [/\bwhat (?:do|does|did) (.+?) (?:use|run on)$/g, "$1 techstack"],
  [/\bunder the hood\b|\bbehind the scenes\b/g, "mechanism"],
  [/\bhow\b(?! (?:long|many|much|old|can|do i|to)\b)(.*?)\b(?:works?|working|functions?|operates?|built|build|made|make|put together)\b/g, "$1 mechanism"],
];

const STOP = new Set(
  `a an the is are was were be been being am do does did done doing to of in on at for from with by and or but so as it its
  this that these those there here i me my mine we us our ours can could would should will shall may might must please tell
  give say show know knows about more some any just really actually like kind sort basically okay ok um uh hmm hey hi hello
  want wanna need let lets get got have has had having if then than too also very well what which when why one ones once walk through good way r still always ever already yet just person sentence strong story behind hold visitors people link
  thing things stuff bit little lot quick question questions wondering curious hear heard see look looking explain describe
  info information detail details everything something anything all right much many into out up go going maybe think guess
  not no yes yeah sure understand talk talking speak speaking share new use uses used using take exactly simple simply able
  actual wat whats word words short brief briefly overview summary today mean means called name named`.split(/\s+/),
);

/** The people in a question. They only matter when there is nothing else in it. */
const PEOPLE = new Set(["tanish", "you"]);
export const isFaint = (word: string) => PEOPLE.has(word) || word === "who" || word === "where" || word === "how";

/** Different words for one idea. The key is the word the notes use. */
const IDEAS: Record<string, string> = {
  tanish: "they their them theirs he his him she her hers himself herself themselves guy",
  you: "your yours yourself u ur",
  engineer: "developer engineers programmer coder",
  design: "designer designs designing",
  techstack: "tech stack technology technologies framework frameworks library libraries tools tooling tool",
  mechanism: "architecture internals pipeline process",
  hard: "difficult challenge challenges challenging tricky toughest tough painful pain difficulty struggle hardest harder obstacle problems",
  secure: "security safe safely",
  code: "repo repos repository repositories codebase",
  live: "online deployed running available released release published",
  job: "work works worked working employs employment position role roles",
  company: "companies employer employers firm firms business businesses",
  now: "current currently nowadays presently",
  before: "previous previously past earlier former",
  build: "built building builder make makes made making create created creates develop developed wrote develops",
  experience: "career history",
  resume: "cv",
  education: "study studied degree college university school graduate graduated studies academic attend attended",
  award: "awards achievement achievements prize prizes win won wins winner accomplishment accomplishments",
  contact: "reach touch message email mail connect",
  hire: "opportunity opportunities hiring recruit employ recruiting recruiter",
  agent: "agentic bots",
  check: "checks checked checking verify verifies verified validate",
  try: "test demo",
  stay: "stays hotel hotels accommodation",
  skill: "strength strengths expertise abilities ability",
  hobby: "hobbies interests interest",
  trip: "trips travel travelling traveling holiday vacation",
  robot: "human machine bot person",
  favourite: "favorite best",
  citation: "citations cite cited cites",
};

/** Every word for an idea, pointing at the one the notes use. */
const SAME = new Map(Object.entries(IDEAS).flatMap(([idea, list]) => [idea, ...list.split(" ")].map((w) => [w, idea] as const)));

/** Words that mean something here, whether or not a note uses them. For the spelling check. */
export const COMMON_WORDS = [...STOP, ...SAME.keys()];

/** Cuts common endings. It only has to treat notes and questions the same way, not to be right about English. */
function stem(word: string) {
  if (word.length < 4 || isTopic(word)) return word;
  const root = word.replace(/ies$/, "y").replace(/([^suia])s$/, "$1");
  return root.length < 6 ? root : root.replace(/^(.{4,})(?:ing|ed)$/, "$1").replace(/^(.{4,})e$/, "$1");
}

const replaceAll = (text: string, pairs: [RegExp, string][]) => pairs.reduce((t, [from, to]) => t.replace(from, to), text);

/** Lower case, no accents, no punctuation, no short forms. */
export function clean(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u2018\u2019`]/g, "'")
    .replace(/\b(who|what|where|how|when|it|that|there|he|she)'?s\b/g, "$1 is")
    .replace(/n't\b/g, " not")
    .replace(/'(?:s|re|ve|ll|d|m)\b/g, " ")
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

export const fixNames = (text: string) => replaceAll(clean(text), NAMES);

/** The words that carry meaning, without repeats. `spell` may correct each word first. */
export function keywords(text: string, spell: (word: string) => string = (w) => w): string[] {
  const corrected = fixNames(text).split(" ").map(spell).join(" ");
  const words = replaceAll(replaceAll(corrected, NAMES), IDIOMS)
    .split(" ")
    .filter((w) => w && !STOP.has(w))
    .map((w) => SAME.get(w) ?? SAME.get(stem(w)) ?? stem(w))
    .filter((w) => !STOP.has(w));
  const content = words.some((w) => !isFaint(w));
  return [...new Set(content ? words.filter((w) => !PEOPLE.has(w)) : words)];
}

/** Typing distance, where two swapped letters count as one mistake. Stops caring above `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row;
    row = next;
  }
  return row[b.length];
}
