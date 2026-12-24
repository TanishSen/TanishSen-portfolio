import { DRIBBBLE_URL, GITHUB_URL } from "@/lib/constants";
import type { Note } from "./note";

const ABOUT = { label: "About", href: "/#about" };
const SKILLS = { label: "Skills", href: "/#skills" };
const EXPERIENCE = { label: "Experience", href: "/#experience" };
const CONTACT = { label: "Contact", href: "/#contact" };

const knows = (...names: string[]) => names.flatMap((n) => [n, `does tanish know ${n}`, `experience with ${n}`]);

export const aboutNotes: Note[] = [
  {
    id: "who",
    question: "Who is Tanish?",
    asks: ["tanish", "who is this tanish person", "introduce tanish", "tell me about tanish", "what does tanish do", "who made this site", "whose portfolio is this", "tanish background summary", "what kind of engineer is tanish", "tanish role title", "tanish elevator pitch", "is tanish an engineer", "intro to tanish"],
    text: "Tanish Sen is a full stack and AI engineer. They build AI agents and the apps people use them through, and they work at Rezolve AI.",
    source: ABOUT,
    next: ["agents", "shift"],
  },
  {
    id: "shift",
    question: "How did Tanish move into agents?",
    asks: ["move from frontend to agents", "why did tanish switch to agents", "journey", "career path change", "how did tanish start", "did tanish start in frontend", "how did tanish get into ai", "what is tanish learning", "going from fullstack to ai agents", "from design to agents"],
    text: "Tanish started out in design, then worked as a frontend developer, then full stack. Their newest projects are AI agents, built with tools like LangGraph, LangChain and Claude.",
    source: ABOUT,
    next: ["skills-ai", "agents"],
  },
  {
    id: "skills",
    question: "What are Tanish's skills?",
    asks: [
      "skills", "frontend", "backend", "frontend framework", "programming languages", "which languages does tanish write", "which languages does tanish code in", "tanish techstack", "what is tanish good at", "frontend skills", "backend skills", "is tanish a backend developer", "is tanish a frontend developer", "databases", "is tanish fullstack", "strengths",
      ...knows("typescript", "javascript", "python", "java", "dart", "c", "sql", "react", "nextjs", "tailwind", "flutter", "react native", "threejs", "nodejs", "rest api", "nestjs", "express", "fastapi", "spring boot", "postgres", "prisma", "mongodb", "docker"),
    ],
    text: "Tanish writes TypeScript, JavaScript, Python, Java, Dart and C. For screens they use React, Next JS and Flutter, and for the backend Node, Nest JS, FastAPI and Spring Boot. Postgres, Prisma, MongoDB, Docker and Figma are in the kit too.",
    source: SKILLS,
    next: ["skills-ai", "experience"],
  },
  {
    id: "skills-ai",
    question: "Which agent tools does Tanish use?",
    asks: ["ai skills", "agent frameworks", "llm framework", "voice skills", "how does tanish build agents", "ai techstack", "agent techstack", "what does tanish use for voice", "which ai models does tanish use", "which llm", "language models", "favourite model", ...knows("langgraph", "langchain", "deep agents", "mcp", "model context protocol", "livekit", "pipecat", "prompt engineering", "gemini", "claude")],
    text: "For agents, Tanish uses LangGraph, LangChain and Deep Agents, models like Claude and Gemini, and MCP to connect tools. For live voice they use LiveKit and Pipecat.",
    source: SKILLS,
    next: ["agents", "voice-work"],
  },
  {
    id: "music",
    question: "Why is there so much music here?",
    asks: ["music", "did tanish study design", "hobbies", "interests outside work", "what inspires tanish", "free time", "music theme", "listen to music", "vinyl", "philosophy", "films", "what does tanish care about", "record sleeve"],
    text: "Tanish started out in design, and music and films are where a lot of their inspiration comes from. They think of a good product as a symphony, where every part has to play together. Press the record on the home page to hear some.",
    source: ABOUT,
    next: ["site", "who"],
  },
  {
    id: "design",
    question: "Does Tanish do design?",
    asks: ["design", "is tanish a designer", "design background", "design skills", "design work", "figma", "ui design", "ux", "interface design", "graphics", "graphic design", "logo design", "logos", "photo editing", "video editing", "editing", "branding", "wireframes", "prototypes", "illustration"],
    text: "Yes. Tanish started out in design. They draw interfaces in Figma before building them, and also do graphics, logos and editing. A few designs are on their Dribbble, such as a poem library and a landing page.",
    source: { label: "Dribbble", href: DRIBBBLE_URL },
    next: ["logo-maker", "music"],
  },
  {
    id: "mobile",
    question: "Does Tanish build mobile apps?",
    asks: ["mobile apps", "phone apps", "can tanish do mobile apps", "app developer", "flutter apps", "react native apps", "hydrosync", "seethrough"],
    text: "Yes. BackPAC is a Flutter app. In React Native they made HydroSync, which switches a motor over Bluetooth and warns about rain, and an image recognition app for Smart India Hackathon.",
    source: { label: "GitHub", href: GITHUB_URL },
    next: ["backpac", "hardware"],
  },
  {
    id: "hardware",
    question: "Has Tanish worked with hardware?",
    asks: ["hardware", "iot", "electronics", "embedded", "arduino", "esp32", "bluetooth", "sensors", "wearable", "camera recorder", "computer vision", "yolo", "object detection"],
    text: "Yes, a few times. SafeNest reads Bluetooth bands, and Cardiogram is a wearable heart monitor. They also made a recorder for a small camera board, with a script that finds objects in the pictures.",
    source: { label: "GitHub", href: GITHUB_URL },
    next: ["cardiogram", "safenest"],
  },
  {
    id: "education",
    question: "What did Tanish study?",
    asks: ["education", "degree", "college", "university", "where did tanish study", "btech", "school", "computer science degree", "is tanish a student", "when did tanish graduate", "techno india", "qualification"],
    text: "Tanish studied computer science and engineering with AI at Techno India University in West Bengal, from 2022 to 2026. The degree is a Bachelor of Technology.",
    source: EXPERIENCE,
    next: ["achievements", "experience"],
  },
  {
    id: "achievements",
    question: "What has Tanish won?",
    asks: ["achievements", "awards", "hackathons", "prizes", "did tanish win anything", "technothon", "smart india hackathon", "competitions", "accomplishments", "most proud of"],
    text: "Tanish won second place at Technothon 2025 with SafeNest, a newborn safety system. Cardiogram, a wearable heart monitor, came sixth of more than eighty teams at TechSprint, and Seeed Studio shared it. In 2024 they were selected at national level in Smart India Hackathon.",
    source: EXPERIENCE,
    next: ["cardiogram", "stories"],
  },
  {
    id: "stories",
    question: "Can I see everything about Tanish?",
    asks: ["stories", "hackathon stories", "hackathon photos", "all about tanish", "timeline", "what has tanish done so far"],
    text: "Tanish came to code through design, then built apps, and now builds AI agents. One page on this site holds all of it: the jobs, the hackathons with their photos, and everything they make.",
    source: { label: "Stories", href: "/stories" },
    next: ["cardiogram", "experience"],
  },
  {
    id: "contact",
    question: "How can I get in touch?",
    asks: ["contact", "email", "how do i contact tanish", "reach tanish", "email address", "send a message", "linkedin", "dribbble", "social media profiles", "socials", "can i write to tanish", "book a call with tanish", "connect with tanish"],
    text: "Email works best. The address is contact at tanishsen dot com. The contact section also links to LinkedIn, GitHub and Dribbble.",
    source: CONTACT,
    next: ["who", "projects"],
  },
  {
    id: "availability",
    question: "Is Tanish open to work?",
    asks: ["available for hire", "hire tanish", "can i hire tanish", "looking for a job", "looking for new role", "available for freelance work", "take on freelance project", "job offer", "we are hiring", "i have a role for tanish", "work with tanish", "collaborate", "is tanish free for a project"],
    text: "My notes don't say whether Tanish is open to new work right now. The best way to find out is to ask by email, at contact at tanishsen dot com.",
    source: CONTACT,
    next: ["experience", "skills"],
  },
];
