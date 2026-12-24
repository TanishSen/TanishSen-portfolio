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
  { name: "ESP32 camera recorder", about: "Records video from an ESP32 camera board with Python, Node.js or the browser. It has the code for the board, tests, and a script that finds objects with YOLO." },
  { name: "SchoolDirectory", about: "A directory of schools with photo upload, in React, Express and MySQL." },
  { name: "Advanced Parking Management System", about: "A parking app in Flask and SQLite with views for drivers and admins. A lock keeps two people from booking the same spot. It has tests and CI." },
  { name: "A star visualizer", about: "My first pathfinding visualizer, with the search in Python and Flask and the page in React." },
  { name: "Technothon", about: "The website of the Technothon event, in React and Tailwind with shader and scroll animations." },
  { name: "Cardiogram Web", about: "The React web view of Cardiogram, a wearable heart monitor from a hackathon. The full build also used Unity and Supabase." },
  { name: "BLE Distance Calculator", about: "A page that estimates how far a Bluetooth device is from its signal strength." },
  { name: "HydroSync", about: "A React Native app that switches a servo motor over Bluetooth and shows a warning when it rains." },
  { name: "SeeThrough", about: "Early React Native screens for asking a question about a photo. It is not finished." },
  { name: "Smaller practice projects", about: "A weather page, an image search, a text to speech page, to-do lists, rock paper scissors against a cat, a login page, a profile card, and Java exercises." },
];

export const mobile = [
  "Flutter: BackPAC, with live voice calls and a trip history.",
  "React Native: HydroSync, SeeThrough, and an AI image recognition app for Smart India Hackathon 2024.",
];

/** What my skills are based on, where the skills list alone does not say it. */
export const alsoUsed = ["Flask", "MySQL", "SQLite", "Supabase", "Zod", "Playwright", "ESLint", "Render", "Cloudinary", "Arduino C++ for an ESP32 board"];

export const coursework = ["data structures", "algorithms", "system design", "object-oriented programming", "databases", "computer networks", "artificial intelligence"];
