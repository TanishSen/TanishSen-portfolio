import Link from "next/link";
import type { Project } from "@/lib/work/types";
import { FlowCover } from "./flow-cover";

/** One agent project across the full width: what it is on the left, its flow on the right. */
export function ProjectFeature({ project }: { project: Project }) {
  const { slug, title, tagline, summary, stack, flow } = project;
  return (
    <article className="group relative grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="flex flex-col lg:col-span-5 lg:pr-8">
        <h3 className="title">
          <Link
            href={`/work/${slug}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-primary focus-visible:after:outline-2 focus-visible:after:outline-offset-4 dark:focus-visible:after:outline-indigo-300"
          >
            {title}
          </Link>
        </h3>
        <p className="mt-2 text-lg text-pretty text-zinc-900 dark:text-zinc-100">{tagline}</p>
        <p className="mt-4 text-pretty text-zinc-700 dark:text-zinc-300">{summary}</p>
        <p className="note mt-6 lg:mt-auto">{stack.slice(0, 6).join(", ")}</p>
      </div>
      <FlowCover
        flow={flow}
        className="aspect-[4/3] w-full rounded-2xl border border-zinc-200 max-lg:order-first sm:aspect-[16/10] lg:col-span-7 dark:border-zinc-800"
      />
    </article>
  );
}
