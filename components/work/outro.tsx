import Image from "next/image";
import Link from "next/link";
import { EMAIL } from "@/lib/constants";
import type { Project } from "@/lib/work/types";
import { FlowCover } from "./flow-cover";

/** The end of a project page: a way to write to me, and the next project. */
export function Outro({ project, next }: { project: Project; next: Project }) {
  return (
    <div className="mt-24 md:mt-36">
      <p data-in className="lede max-w-2xl">
        Want to know more about {project.title}, or build something like it? Write to{" "}
        <a
          href={`mailto:${EMAIL}?subject=${encodeURIComponent(`About ${project.title}`)}`}
          className="text-primary font-medium underline underline-offset-4 dark:text-indigo-300"
        >
          {EMAIL}
        </a>
        .
      </p>

      <article
        data-in
        className="group relative mt-20 grid gap-x-8 gap-y-8 border-t border-zinc-200 pt-10 md:mt-28 md:pt-14 lg:grid-cols-12 dark:border-zinc-800"
      >
        <div className="lg:col-span-6">
          <h2 className="text-lg text-zinc-700 dark:text-zinc-300">Up Next</h2>
          <p className="section-heading mt-3 transition-transform duration-500 ease-out motion-safe:[@media(hover:hover)]:group-hover:translate-x-3">
            <Link
              href={`/work/${next.slug}`}
              className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-primary focus-visible:after:outline-2 focus-visible:after:outline-offset-4 dark:focus-visible:after:outline-indigo-300"
            >
              {next.title}
            </Link>
          </p>
          <p className="mt-4 text-lg text-pretty text-zinc-700 dark:text-zinc-300">{next.tagline}</p>
        </div>
        <div className="aspect-[8/5] overflow-hidden rounded-lg border border-zinc-200 lg:col-span-6 dark:border-zinc-800">
          {next.image ? (
            <Image
              src={next.image.src}
              alt=""
              width={next.image.width}
              height={next.image.height}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="size-full object-cover transition-transform duration-700 ease-out motion-safe:[@media(hover:hover)]:group-hover:scale-[1.03]"
            />
          ) : (
            <FlowCover flow={next.flow} className="size-full" />
          )}
        </div>
      </article>
    </div>
  );
}
