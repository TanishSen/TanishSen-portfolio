import type { ReactNode } from "react";
import type { Project } from "@/lib/work/types";

/** The written part of a project page, set for reading. */
export function Story({ project }: { project: Project }) {
  return (
    <div className="space-y-20 md:space-y-28">
      <Chapter id="problem" title="The Problem">
        <p
          data-fill
          className="text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.22] tracking-[-0.03em] text-pretty text-zinc-900 dark:text-white"
        >
          {project.problem}
        </p>
      </Chapter>

      <Chapter id="how" title="How It Works">
        <ul>
          {project.how.map((point) => (
            <li
              key={point}
              data-in
              className="border-t border-zinc-200 py-5 text-lg leading-relaxed text-pretty text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"
            >
              {point}
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter id="hard" title="The Hard Parts">
        <ul className="space-y-12">
          {project.hard.map((point) => {
            const [lead, rest] = splitLead(point);
            return (
              <li key={point} data-in>
                {lead && <h3 className="title">{lead}</h3>}
                <p className="mt-3 text-lg leading-relaxed text-pretty text-zinc-700 dark:text-zinc-300">{rest}</p>
              </li>
            );
          })}
        </ul>
      </Chapter>
    </div>
  );
}

/** The id is where a link, or the orb, can take a reader. */
function Chapter({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 data-in className="mb-6 text-lg font-medium text-zinc-900 dark:text-white">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** The first sentence of a hard part names it. A point with one sentence has no separate name. */
function splitLead(point: string): [string | null, string] {
  const end = point.search(/\.\s+(?=[A-Z])/);
  return end < 0 ? [null, point] : [point.slice(0, end), point.slice(end + 1).trim()];
}
