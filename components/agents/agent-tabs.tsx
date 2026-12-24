"use client";

import { AudioLines, BookOpenCheck, Building2, Workflow, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { agentProjects } from "@/lib/work/agent-projects";
import { AgentPanel } from "./agent-panel";

const looks: Record<string, { label: string; icon: LucideIcon }> = {
  "deep-research": { label: "Deep research", icon: BookOpenCheck },
  backpac: { label: "BackPAC", icon: AudioLines },
  groundwork: { label: "Groundwork", icon: Building2 },
};

const tabs = agentProjects.map((project) => ({
  project,
  ...(looks[project.slug] ?? { label: project.title, icon: Workflow }),
}));

/** The agent projects, one tab each, in one large card like the ones in About. */
export function AgentTabs() {
  const [open, setOpen] = useState(tabs[0].project.slug);
  // The graph draws itself for the first look only. After that a tab opens at once.
  const [switched, setSwitched] = useState(false);
  const still = useReducedMotion();

  return (
    <Tabs
      value={open}
      onValueChange={(slug) => {
        setOpen(slug);
        setSwitched(true);
      }}
      className="gap-6"
    >
      <TabsList
        aria-label="Agent projects"
        className="mx-auto w-full max-w-md rounded-full border border-zinc-200 bg-white/80 p-1 group-data-[orientation=horizontal]/tabs:h-auto dark:border-zinc-800 dark:bg-zinc-900/80"
      >
        {tabs.map(({ project, label }) => (
          <TabsTrigger
            key={project.slug}
            value={project.slug}
            className="h-11 cursor-pointer rounded-full px-1 text-zinc-700 transition-[color,scale] duration-200 hover:text-zinc-900 active:scale-[0.97] data-[state=active]:bg-transparent data-[state=active]:text-white dark:text-zinc-300 dark:hover:text-zinc-100 dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-white group-data-[variant=default]/tabs-list:data-[state=active]:shadow-none focus-visible:outline-primary focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 dark:focus-visible:outline-indigo-300"
          >
            {open === project.slug && (
              <motion.span
                layoutId="agent-tab"
                aria-hidden="true"
                className="from-primary to-secondary absolute inset-0 rounded-full bg-gradient-to-r shadow-lg"
                transition={still ? { duration: 0 } : { type: "spring", duration: 0.3, bounce: 0.15 }}
              />
            )}
            <span className="relative">{label}</span>
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Clipped and not hidden, because the words beside a graph are sticky. */}
      <div className="relative overflow-clip rounded-3xl">
        <div className="from-primary/20 to-secondary/20 absolute inset-0 bg-gradient-to-br via-purple-500/10 opacity-70" />
        <div className="absolute inset-px rounded-3xl bg-white/80 dark:bg-zinc-900/80" />
        {tabs.map(({ project, icon }) => (
          <TabsContent
            key={project.slug}
            value={project.slug}
            forceMount
            className="animate-in fade-in-0 focus-visible:outline-primary relative rounded-3xl p-5 duration-200 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-solid data-[state=inactive]:hidden motion-reduce:animate-none sm:p-8 dark:focus-visible:outline-indigo-300"
          >
            <AgentPanel project={project} icon={icon} open={open === project.slug} drawIn={!switched} />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
