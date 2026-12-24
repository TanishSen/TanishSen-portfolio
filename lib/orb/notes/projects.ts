import type { Note, Topic } from "./note";

/** The ways people ask for each side of a project. "techstack" and "mechanism" are explained in words.ts. */
const what = (n: string) => [n, `tell me about ${n}`, `why did tanish build ${n}`, `what problem does ${n} solve`, `what is ${n} for`, `who is ${n} for`, `purpose of ${n}`, `describe ${n} project`];
const how = (n: string) => [`${n} mechanism`, `${n} architecture`, `${n} steps`, `${n} flow`, `${n} graph`, `inside ${n}`, `${n} technical details`];
const hard = (n: string) => [`hard part of ${n}`, `${n} hard`, `what went wrong building ${n}`, `biggest hard problem in ${n}`, `what did tanish learn from ${n}`, `${n} proud`];
const status = (n: string) => [`${n} status`, `is ${n} live`, `can i try ${n}`, `is ${n} finished`, `${n} demo`, `${n} code`, `is ${n} opensource`, `${n} github`, `is ${n} real`, `where can i see ${n}`];
const stack = (n: string) => [`${n} techstack`, `who built ${n}`, `did tanish build ${n} alone`, `which model does ${n} use`, `${n} framework`, `${n} language`, `${n} database`];

function page(slug: string, label: string, about: Topic) {
  return { about, source: { label, href: `/work/${slug}` } };
}

const research = page("deep-research", "Deep research agent", "deepresearch");
const backpac = page("backpac", "BackPAC", "backpac");
const groundwork = page("groundwork", "Groundwork", "groundwork");
const carsgoo = page("carsgoo", "Carsgoo", "carsgoo");
const pathfinding = page("pathfinding", "Pathfinding Visualizer", "pathfinding");
const learnscope = page("learnscope", "LearnScope", "learnscope");
const logoMaker = page("logo-maker", "logo-maker", "logomaker");
const orrery = page("orrery", "Orrery", "orrery");
const dot = page("dot", ".doT", "dotbot");
const safenest = page("safenest", "SafeNest", "safenest");

