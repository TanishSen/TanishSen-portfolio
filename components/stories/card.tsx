import Image from "next/image";
import Link from "next/link";
import type { Story } from "@/lib/stories/types";
import { cn } from "@/lib/utils";

/** The stories after the first one, two in a row. */
export function StoryCards({ stories, className }: { stories: Story[]; className?: string }) {
  return (
    <ul className={cn("grid gap-x-8 gap-y-16 md:grid-cols-2", className)}>
      {stories.map(({ slug, title, tagline, when, where, cover }) => (
        <li key={slug} className="group relative">
          <div data-open className="overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
            <Image
              src={cover.src}
              alt=""
              width={cover.width}
              height={cover.height}
              sizes="(min-width: 768px) 46vw, 100vw"
              className="aspect-video w-full object-cover object-bottom transition-transform duration-700 ease-out motion-safe:[@media(hover:hover)]:group-hover:scale-[1.02]"
            />
          </div>
          <div data-in className="mt-6">
            <h3 className="title">
              <Link href={`/stories/${slug}`} className="after:absolute after:inset-0 after:rounded-lg">
                {title}
              </Link>
            </h3>
            <p className="mt-2 text-lg text-pretty text-zinc-700 dark:text-zinc-300">{tagline}</p>
            <p className="note mt-2">
              {when}. {where}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
