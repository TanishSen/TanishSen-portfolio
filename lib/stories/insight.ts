import type { Photo, Story } from "./types";

const photo = (name: string, width: number, height: number, alt: string): Photo => ({
  src: `/stories/insight/${name}.webp`,
  width,
  height,
  alt,
});

/** The facts come from my post about it, the picture in it and the two videos. */
export const insight: Story = {
  slug: "insight",
  title: "InSight",
  tagline: "An app that tells you what is in a picture",
  summary:
    "InSight describes pictures to people who cannot see them, and answers what they ask about them. Our team, Drishti-X, was selected with it at national level in Smart India Hackathon 2024.",
  when: "2024",
  where: "Smart India Hackathon",
  team: [
    { name: "Jaagrav Seal" },
    { name: "Protyasish Majumder", href: "https://www.linkedin.com/in/protyasish/" },
    { name: "Saloni Agarwal", href: "https://www.linkedin.com/in/saloniagarwal02/" },
    { name: "Aditya Roychaudhuri", href: "https://www.linkedin.com/in/aditya-roychaudhuri-69ab1a27a/" },
    { name: "Santushti Singh", href: "https://www.linkedin.com/in/santushti-singh-153916342/" },
    { name: "Tanish Sen" },
  ],
  cover: photo(
    "overview",
    1280,
    720,
    "Four screens of InSight: voice input, the camera, an answer that can be read aloud, and a long description of a framed relief of Rabindranath Tagore.",
  ),
  tallCover: true,
  posts: [],
  chapters: [
    {
      id: "problem",
      title: "Who Is the Man in the Frame?",
      text: [
        "Most phones can take a picture. If you cannot see it, that does not help you much. InSight looks at the picture for you and says in detail what is there.",
        "Then you can ask, by voice or in writing. The app remembers the picture, so the answer fits. It can read the answer aloud, in eleven Indian languages or more.",
      ],
      photos: [],
      video: {
        id: "OjtPd7U5ysk",
        title: "InSight in the city",
        length: "1:32",
        picture: photo("answer", 322, 584, "InSight answers who the man in a photo frame is, with a long description."),
      },
    },
    {
      id: "how",
      title: "What Is Behind It",
      text: [
        "The app is written in React Native with Expo. A server in Node.js and Express passes the picture and the question on to generative AI models for text, image and voice. It ran in Docker, on Render and DigitalOcean.",
        "The team was called Drishti-X. Drishti is Sanskrit for sight.",
      ],
      photos: [],
      video: {
        id: "zNEsuhFVI_s",
        title: "The presentation",
        length: "8:14",
        picture: photo("voice", 448, 180, "The lower half of a phone while InSight listens."),
      },
    },
  ],
  strip: [],
  links: [{ label: "My post on LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7274872380584292352/" }],
  search: {
    title: "InSight: an app that describes pictures | Tanish Sen",
    description:
      "InSight describes pictures to people who cannot see them, and answers questions about them by voice. Built by team Drishti-X for Smart India Hackathon 2024, with two videos.",
  },
  updated: "2026-12-24",
};
