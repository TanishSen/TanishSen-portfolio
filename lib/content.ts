export interface Job {
  period: string;
  role: string;
  kind: string;
  company: string;
  points: string[];
  tags: string[];
}

export interface Project {
  title: string;
  /** Its page under /work. */
  slug?: string;
  tagline: string;
  description: string;
  image: string;
  tags: string[];
  live?: string;
  code?: string;
}

/** Newest first. The points say what the work was and how it was built, never a client's or a project's name. */
export const jobs: Job[] = [
  {
    period: "JAN 2026 - PRESENT",
    role: "Full Stack Developer",
    kind: "Full time",
    company: "Rezolve Ai",
    points: [
      "Main contributor to the front end of a platform where teams build voice AI agents by describing them. Built its visual flow editor, live test calls, and the studios for voices, avatars and knowledge, with React, TypeScript, React Flow and LiveKit.",
      "Worked on the same platform's agent runtime and APIs in Python, with LangGraph, Pipecat and FastAPI. Added checkout by voice on phone calls, live store catalogues, and saves that can't overwrite a newer edit.",
      "Built a deep research agent on my own with LangGraph, LangChain and Deep Agents. Parallel researchers read the sources, and each cited claim is checked against its source.",
      "Built the web app for a retailer's AI try-on that opens from a chat link. Shoppers use their own photo to see whole outfits on themselves, then pay and track the order. Made with Next.js, TypeScript, TanStack Query and Zustand, on a Django API.",
      "Main front-end developer of a hotel's voice concierge in React. Guests talk to an avatar to pick rooms, food, cabs and trains, while cards and a cart update live. It runs on LiveKit, with LangGraph and Pipecat agents behind it.",
      "Main developer of an eyewear shopping app with booking by voice, a stylist chat, and live camera try-on in Three.js and MediaPipe. Also built much of its FastAPI back end and joined its agents on one live call.",
      "Main contributor to the front end of an audit console for agent activity, with a 3D ledger in Three.js.",
    ],
    tags: ["LangGraph", "LangChain", "Deep Agents", "Pipecat", "LiveKit", "FastAPI", "React", "Next.js", "TypeScript", "Three.js"],
  },
  {
    period: "AUG 2025 - DEC 2025",
    role: "Full Stack Developer",
    kind: "Full time",
    company: "SceneCoding, Bangalore",
    points: [
      "Designed and developed full-stack applications with React, Next.js, NestJS, Express, PostgreSQL and MongoDB, with a focus on performance and maintainability.",
      "Built and deployed REST APIs, integrated third-party services, and improved reliability through testing and CI/CD.",
      "Worked directly with clients to gather requirements and deliver tailored solutions.",
    ],
    tags: ["React", "NestJS", "PostgreSQL", "MongoDB", "CI/CD"],
  },
  {
    period: "JUN 2025 - JUL 2025",
    role: "React Developer",
    kind: "Intern",
    company: "Celebal Technologies, Remote",
    points: [
      "Built React components for an AI-powered analytics dashboard with real-time data from REST APIs, making data interaction 40% faster and cutting load time by 30%.",
      "Designed prototypes with cross-functional teams.",
    ],
    tags: ["React", "REST APIs", "Data visualisation"],
  },
  {
    period: "MAR 2025 - MAY 2025",
    role: "Frontend Developer",
    kind: "Intern",
    company: "Carbon Crunch (backed by IIML-EIC), Remote",
    points: [
      "Designed 15+ SEO-optimised pages following SEBI's BRSR guidelines.",
      "Built dashboards and 20+ reusable React and Tailwind components, halving development time.",
      "Led API integration, documented it, and reduced load time by 30%.",
    ],
    tags: ["React", "Next.js", "Tailwind CSS", "SEO"],
  },
  {
    period: "FEB 2024 - APR 2024",
    role: "Freelance Developer",
    kind: "Freelance",
    company: "Step to Success",
    points: [
      "Delivered responsive websites and web applications for clients, from requirements to feedback and launch.",
    ],
    tags: ["Web design", "Frontend"],
  },
  {
    period: "JUL 2023 - SEP 2023",
    role: "Freelance Developer",
    kind: "Freelance",
    company: "AyasyaEco",
    points: ["Built custom websites as the frontend developer, managing the whole frontend process."],
    tags: ["Frontend"],
  },
];

