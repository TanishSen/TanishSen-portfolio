import Image from "next/image";
import Link from "next/link";
import type { Story } from "@/lib/stories/types";
import { Words } from "./posts";

/** A story as its cover with a second photo lying on it, and what somebody else said about it. */
export function StoryFeature({ story, level = "h3" }: { story: Story; level?: "h2" | "h3" }) {
  const { slug, title, tagline, summary, when, where, cover, detail, posts } = story;
  const Title = level;
  return (
    <article>
      <div className="group relative pb-[22%] sm:pb-[14%] lg:pb-[7%]">
        <Link href={`/stories/${slug}`} tabIndex={-1} aria-hidden="true" className="block lg:w-[83.333%]">
          <span data-open className="block overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
            <Image
              src={cover.src}
              alt=""
              width={cover.width}
              height={cover.height}
              sizes="(min-width: 1024px) 80vw, 100vw"
              className="aspect-[4/3] w-full object-cover object-[50%_85%] transition-transform duration-700 ease-out lg:aspect-[16/9] motion-safe:[@media(hover:hover)]:group-hover:scale-[1.02]"
            />
          </span>
        </Link>
        {/* The ring is the ground of the page, so the photo lies on the other one without a shadow. */}
        {detail && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-1.5 bottom-0 w-[33%] overflow-hidden rounded-[14px] border-[6px] border-white lg:-right-3 lg:w-[26%] lg:rounded-[20px] lg:border-[12px] dark:border-zinc-950"
          >
            <Image
              src={detail.src}
              alt=""
              width={detail.width}
              height={detail.height}
              sizes="(min-width: 1024px) 25vw, 33vw"
              className="aspect-[4/5] w-full object-cover object-bottom"
            />
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-x-8 gap-y-12 md:mt-14 lg:grid-cols-12">
        <div data-in className="lg:col-span-5 lg:pr-6">
          <Title className="title">{title}</Title>
          <p className="mt-2 text-lg text-pretty text-zinc-700 dark:text-zinc-300">{tagline}</p>
          <p className="note mt-2">
            {when}. {where}
          </p>
          <p className="mt-6 text-pretty text-zinc-700 dark:text-zinc-300">{summary}</p>
          <p className="mt-4">
            <Link href={`/stories/${slug}`} className="link" aria-label={`Read the story of ${title}`}>
              Read the story
            </Link>
          </p>
        </div>
        {posts[0] && <Words post={posts[0]} lead className="lg:col-span-7" />}
      </div>
    </article>
  );
}
