import Image from "next/image";
import Link from "next/link";
import { AnimatedCard } from "@/components/ui/animated-card";
import type { Project } from "@/lib/work/types";
import { FlowCover } from "./flow-cover";
import { Tags } from "./tags";

/** The card of the "Digital Compositions" section, leading to the project's own page. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <AnimatedCard className="group h-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="aspect-video overflow-hidden">
        {project.image ? (
          <Image
            src={project.image.src}
            alt=""
            width={600}
            height={375}
            className="h-full w-full object-cover object-top transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center p-6">
            <FlowCover flow={project.flow} className="mx-auto w-full max-w-lg" />
          </div>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          <Link href={`/work/${project.slug}`} className="after:absolute after:inset-0 after:z-10 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary dark:focus-visible:after:outline-indigo-400">
            {project.title}
          </Link>
        </h3>
        <p className="mt-1 text-zinc-700 dark:text-zinc-300">{project.tagline}</p>
        <div className="mt-4">
          <Tags tags={project.stack.slice(0, 5)} />
        </div>
      </div>
    </AnimatedCard>
  );
}