/** Strongest first. */
export const projects: Project[] = [
  {
    title: "BackPAC",
    slug: "backpac",
    tagline: "A travel planner you talk to",
    description:
      "Tell the app where you want to go and it plans the trip out loud. A LangGraph orchestrator hands each request to a train, flight or hotel agent, all in one live voice call. I built the Flutter app, the FastAPI backend and the agents.",
    image: "/projects/backpac.webp",
    tags: ["Flutter", "LangGraph", "Pipecat", "LiveKit", "FastAPI", "RevenueCat"],
    code: "https://github.com/TanishSen/BackPAC-Fe",
  },
  {
    title: "Carsgoo",
    slug: "carsgoo",
    tagline: "Chauffeur-driven luxury car rental",
    description:
      "Browse cars across eight Indian cities, get a price from the published tariff and book. Customers, workers and admins each get their own dashboard, backed by a NestJS API with role-based access.",
    image: "/projects/carsgoo.webp",
    tags: ["React", "NestJS", "PostgreSQL", "Prisma", "JWT"],
    live: "https://carsgoo-frontend.vercel.app",
    code: "https://github.com/TanishSen/Carsgoo-Frontend",
  },
  {
    title: "Pathfinding Visualizer",
    slug: "pathfinding",
    tagline: "See how search algorithms think",
    description:
      "Draw walls or generate a maze, then watch BFS, DFS, Dijkstra and A* explore the grid step by step and compare what each one costs.",
    image: "/projects/pathfinding.webp",
    tags: ["Next.js", "Java", "Spring Boot", "TypeScript"],
    live: "https://pathfinding-visualizer-tanish.vercel.app",
    code: "https://github.com/TanishSen/Pathfinding-Visualizer",
  },
  {
    title: "LearnScope",
    slug: "learnscope",
    tagline: "Peer-to-peer learning for college students",
    description:
      "Students ask questions, answer each other, and get help on a call. A full-stack TypeScript app whose API tests run against both PostgreSQL and an in-memory store.",
    image: "/projects/learnscope.webp",
    tags: ["React", "TypeScript", "Express", "PostgreSQL"],
    live: "https://learn-scope.onrender.com",
    code: "https://github.com/TanishSen/Learn-Scope",
  },
  {
    title: "logo-maker",
    slug: "logo-maker",
    tagline: "An agent skill that designs logos",
    description:
      "Describe a company in plain words and get three SVG logo concepts, a preview page, a full set of variations and a small brand sheet. Open source.",
    image: "/projects/logo-maker.webp",
    tags: ["AI agents", "SVG", "Open source"],
    code: "https://github.com/TanishSen/logo-maker-skill",
  },
  {
    title: ".doT",
    slug: "dot",
    tagline: "AI chatbot",
    description:
      "A chatbot on Google's Gemini API in plain JavaScript, with no dependencies. Answers stream in as they are written, and the key stays on the server.",
    image: "/projects/dot.webp",
    tags: ["JavaScript", "Node.js", "Gemini API"],
    live: "https://dot-ten.vercel.app",
    code: "https://github.com/TanishSen/.doT",
  },
];

export const skills = {
  Languages: "TypeScript • JavaScript • Python • Java • Dart • C • SQL",
  Frontend: "React • Next.js • Tailwind CSS • shadcn/ui • Framer Motion • Three.js • Flutter • React Native",
  Backend: "Node.js • NestJS • Express • FastAPI • Spring Boot • REST APIs",
  "AI & Voice": "LangGraph • LangChain • Deep Agents • Prompt engineering • MCP • LiveKit • Pipecat • Gemini API",
  Data: "PostgreSQL • MongoDB • Prisma • Drizzle",
  "Design & Tools": "Figma • Git • Docker • GitHub Actions • Vitest • Postman • Vercel",
} as const;

export const achievements = [
  {
    title: "2nd place, Technothon 2025",
    detail: "SafeNest: an RFID and BLE newborn-safety system with a live hospital dashboard.",
  },
  {
    title: "Finalist, Grafest Tech-Sprint",
    detail: "Cardiogram: a wearable ECG monitor with real-time tracking and alerts.",
  },
  {
    title: "Smart India Hackathon 2024",
    detail: "Selected at national level; built an AI image recognition app with React Native.",
  },
  {
    title: "B.Tech, Computer Science and Engineering (AI)",
    detail: "Techno India University, West Bengal, 2022 - 2026.",
  },
];
