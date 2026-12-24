import Link from "next/link";
import type { Project } from "@/lib/work/types";
import { FlowCover } from "./flow-cover";
import { SleeveCard } from "./sleeve-card";
import { Tags } from "./tags";

/** One agent project across the full width: what it is on the left, its flow on the right. */
export function ProjectFeature({ project }: { project: Project }) {
  return (
    <SleeveCard className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
      <div className="lg:col-span-5">
        <h3 className="text-2xl font-bold text-zinc-900 md:text-3xl dark:text-zinc-100">
          <Link href={`/work/${project.slug}`} className="after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary dark:focus-visible:after:outline-indigo-400">
            {project.title}
          </Link>
        </h3>
        <p className="text-secondary mt-1 text-lg dark:text-indigo-300">{project.tagline}</p>
        <p className="mt-4 text-zinc-700 dark:text-zinc-300">{project.summary}</p>
        <div className="mt-5">
          <Tags tags={project.stack.slice(0, 6)} />
        </div>
        <p
          aria-hidden="true"
          className="text-primary mt-6 text-sm font-medium underline-offset-4 dark:text-indigo-300 [@media(hover:hover)]:group-hover:underline"
        >
          View project
        </p>
      </div>
      <FlowCover flow={project.flow} className="aspect-[4/3] w-full rounded-2xl border border-zinc-200 max-lg:order-first sm:aspect-[16/10] lg:col-span-7 dark:border-zinc-800" />
    </SleeveCard>
  );
}
