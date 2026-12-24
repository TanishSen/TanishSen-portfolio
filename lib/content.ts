/** One thing I did. The lead names it when a job has many. */
export interface Point {
  lead?: string;
  text: string;
}

export interface Job {
  period: string;
  role: string;
  kind: string;
  company: string;
  place?: string;
  points: Point[];
  tags: string[];
}

/** Newest first. The points say what the work was and how it was built, never a client's or a project's name. */
export const jobs: Job[] = [
  {
    period: "Jan 2026 to now",
    role: "Full Stack Developer",
    kind: "Full time",
    company: "Rezolve Ai",
    points: [
      {
        lead: "Voice agent platform, front end",
        text: "Main contributor to the front end of a platform where teams build voice AI agents by describing them. Built its visual flow editor, live test calls, and the studios for voices, avatars and knowledge, with React, TypeScript, React Flow and LiveKit.",
      },
      {
        lead: "Voice agent platform, runtime and APIs",
        text: "Worked on the same platform's agent runtime and APIs in Python, with LangGraph, Pipecat and FastAPI. Added checkout by voice on phone calls, live store catalogues, and saves that can't overwrite a newer edit.",
      },
      {
        lead: "Deep research agent",
        text: "Built a deep research agent on my own with LangGraph, LangChain and Deep Agents. Parallel researchers read the sources, and each cited claim is checked against its source.",
      },
      {
        lead: "AI try-on",
        text: "Built the web app for a retailer's AI try-on that opens from a chat link. Shoppers use their own photo to see whole outfits on themselves, then pay and track the order. Made with Next.js, TypeScript, TanStack Query and Zustand, on a Django API.",
      },
      {
        lead: "Hotel voice concierge",
        text: "Main front-end developer of a hotel's voice concierge in React. Guests talk to an avatar to pick rooms, food, cabs and trains, while cards and a cart update live. It runs on LiveKit, with LangGraph and Pipecat agents behind it.",
      },
      {
        lead: "Eyewear shopping app",
        text: "Main developer of an eyewear shopping app with booking by voice, a stylist chat, and live camera try-on in Three.js and MediaPipe. Also built much of its FastAPI back end and joined its agents on one live call.",
      },
      {
        lead: "Audit console",
        text: "Main contributor to the front end of an audit console for agent activity, with a 3D ledger in Three.js.",
      },
    ],
    tags: ["LangGraph", "LangChain", "Deep Agents", "Pipecat", "LiveKit", "FastAPI", "React", "Next.js", "TypeScript", "Three.js"],
  },
  {
    period: "Aug to Dec 2025",
    role: "Full Stack Developer",
    kind: "Full time",
    company: "SceneCoding",
    place: "Bangalore",
    points: [
      {
        text: "Designed and developed full-stack applications with React, Next.js, NestJS, Express, PostgreSQL and MongoDB, with a focus on performance and maintainability.",
      },
      {
        text: "Built and deployed REST APIs, integrated third-party services, and improved reliability through testing and CI/CD.",
      },
      {
        text: "Worked directly with clients to gather requirements and deliver tailored solutions.",
      },
    ],
    tags: ["React", "NestJS", "PostgreSQL", "MongoDB", "CI/CD"],
  },
  {
    period: "Jun to Jul 2025",
    role: "React Developer",
    kind: "Intern",
    company: "Celebal Technologies",
    place: "Remote",
    points: [
      {
        text: "Built React components for an AI-powered analytics dashboard with real-time data from REST APIs, making data interaction 40% faster and cutting load time by 30%.",
      },
      { text: "Designed prototypes with cross-functional teams." },
    ],
    tags: ["React", "REST APIs", "Data visualisation"],
  },
  {
    period: "Mar to May 2025",
    role: "Frontend Developer",
    kind: "Intern",
    company: "Carbon Crunch",
    place: "Remote, backed by IIML-EIC",
    points: [
      {
        text: "Designed 15+ SEO-optimised pages following SEBI's BRSR guidelines.",
      },
      {
        text: "Built dashboards and 20+ reusable React and Tailwind components, halving development time.",
      },
      {
        text: "Led API integration, documented it, and reduced load time by 30%.",
      },
    ],
    tags: ["React", "Next.js", "Tailwind CSS", "SEO"],
  },
  {
    period: "Feb to Apr 2024",
    role: "Freelance Developer",
    kind: "Freelance",
    company: "Step to Success",
    points: [
      {
        text: "Delivered responsive websites and web applications for clients, from requirements to feedback and launch.",
      },
    ],
    tags: ["Web design", "Frontend"],
  },
  {
    period: "Jul to Sep 2023",
    role: "Freelance Developer",
    kind: "Freelance",
    company: "AyasyaEco",
    points: [
      {
        text: "Built custom websites as the frontend developer, managing the whole frontend process.",
      },
    ],
    tags: ["Frontend"],
  },
];

/** The projects in the crate on the home page, strongest first. The rest are in the list under it. */
export const crate = ["backpac", "carsgoo", "pathfinding", "learnscope"];

export const skills = {
  Languages: ["TypeScript", "JavaScript", "Python", "Java", "Dart", "C", "SQL"],
  Frontend: ["React", "Next.js", "Tailwind CSS", "shadcn/ui", "Framer Motion", "Three.js", "Flutter", "React Native"],
  Backend: ["Node.js", "NestJS", "Express", "FastAPI", "Spring Boot", "REST APIs"],
  "AI & Voice": ["LangGraph", "LangChain", "Deep Agents", "Prompt engineering", "MCP", "LiveKit", "Pipecat", "Gemini API"],
  Data: ["PostgreSQL", "MongoDB", "Prisma", "Drizzle"],
  "Design & Tools": ["Figma", "Git", "Docker", "GitHub Actions", "Vitest", "Postman", "Vercel"],
} satisfies Record<string, string[]>;

interface Achievement {
  title: string;
  detail: string;
  /** The story behind it. */
  href?: string;
}

export const achievements: Achievement[] = [
  {
    title: "Shared by Seeed Studio, 2025",
    detail: "Cardiogram: a wearable ECG monitor, 6th of more than 80 teams at TechSprint. Upside Down Labs wrote about it too.",
    href: "/stories/cardiogram",
  },
  {
    title: "2nd place, Technothon 2025",
    detail: "SafeNest: an RFID and BLE newborn-safety system with a live hospital dashboard.",
    href: "/stories/technothon",
  },
  {
    title: "Smart India Hackathon 2024",
    detail: "InSight: our team's app that describes pictures to people who cannot see them. Selected at national level.",
    href: "/stories/insight",
  },
  {
    title: "B.Tech, Computer Science and Engineering (AI)",
    detail: "Techno India University, West Bengal, 2022 to 2026.",
  },
];

/** How I work, in the order it happens. */
export const approach = [
  {
    title: "Untangle the problem",
    text: "I break a hard problem into pieces small enough to understand, build and test one at a time.",
  },
  {
    title: "Draw it",
    text: "I started out in design. How a screen looks and feels is settled early, while changing it is still cheap.",
  },
  {
    title: "Build the parts to fit",
    text: "The interface, the API and the AI behind it have to play together. I work across all three, so they do.",
  },
  {
    title: "Tune the details",
    text: "Then the small things, until it is fast, dependable and a pleasure to use.",
  },
];
