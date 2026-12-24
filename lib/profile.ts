import { DRIBBBLE_URL } from "./constants";

/**
 * More about me than the pages show, for the assistant. Collected from my GitHub, my resume and my Dribbble in
 * December 2026. Everybody can read this file, so: no phone number, no grades, no client names.
 */

export const design = [
  "I started out in design. I draw interfaces in Figma before I build them, and I also do graphics, logos and editing.",
  "Some of it is on my Dribbble: Poem Library, a dark web app for reading poems, a landing page about nature, a blog page, and a video with a wordmark.",
  "At Carbon Crunch I designed more than 15 pages, and at Celebal Technologies I designed prototypes with other teams.",
  "I made logo-maker, a skill that lets an AI agent draw logo concepts and a small brand sheet. I also designed the game Orrery and this site's studio and voice orb.",
];

interface Repository {
  name: string;
  about: string;
}

/** Public code that has no page on this site. Newest first. */
export const repositories: Repository[] = [
  {
    name: "ESP32 camera recorder",
    about:
      "Records video from an ESP32 camera board with Python, Node.js or the browser. It has the code for the board, tests, and a script that finds objects with YOLO.",
  },
  { name: "SchoolDirectory", about: "A directory of schools with photo upload, in React, Express and MySQL." },
  {
    name: "Advanced Parking Management System",
    about:
      "A parking app in Flask and SQLite with views for drivers and admins. A lock keeps two people from booking the same spot. It has tests and CI.",
  },
  { name: "A star visualizer", about: "My first pathfinding visualizer, with the search in Python and Flask and the page in React." },
  { name: "Technothon", about: "The website of the Technothon event, in React and Tailwind with shader and scroll animations." },
  {
    name: "Cardiogram Web",
    about:
      "The React web view of Cardiogram, a wearable heart monitor from a hackathon. It shows sample data. The team's version stored its sessions in Supabase.",
  },
  { name: "BLE Distance Calculator", about: "A page that estimates how far a Bluetooth device is from its signal strength." },
  { name: "HydroSync", about: "A React Native app that switches a servo motor over Bluetooth and shows a warning when it rains." },
  { name: "SeeThrough", about: "Early React Native screens for asking a question about a photo. It is not finished." },
  {
    name: "Smaller practice projects",
    about:
      "A weather page, an image search, a text to speech page, to-do lists, rock paper scissors against a cat, a login page, a profile card, and Java exercises.",
  },
];

export const mobile = [
  "Flutter: BackPAC, with live voice calls and a trip history.",
  "React Native: HydroSync and SeeThrough. InSight, the team's app for Smart India Hackathon 2024, is React Native too.",
];

/** What my skills are based on, where the skills list alone does not say it. */
export const alsoUsed = [
  "Flask",
  "MySQL",
  "SQLite",
  "Supabase",
  "Zod",
  "Playwright",
  "ESLint",
  "Render",
  "Cloudinary",
  "Arduino C++ for an ESP32 board",
];

export const coursework = [
  "data structures",
  "algorithms",
  "system design",
  "object-oriented programming",
  "databases",
  "computer networks",
  "artificial intelligence",
];

interface Craft {
  name: string;
  text: string;
  links: { label: string; href: string }[];
}

/** Everything I make, in the order I would tell it. Each has something you can open. */
export const crafts: Craft[] = [
  {
    name: "AI agents",
    text: "Research, travel and sales agents with LangGraph, LangChain and Deep Agents. They work in parallel, use tools, and stop for a person where that matters.",
    links: [
      { label: "BackPAC", href: "/work/backpac" },
      { label: "Deep research agent", href: "/work/deep-research" },
      { label: "Groundwork", href: "/work/groundwork" },
    ],
  },
  {
    name: "Voice",
    text: "Agents you talk to, on calls and in apps, with LiveKit and Pipecat. The orb on this site listens and speaks too.",
    links: [{ label: "BackPAC", href: "/work/backpac" }],
  },
  {
    name: "Front end",
    text: "React, Next.js and TypeScript, from dashboards and component libraries to pages that move like this one.",
    links: [
      { label: "Studio", href: "/studio" },
      { label: "Pathfinding visualizer", href: "/work/pathfinding" },
    ],
  },
  {
    name: "Back end",
    text: "APIs and data with NestJS, FastAPI, Express, Spring Boot and Flask, on PostgreSQL, MySQL and MongoDB.",
    links: [{ label: "Carsgoo", href: "/work/carsgoo" }],
  },
  {
    name: "Mobile apps",
    text: "Flutter for BackPAC. React Native for HydroSync, which switches a motor over Bluetooth, and for InSight, our Smart India Hackathon entry.",
    links: [
      { label: "BackPAC", href: "/work/backpac" },
      { label: "InSight", href: "/stories/insight" },
    ],
  },
  {
    name: "UI design",
    text: "I started out here. I draw interfaces in Figma before I build them.",
    links: [{ label: "Dribbble", href: DRIBBBLE_URL }],
  },
  {
    name: "Logos, graphics and editing",
    text: "Logos, graphics, photo and video editing. I also taught an AI agent to draw logo concepts with a small brand sheet.",
    links: [{ label: "Logo maker", href: "/work/logo-maker" }],
  },
  {
    name: "Hardware",
    text: "A wearable ECG, Bluetooth bands for a hospital, and a recorder for a small camera board that finds objects in its pictures.",
    links: [
      { label: "Cardiogram", href: "/stories/cardiogram" },
      { label: "SafeNest", href: "/stories/technothon" },
    ],
  },
  {
    name: "A game",
    text: "Orrery: one tap lets a comet go, and you catch it with the next planet.",
    links: [{ label: "Orrery", href: "/work/orrery" }],
  },
];

/** What happened beside the jobs. The year is when it was, newest first. */
export const milestones = [
  { when: "2025", what: "2nd place at Technothon with SafeNest" },
  { when: "May 2025", what: "6th of more than 80 teams at TechSprint with Cardiogram" },
  { when: "Sep 2024", what: "Selected at national level in Smart India Hackathon with InSight" },
  { when: "2022 to 2026", what: "B.Tech in Computer Science and Engineering (AI), Techno India University" },
];
