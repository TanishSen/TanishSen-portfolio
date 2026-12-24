import type { Photo, Story } from "./types";

const photo = (name: string, width: number, height: number, alt: string, caption?: string): Photo => ({
  src: `/stories/technothon/${name}.webp`,
  width,
  height,
  alt,
  caption,
});

/** The facts come from my post about the event, the photos in it and the code of the dashboard. */
export const technothon: Story = {
  slug: "technothon",
  title: "SafeNest",
  tagline: "A band that raises the alarm when a newborn is taken away",
  summary:
    "SafeNest watches over the newborns in a hospital, with Bluetooth bands, hubs and a live dashboard. Five of us built it for Technothon 2025, where it came second.",
  when: "2025",
  where: "Technothon IoT Exposition, Techno India University",
  team: [
    { name: "Titli Mukherjee", href: "https://www.linkedin.com/in/titli-mukherjee-487718228/" },
    { name: "Souptik Ghosh", href: "https://www.linkedin.com/in/souptik-ghosh-671471264/" },
    { name: "Saikat Sarkar", href: "https://www.linkedin.com/in/saikat-sarkar-89a939217/" },
    { name: "Padmanabha Sengupta" },
    { name: "Tanish Sen", did: "dashboard" },
  ],
  part: "The hospital dashboard. Its code is public, and the version online runs on sample patients.",
  thanks: [
    { name: "Rahul Mahato", did: "for guidance", href: "https://www.linkedin.com/in/rahul-mahato-3274831a7/" },
    { name: "Soumya Upadhyay", did: "our mentor", href: "https://www.linkedin.com/in/soumya-upadhyay-55a8b821b/" },
  ],
  cover: photo(
    "table",
    1800,
    1350,
    "Our table: the dashboard on one laptop, a SafeNest slide on another, and between them the trophy, the white hub and a band.",
  ),
  tallCover: true,
  posts: [],
  chapters: [
    {
      id: "problem",
      title: "Somebody Has to Notice",
      text: [
        "Babies are stolen from hospitals, and the ward often finds out too late. That is why we built SafeNest.",
        "Each newborn wears a band. If it gets too far away, or someone tampers with it, the parents and the staff get a text message, and the dashboard shows it at the same time.",
      ],
      photos: [
        photo(
          "dashboard",
          1080,
          1080,
          "The dashboard on a laptop with bed counts and charts. In front of it lie the hub, a band and a card with a red shield.",
          "The dashboard, and what it listens to",
        ),
      ],
    },
    {
      id: "how",
      title: "How Far Away Is a Baby?",
      text: [
        "The band sends a Bluetooth signal, and a hub in the ward listens to it. The signal gets weaker the farther away the band is, so its strength tells the distance. Walls and people weaken it too, so the sum has a number for the room.",
        "One hospital can have several hubs. Staff identify themselves with an RFID card, and each role sees what it needs.",
      ],
      photos: [
        photo(
          "band",
          1080,
          1080,
          "The white hub with an orange light on top, two bands, a card, and a phone that shows an estimated distance of 6.31 meters.",
          "The phone works out the distance from the strength of the signal: 6.31 meters",
        ),
      ],
    },
    {
      title: "Second Place, Five Medals",
      text: ["The name of our team was 404 Brain Not Found. The jury still found us, and SafeNest came second."],
      photos: [
        photo("stage", 1080, 1080, "The team on stage, all with a hand on the trophy as it is handed over.", "Everyone holds on to it"),
        photo("medals", 1152, 1536, "Five hands hold five medals around the golden trophy, seen from above."),
      ],
    },
    {
      title: "404 Brain Not Found",
      text: ["We made all of it ourselves, from the circuit in the hub to the live data in Firebase."],
      photos: [
        photo("team", 1080, 1080, "The five of us with medals and the trophy, inside a purple cardboard frame that says Technothon."),
        photo("trophy", 705, 955, "One of us on a chair, with the trophy in hand, a medal around the neck and a white band on the wrist."),
      ],
    },
  ],
  strip: [],
  links: [
    { label: "How the dashboard works", href: "/work/safenest" },
    { label: "Dashboard with sample data", href: "https://safe-nest-dashboard.vercel.app" },
    { label: "Code of the dashboard", href: "https://github.com/TanishSen/SafeNest" },
  ],
  search: {
    title: "SafeNest: 2nd place at Technothon 2025 | Tanish Sen",
    description:
      "How five students built SafeNest, Bluetooth bands and a live dashboard that keep newborns safe in a hospital, and came second at Technothon 2025.",
  },
  updated: "2026-12-24",
};
