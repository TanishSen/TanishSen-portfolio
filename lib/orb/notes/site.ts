import { GITHUB_URL } from "@/lib/constants";
import type { Note } from "./note";

export const siteNotes: Note[] = [
  {
    id: "agents",
    question: "What does Tanish build?",
    asks: ["agents", "ai agents", "ai", "which agents has tanish built", "agent projects", "tell me about the agents", "best agent work", "ai projects", "what ai has tanish made", "agentic work", "ai work", "multi agent systems", "difference between backpac and groundwork", "compare backpac groundwork deepresearch", "autonomous agents", "latest project", "newest project", "recent project", "main project", "most impressive project"],
    text: "Tanish builds AI agents and the products around them. The main ones are a deep research agent that checks its citations, BackPAC, a travel planner you talk to, and Groundwork, which researches companies and shows its sources.",
    source: { label: "Agents", href: "/#agents" },
    next: ["deep-research", "backpac"],
  },
  {
    id: "projects",
    question: "Which projects can I look at?",
    asks: ["projects", "list the projects", "personal projects", "side projects", "what else has tanish made", "portfolio", "all projects", "other projects", "best project", "best thing you have built", "favourite project", "apps tanish made", "what should i look at first"],
    text: "The agent projects are the deep research agent, BackPAC and Groundwork. There is also Carsgoo for car rental, a pathfinding visualizer, LearnScope for students, a logo maker skill, SafeNest, and a small game called Orrery.",
    source: { label: "Projects", href: "/#projects" },
    next: ["backpac", "orrery"],
  },
  {
    id: "open-source",
    question: "Is Tanish's code open?",
    asks: ["opensource", "code", "github", "where is the code", "github profile", "public repos", "can i see the code", "is it opensource", "which projects are opensource", "source code"],
    text: "Most of Tanish's code is open. BackPAC, Carsgoo, Orrery and the smaller projects are public on GitHub, and so is this site. Groundwork is private apart from one adapter, and the work for Rezolve AI is private.",
    source: { label: "Projects", href: "/#projects" },
    next: ["logo-maker", "groundwork"],
  },
  {
    id: "more-code",
    question: "What other code has Tanish written?",
    asks: ["other repos", "smaller projects", "small projects", "practice projects", "older projects", "early projects", "parking system", "school directory", "technothon website", "first projects"],
    text: "Beyond the projects on this site there is a parking system in Flask that can't be booked twice, a school directory in React and MySQL, the website of the Technothon event, and small practice apps and Java exercises.",
    source: { label: "GitHub", href: GITHUB_URL },
    next: ["open-source", "hardware"],
  },
  {
    id: "studio",
    question: "What is the studio?",
    asks: ["studio", "flow studio", "flow", "flow editor", "flow graphs", "what are the graphs", "can i build my own flow", "draw an agent flow", "node editor", "play a flow", "edit the flows", "flow maps on this site", "make a graph", "can i play with the flows", "how do i make a flow"],
    text: "The studio is a page on this site where you can draw your own agent flow, or start from one of Tanish's. You can play a practice request through it, and copy the graph as LangGraph code.",
    source: { label: "Studio", href: "/studio" },
    next: ["agents", "site"],
  },
  {
    id: "site",
    question: "What is this site built with?",
    asks: ["this site", "site techstack", "website techstack", "how was this site built", "who coded this site", "portfolio techstack", "animations techstack", "site animations", "did tanish design this site", "is this a template", "who designed this site", "where is this site hosted"],
    text: "It runs on Next JS, React, TypeScript and Tailwind, with Motion and GSAP for the movement. The layout started from another developer's music-themed portfolio, and Tanish has kept building on it.",
    source: { label: "Home page", href: "/" },
    next: ["studio", "assistant"],
  },
  {
    id: "assistant",
    question: "Are you a real person?",
    asks: ["are you real", "are you an ai", "are you a bot", "are you tanish", "am i talking to tanish", "who are you", "what are you", "how do you work", "what can you do", "what are you able to do", "what can i ask", "what can i ask you", "what do you know", "help", "is this an ai", "where do your answers come from", "answers", "are you chatgpt", "which model are you", "how does this orb work", "how does this assistant work", "what is your name", "orb", "can i trust you", "is this the real voice of tanish", "whose voice is this"],
    text: "I'm the assistant on Tanish's site, not a person and not Tanish, and my voice is made by a computer. I answer from notes about their work, sometimes with Claude, an AI, and I can open the pages I talk about.",
    source: { label: "Home page", href: "/" },
    next: ["who", "site"],
  },
];
