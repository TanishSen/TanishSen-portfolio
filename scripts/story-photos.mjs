// Makes photos ready for a story: smaller, WebP, and without the camera data, which can hold where a photo was taken.
//   node scripts/story-photos.mjs <story> <photo> [<photo> ...]
// The files land in public/stories/<story>, and the first photo also becomes the picture for sharing. Each line it prints is the size to write in lib/stories/<story>.ts.
import { mkdir } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import sharp from "sharp";

const [story, ...photos] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(story ?? "") || !photos.length) {
  console.error("Usage: node scripts/story-photos.mjs <story> <photo> [<photo> ...]");
  process.exit(1);
}

const folder = join("public", "stories", story);
await mkdir(folder, { recursive: true });
await sharp(photos[0])
  .rotate()
  .resize(1200, 630, { fit: "cover", position: "attention" })
  .jpeg({ quality: 82 })
  .toFile(join(folder, "share.jpg"));
for (const photo of photos) {
  const name = basename(photo, extname(photo))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const { width, height } = await sharp(photo)
    .rotate()
    .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(join(folder, `${name}.webp`));
  console.log(`${name}: ${width}, ${height}`);
}
