import { cardiogram } from "./cardiogram";
import type { Story } from "./types";

/** Newest first. To add one: put its photos in public/stories/<slug>, write a file like cardiogram.ts and list it here. */
export const stories: Story[] = [cardiogram];

export const findStory = (slug: string) => stories.find((s) => s.slug === slug);

/** Made by scripts/story-photos.mjs from the first photo. */
export const shareImage = (story: Story) => `/stories/${story.slug}/share.jpg`;