export const projectNotes: Note[] = [
  {
    ...research,
    id: "deep-research",
    question: "What is the deep research agent?",
    asks: [...what("deepresearch"), "agent that writes reports", "agent that checks citations", "citations"],
    text: "It answers a question with a cited report. Several researchers read sources at the same time, and each cited claim is checked against its source. Tanish built it alone at Rezolve AI.",
    next: ["deep-research-how", "deep-research-hard"],
  },
  {
    ...research,
    id: "deep-research-how",
    question: "How does the deep research agent work?",
    asks: [...how("deepresearch"), "how are citations checked", "how does the research agent check claims", "how does deepresearch check sources", "parallel researchers", "planner and writer"],
    text: "A planner splits the question into smaller ones, so several researchers can read at once. A writer turns their notes into a report, and a separate check compares each cited claim with its source.",
    next: ["deep-research-hard", "deep-research-stack"],
  },
  {
    ...research,
    id: "deep-research-hard",
    question: "What was hard about the deep research agent?",
    asks: [...hard("deepresearch"), "made up links in reports", "how does deepresearch avoid fake citations"],
    text: "The hard part was trust. A model can write a confident report with links that don't support it. So checking is its own step, and the part that writes a sentence is not the part that judges its source.",
    next: ["deep-research-status", "groundwork-hard"],
  },
  {
    ...research,
    id: "deep-research-status",
    question: "Is the deep research code public?",
    asks: [...status("deepresearch")],
    text: "It is company work at Rezolve AI, so the code is private. The project page has a map of the flow, and you can play a question through it.",
    next: ["deep-research-how", "open-source"],
  },
  {
    ...research,
    id: "deep-research-stack",
    question: "What is the deep research agent built with?",
    asks: [...stack("deepresearch")],
    text: "It uses LangGraph, LangChain and Deep Agents, with FastAPI.",
    next: ["deep-research-how", "skills-ai"],
  },
  {
    ...backpac,
    id: "backpac",
    question: "What is BackPAC?",
    asks: [...what("backpac"), "travel planner", "travel app", "find trains with backpac", "trip planning app", "app that books trips by voice", "phone app for trips"],
    text: "BackPAC is a phone app for planning a trip by talking. A voice agent works out whether you need a train, a flight or a place to stay, searches, and answers out loud while the results appear as cards.",
    next: ["backpac-how", "backpac-hard"],
  },
  {
    ...backpac,
    id: "backpac-how",
    question: "How does BackPAC work?",
    asks: [...how("backpac"), "travel planner mechanism", "backpac orchestrator", "backpac agents", "how does backpac choose an agent", "trains flights and stays agents", "how does backpac understand speech"],
    text: "Your speech becomes text, and an orchestrator hands each request to a trains, flights or stays agent. That agent searches, then the reply is spoken and the results show up on screen as a card.",
    next: ["backpac-hard", "backpac-stack"],
  },
  {
    ...backpac,
    id: "backpac-hard",
    question: "What was hard about BackPAC?",
    asks: [...hard("backpac"), "backpac interruptions", "what if i interrupt backpac", "backpac silence delay"],
    text: "Three things were hard: keeping the call from going silent, showing cards while the agent is still talking, and stopping cleanly when the caller talks over it.",
    next: ["backpac-status", "deep-research-hard"],
  },
  {
    ...backpac,
    id: "backpac-status",
    question: "Can I try BackPAC?",
    asks: [...status("backpac"), "is backpac in the app store", "download backpac", "does backpac use real data", "does backpac show real flight prices", "can backpac book a ticket"],
    text: "The code for the app, the voice agent and the backend is on GitHub, but my notes have no store link. Flight search can use real cached fares. Trains and stays return sample data for now.",
    next: ["backpac-stack", "open-source"],
  },
  {
    ...backpac,
    id: "backpac-stack",
    question: "What is BackPAC built with?",
    asks: stack("backpac"),
    text: "Tanish built the app, the backend and the agents alone, with parts of the voice pipeline from an earlier project. The app is Flutter. The agents use LangGraph and Claude, and LiveKit and Pipecat carry the call.",
    next: ["backpac-how", "voice-work"],
  },
  {
    ...groundwork,
    id: "groundwork",
    question: "What is Groundwork?",
    asks: [...what("groundwork"), "company research tool", "sales tool", "sales team app", "lead research", "lead generation", "find companies", "sales email tool"],
    text: "Groundwork helps small sales teams find companies, and shows where each fact about them came from. It scores the fit and drafts an email, and nothing is sent until a person approves it.",
    next: ["groundwork-how", "groundwork-hard"],
  },
  {
    ...groundwork,
    id: "groundwork-how",
    question: "How does Groundwork work?",
    asks: [...how("groundwork"), "company research mechanism", "how does groundwork read websites", "how does groundwork write emails", "how does groundwork score companies", "does groundwork send emails by itself", "who approves the emails in groundwork"],
    text: "Plain code reads a few pages of each company's website and saves every fact with its source. Rules score the fit, Claude drafts an email from those facts, and a manager approves the exact text.",
    next: ["groundwork-hard", "groundwork-stack"],
  },
  {
    ...groundwork,
    id: "groundwork-hard",
    question: "What was hard about Groundwork?",
    asks: [...hard("groundwork"), "how does groundwork stop made up citations", "groundwork hallucinations", "groundwork fake sources"],
    text: "The hard part was stopping made-up citations. The server numbers the sources it shows the model, and removes any number it never handed out. That proves the source exists, not that every sentence is right, so the sources stay visible.",
    next: ["groundwork-status", "deep-research"],
  },
  {
    ...groundwork,
    id: "groundwork-status",
    question: "Is Groundwork live?",
    asks: [...status("groundwork"), "has groundwork launched", "groundwork launch", "sellbird adapter", "sellbird"],
    text: "Groundwork is a working build that hasn't launched yet. It has only sent campaigns to a local test inbox. The app is private, and its Sellbird adapter is open source.",
    next: ["groundwork-stack", "open-source"],
  },
  {
    ...groundwork,
    id: "groundwork-stack",
    question: "What is Groundwork built with?",
    asks: stack("groundwork"),
    text: "The backend is FastAPI with Postgres, Celery and Redis, and the web app is Next JS and React. Claude writes the drafts and answers questions. Tanish built it alone, with Claude as a coding assistant.",
    next: ["groundwork-how", "skills"],
  },
  {
    ...carsgoo,
    id: "carsgoo",
    question: "What is Carsgoo?",
    asks: [...what("carsgoo"), "car rental", "car booking site", "luxury cars", "chauffeur"],
    text: "Carsgoo is a booking site for cars with a driver, set up with eight Indian cities. Customers pick a car and request a trip, and staff confirm the bookings in the same app.",
    next: ["carsgoo-how", "carsgoo-stack"],
  },
  {
    ...carsgoo,
    id: "carsgoo-how",
    question: "What was hard about Carsgoo?",
    asks: [...how("carsgoo"), ...hard("carsgoo"), "how does carsgoo work out the price", "carsgoo security", "carsgoo login roles"],
    text: "The hard part was not trusting what a customer sends. The server checks the login and the role, works out the price itself from the city's tariff, and ignores any price or status in the request.",
    next: ["carsgoo-stack", "pathfinding"],
  },
  {
    ...carsgoo,
    id: "carsgoo-stack",
    question: "What is Carsgoo built with?",
    asks: [...stack("carsgoo"), ...status("carsgoo"), "why is carsgoo slow to load"],
    text: "Tanish built a React front end, and an API in Nest JS with Prisma and Postgres. The site is online, but its booking service does not always answer, so the cars may not load.",
    next: ["carsgoo-how", "scenecoding"],
  },
  {
    ...pathfinding,
    id: "pathfinding",
    question: "What is the Pathfinding Visualizer?",
    asks: [...what("pathfinding"), "algorithm visualizer", "maze app", "maze", "dijkstra", "a star search", "search algorithms", "breadth first depth first"],
    text: "It shows how search algorithms think. You draw walls or generate a maze, then watch Dijkstra, A star, breadth-first or depth-first search look for a route.",
    next: ["pathfinding-how", "pathfinding-stack"],
  },
  {
    ...pathfinding,
    id: "pathfinding-how",
    question: "How does the Pathfinding Visualizer work?",
    asks: [...how("pathfinding"), ...hard("pathfinding"), "maze app mechanism", "how does the maze get solved"],
    text: "The solver returns the cells in the order it explored them, plus the final route, and the page plays them back. The hard part was always giving an answer, so if the server fails, the browser solves the maze itself.",
    next: ["pathfinding-stack", "orrery-how"],
  },
  {
    ...pathfinding,
    id: "pathfinding-stack",
    question: "What is the Pathfinding Visualizer built with?",
    asks: [...stack("pathfinding"), ...status("pathfinding"), "java backend project"],
    text: "It is a Next JS and TypeScript app with a second solver in Java and Spring Boot. The live demo runs the TypeScript solver, and the code is on GitHub.",
    next: ["pathfinding-how", "skills"],
  },
  {
    ...learnscope,
    id: "learnscope",
    question: "What is LearnScope?",
    asks: [...what("learnscope"), "student app", "peer learning", "app for college students", "students helping students"],
    text: "LearnScope is a place for college students to ask questions, answer each other and ask for a live call. Helping others earns points.",
    next: ["learnscope-how", "learnscope-stack"],
  },
  {
    ...learnscope,
    id: "learnscope-how",
    question: "What was hard about LearnScope?",
    asks: [...how("learnscope"), ...hard("learnscope"), "how do points mechanism in learnscope"],
    text: "The hard part was two clicks at the same moment. An answer can only be accepted while the question is still unsolved, so the points are given once. The same input rules run in the browser and on the server.",
    next: ["learnscope-stack", "carsgoo-how"],
  },
  {
    ...learnscope,
    id: "learnscope-stack",
    question: "What is LearnScope built with?",
    asks: [...stack("learnscope"), ...status("learnscope")],
    text: "It is one TypeScript app with React, Express and Postgres. An AI agent from Replit made the first scaffold, and every commit after that is by Tanish. The demo is online, and the first visit can take a minute.",
    next: ["learnscope-how", "projects"],
  },
  {
    ...logoMaker,
    id: "logo-maker",
    question: "What is the logo maker?",
    asks: [...what("logomaker"), ...status("logomaker"), "agent skill", "skill that designs logos", "make a logo"],
    text: "It is an open-source skill for AI agents. You describe a company in plain words and the agent draws three logo concepts. You pick one, and it makes the full set and a small brand sheet.",
    next: ["logo-maker-how", "music"],
  },
  {
    ...logoMaker,
    id: "logo-maker-how",
    question: "How does the logo maker work?",
    asks: [...how("logomaker"), ...hard("logomaker"), ...stack("logomaker")],
    text: "The whole skill is one text file of steps, with no program behind it. The agent writes a short brief, draws three different kinds of logo, then looks at its own work and fixes problems before showing anyone.",
    next: ["open-source", "agents"],
  },
  {
    ...orrery,
    id: "orrery",
    question: "What is Orrery?",
    asks: [...what("orrery"), ...status("orrery"), "game", "comet game", "planets game", "can i play a game", "browser game"],
    text: "Orrery is a browser game with one control. You let a comet go at the right moment, and the next planet catches it. You can play it on this site.",
    next: ["orrery-how", "projects"],
  },
  {
    ...orrery,
    id: "orrery-how",
    question: "How was Orrery made?",
    asks: [...how("orrery"), ...hard("orrery"), ...stack("orrery"), "how are the planets drawn"],
    text: "Tanish wrote it in plain JavaScript on a canvas, with no framework. The planets are not pictures. The page makes nine kinds of stone from noise when it opens, and a test plays fifty games to check the planets can be reached.",
    next: ["pathfinding", "site"],
  },
  {
    ...dot,
    id: "dot",
    question: "What is the Dot chatbot?",
    asks: [...what("dotbot"), ...status("dotbot"), "chatbot", "gemini chatbot", "google chatbot"],
    text: "Dot is a small chatbot on Google's Gemini, written in plain JavaScript with no packages. Answers appear as they are written, and you can stop one halfway. It is online, and the code is on GitHub.",
    next: ["dot-how", "backpac"],
  },
  {
    ...dot,
    id: "dot-how",
    question: "How does the Dot chatbot work?",
    asks: [...how("dotbot"), ...hard("dotbot"), ...stack("dotbot"), "chatbot mechanism", "how does dotbot stream answers"],
    text: "One server file checks the messages, calls Gemini and streams the text back, so the key stays on the server. The hard part was reading a stream that can be cut in the middle of a line.",
    next: ["skills-ai", "projects"],
  },
  {
    ...safenest,
    id: "safenest",
    question: "What is SafeNest?",
    asks: [...what("safenest"), ...status("safenest"), "newborn safety", "baby safety", "hospital dashboard", "hospital project"],
    text: "SafeNest is a newborn safety system with cards and Bluetooth bands that won second place at Technothon 2025. Tanish built the hospital dashboard, which is a prototype on sample data.",
    next: ["safenest-how", "achievements"],
  },
  {
    ...safenest,
    id: "safenest-how",
    question: "How does the SafeNest dashboard work?",
    asks: [...how("safenest"), ...hard("safenest"), ...stack("safenest"), "bluetooth band alert"],
    text: "It is a React app that works out beds and charts from one list of patients, so they always agree. A second version connects to a real Bluetooth band from the browser, and shows a red alert if the band disconnects.",
    next: ["achievements", "projects"],
  },
];
