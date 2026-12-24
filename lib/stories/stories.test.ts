import { existsSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { shareImage, stories } from "./index";
import type { Photo, Story } from "./types";

const photosOf = (s: Story): Photo[] => [
  s.cover,
  ...(s.detail ? [s.detail] : []),
  ...s.chapters.flatMap((c) => [...c.photos, ...(c.video ? [c.video.picture] : []), ...(c.parts ? [c.parts.photo] : [])]),
  ...s.strip,
];

describe.each(stories.map((s) => [s.slug, s] as const))("the story %s", (_, story) => {
  const photos = photosOf(story);

  it.each(photos.map((p) => [p.src, p] as const))(
    "%s has the size the page expects, and says nothing about the camera",
    async (src, photo) => {
      const { width, height, exif, xmp, iptc } = await sharp(`public${src}`).metadata();
      expect([width, height]).toEqual([photo.width, photo.height]);
      expect([exif, xmp, iptc]).toEqual([undefined, undefined, undefined]);
      expect(photo.alt.length).toBeGreaterThan(20);
    },
  );

  it("shows no photo twice", () => {
    expect(new Set(photos.map((p) => p.src)).size).toBe(photos.length);
  });

  it("has a picture for sharing", async () => {
    expect(existsSync(`public${shareImage(story)}`)).toBe(true);
    const { width, height, exif } = await sharp(`public${shareImage(story)}`).metadata();
    expect([width, height, exif]).toEqual([1200, 630, undefined]);
  });

  it("fits a search result", () => {
    expect(story.search.title.length).toBeLessThanOrEqual(60);
    expect(story.search.description.length).toBeLessThanOrEqual(200);
  });
});
