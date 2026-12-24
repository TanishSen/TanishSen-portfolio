export interface Photo {
  /** A file in public/stories. New photos go through scripts/story-photos.mjs, which takes the camera data out. */
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
}

/** Something a company wrote about the project, in its own words. */
export interface Post {
  by: string;
  /** What they have to do with it. */
  who: string;
  quote: string;
  where: string;
  href: string;
}

export interface Chapter {
  /** Where a link, or the orb, can take a reader. */
  id?: "problem" | "how" | "hard";
  title: string;
  text: string[];
  /** The first photo leads. One photo stands next to the words, two share a row under them. */
  photos: Photo[];
  /** A taken-apart drawing and the parts in it, with the height of each part in the picture from 0 to 1. */
  parts?: { photo: Photo; list: { name: string; text: string; at: number }[] };
}

/** Something that happened, told with photos. The projects in lib/work explain how a thing works, a story how it came about. */
export interface Story {
  slug: string;
  title: string;
  tagline: string;
  /** Two sentences for lists, search results and the orb. */
  summary: string;
  when: string;
  where: string;
  /** Who was there and what each did. I am one of them. */
  team: { name: string; did: string }[];
  part: string;
  cover: Photo;
  /** A line drawn once under the title. It has to belong to this story. */
  drawing?: "heartbeat";
  /** Lies on the cover on the home page. */
  detail: Photo;
  /** Says how the companies and the story belong together. */
  postsTitle: string;
  posts: Post[];
  chapters: Chapter[];
  /** What else was on the camera. */
  strip: Photo[];
  links: { label: string; href: string }[];
  search: { title: string; description: string };
  /** The day a person last changed the words. */
  updated: string;
}
