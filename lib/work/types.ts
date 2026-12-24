import type { Flow } from "@/lib/flow/types";

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  /** Two or three plain sentences. */
  summary: string;
  /** What a search result shows: about 60 characters of title and 155 of description, with my name in both. */
  search: { title?: string; description: string };
  year: string;
  role: string;
  /** Where the project stands today, when a reader could assume more. */
  status?: string;
  stack: string[];
  links: ProjectLink[];
  /** The app itself, when people can open it. */
  live?: string;
  code?: string;
  problem: string;
  how: string[];
  hard: string[];
  image?: { src: string; alt: string; width: number; height: number; caption?: string };
  flow: Flow;
  /** Agent projects lead the site. */
  agents: boolean;
  /** Date of the last real change to the project or its page, for the sitemap. */
  updated: string;
}
