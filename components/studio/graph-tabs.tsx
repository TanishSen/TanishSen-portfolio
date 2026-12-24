import { sameGraph } from "@/lib/studio/graph";
import { blank, isOwnWork, presets } from "@/lib/studio/presets";
import type { Graph } from "@/lib/studio/types";
import { cn } from "@/lib/utils";
import { useStudio } from "./studio-context";

const options = [...presets.map((graph) => ({ graph, label: graph.title })), { graph: blank, label: "Start empty" }];

const TAB = "flex h-11 flex-none items-center rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-[background-color,color,scale] duration-150";
const OPEN = "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white";

/** Opens one of my graphs or an empty page. The graph it replaces is one undo away. */
export function GraphTabs() {
  const { graph, open } = useStudio();

  const choose = (next: Graph, label: string) => {
    if (sameGraph(next, graph)) return;
    const opened = next === blank ? "This is an empty page with one step." : `This is ${label}.`;
    open(next, isOwnWork(graph) ? `${opened} Your graph is one undo away.` : opened);
  };

  return (
    <div role="group" aria-label="Open a graph" className="flex min-w-0 gap-1 overflow-x-auto rounded-xl [scrollbar-width:none]">
      {isOwnWork(graph) && <span className={cn(TAB, OPEN)}>Your graph</span>}
      {options.map(({ graph: option, label }) => {
        const isOpen = sameGraph(option, graph);
        return (
          <button
            key={label}
            type="button"
            aria-pressed={isOpen}
            onClick={() => choose(option, label)}
            className={cn(
              TAB,
              "focus-visible:-outline-offset-2 active:scale-[0.97]",
              isOpen ? OPEN : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
