"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { FlowPlayer } from "@/components/flow/flow-player";
import type { Project } from "@/lib/work/types";

interface AgentPanelProps {
  project: Project;
  icon: LucideIcon;
  /** Only the open tab holds a graph, so leaving a tab also ends its run. */
  open: boolean;
  drawIn: boolean;
}

/** One agent project: what it is, its graph to play, and what it is made of. */
export function AgentPanel({ project, icon, open, drawIn }: AgentPanelProps) {
  const heading = <Heading project={project} icon={icon} />;
  const facts = <Facts project={project} />;
  if (!open) {
    // The words are there for every tab, so they can be found without a press.
    return (
      <>
        {heading}
        {facts}
      </>
    );
  }
  return (
    <FlowPlayer flow={project.flow} drawIn={drawIn} more={facts}>
      {heading}
    </FlowPlayer>
  );
}

function Heading({ project, icon: Icon }: Pick<AgentPanelProps, "project" | "icon">) {
  return (
    <div className="mb-6">
      <div className="flex items-start gap-3">
        <div className="bg-primary rounded-xl p-2 text-white">
          <Icon size={24} aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-2xl leading-10 font-bold text-zinc-900 dark:text-zinc-100">{project.title}</h3>
          <p className="font-medium text-zinc-700 dark:text-zinc-300">{project.tagline}</p>
        </div>
      </div>
      <p className="mt-4 max-w-2xl text-pretty text-zinc-700 dark:text-zinc-300">{project.summary}</p>
    </div>
  );
}

function Facts({ project }: Pick<AgentPanelProps, "project">) {
  return (
    <>
      <ul aria-label="Built with" className="flex flex-wrap gap-2">
        {project.stack.slice(0, 6).map((tag) => (
          <li key={tag} className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            {tag}
          </li>
        ))}
      </ul>
      {project.status && <p className="mt-3 max-w-2xl text-sm text-pretty text-zinc-600 dark:text-zinc-400">{project.status}</p>}
      <Link
        href={`/work/${project.slug}`}
        aria-label={`${project.title}: how it works`}
        className="text-primary mt-1 inline-flex min-h-11 items-center text-sm font-medium hover:underline dark:text-indigo-300"
      >
        How it works
      </Link>
    </>
  );
}
