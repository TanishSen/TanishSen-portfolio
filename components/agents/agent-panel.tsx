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
export function AgentPanel({ project, icon: Icon, open, drawIn }: AgentPanelProps) {
  return (
    <>
      {/* The height of the longest summary, so the play button does not move between tabs. */}
      <div className="grid gap-x-12 gap-y-4 lg:min-h-26 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] xl:min-h-20">
        <div className="flex items-start gap-3">
          <div className="bg-primary rounded-xl p-2 text-white">
            <Icon size={24} aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-2xl leading-10 font-bold text-zinc-900 dark:text-zinc-100">{project.title}</h3>
            <p className="font-medium text-zinc-700 dark:text-zinc-300">{project.tagline}</p>
          </div>
        </div>
        <p className="text-zinc-700 lg:pt-2 dark:text-zinc-300">{project.summary}</p>
      </div>

      {/* The two shorter graphs share a height, so most tab changes leave the page where it is. */}
      {open && (
        <FlowPlayer
          flow={project.flow}
          controls="above"
          drawIn={drawIn}
          className="mt-6 [&_.flow-wide]:min-h-[22.5rem] [&_.flow-wide]:content-center"
        />
      )}

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div>
          <ul aria-label="Built with" className="flex flex-wrap gap-2">
            {project.stack.slice(0, 6).map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
              >
                {tag}
              </li>
            ))}
          </ul>
          {project.status && (
            <p className="mt-3 max-w-2xl text-sm text-pretty text-zinc-600 dark:text-zinc-400">{project.status}</p>
          )}
        </div>
        <Link
          href={`/work/${project.slug}`}
          aria-label={`${project.title}: how it works`}
          className="text-primary inline-flex min-h-11 shrink-0 items-center self-start text-sm font-medium hover:underline lg:min-h-0 lg:self-auto dark:text-indigo-300"
        >
          How it works
        </Link>
      </div>
    </>
  );
}
