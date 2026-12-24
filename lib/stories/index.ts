import { cardiogram } from "./cardiogram";
import { insight } from "./insight";
import { technothon } from "./technothon";
import type { Story } from "./types";

/** The first one is shown large. To add one: put its photos in public/stories/<slug>, write a file like cardiogram.ts and list it here. */
export const stories: Story[] = [cardiogram, technothon, insight];

export const findStory = (slug: string) => stories.find((s) => s.slug === slug);

/** Made by scripts/story-photos.mjs from the first photo. */
export const shareImage = (story: Story) => `/stories/${story.slug}/share.jpg`;
