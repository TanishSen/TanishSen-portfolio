import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/work/types";
import { cn } from "@/lib/utils";
import { FlowCover } from "./flow-cover";

/** A project as its cover and a few words. The whole card is one link. */
export function ProjectCard({ project, wide }: { project: Project; wide?: boolean }) {
  const { slug, title, tagline, year, stack, image, flow } = project;
  return (
    <article className="group relative">
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800",
          wide ? "aspect-[8/5] sm:aspect-[2/1]" : "aspect-[8/5]",
        )}
      >
        {image ? (
          <Image
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            sizes={wide ? "(min-width: 1536px) 1424px, 100vw" : "(min-width: 640px) 50vw, 100vw"}
            className="size-full object-cover object-top transition-transform duration-700 ease-out motion-safe:[@media(hover:hover)]:group-hover:scale-[1.03]"
          />
        ) : (
          <FlowCover flow={flow} className="size-full" />
        )}
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-6">
        <h3 className="title">
          <Link
            href={`/work/${slug}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-primary focus-visible:after:outline-2 focus-visible:after:outline-offset-4 dark:focus-visible:after:outline-indigo-300"
          >
            {title}
          </Link>
        </h3>
        <span className="note flex-none">{year}</span>
      </div>
      <p className="mt-1.5 text-lg text-pretty text-zinc-700 dark:text-zinc-300">{tagline}</p>
      <p className="note mt-2">{stack.slice(0, 5).join(", ")}</p>
    </article>
  );
}
