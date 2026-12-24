import type { ReactNode } from "react";
import type { Project } from "@/lib/work/types";

/** The written part of a project page, set for reading. */
export function Story({ project }: { project: Project }) {
  return (
    <div className="space-y-16 text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
      <Chapter title="The Problem">
        <p className="text-xl leading-relaxed text-pretty text-zinc-800 dark:text-zinc-200">{project.problem}</p>
      </Chapter>

      <Chapter title="How It Works">
        <ul className="space-y-5">
          {project.how.map((point) => (
            <li key={point} className="flex items-start gap-4">
              {/* The square bullets of the experience section. */}
              <span aria-hidden="true" className="bg-secondary mt-[0.7em] size-2 flex-none dark:bg-indigo-400" />
              <p className="text-pretty">{point}</p>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter title="The Hard Parts">
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white px-6 shadow-sm md:px-8 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {project.hard.map((point) => {
            const [lead, rest] = splitLead(point);
            return (
              <li key={point} className="py-6 md:py-7">
                {lead && <h3 className="mb-2 text-xl leading-snug font-semibold text-balance text-zinc-900 dark:text-zinc-100">{lead}</h3>}
                <p className="text-pretty">{rest}</p>
              </li>
            );
          })}
        </ul>
      </Chapter>
    </div>
  );
}

function Chapter({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl text-zinc-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

/** The first sentence of a hard part names it. A point with one sentence has no separate name. */
function splitLead(point: string): [string | null, string] {
  const end = point.search(/\.\s+(?=[A-Z])/);
  return end < 0 ? [null, point] : [point.slice(0, end), point.slice(end + 1).trim()];
}
