import { sameGraph } from "@/lib/studio/graph";
import { blank, isOwnWork, presets } from "@/lib/studio/presets";
import type { Graph } from "@/lib/studio/types";
import { cn } from "@/lib/utils";
import { useStudio } from "./studio-context";

const options = [...presets.map((graph) => ({ graph, label: graph.title })), { graph: blank, label: "Start empty" }];

/** Opens one of my graphs or an empty page. The graph it replaces is one undo away. */
export function PresetPills() {
  const { graph, open } = useStudio();

  const choose = (next: Graph, label: string) => {
    if (sameGraph(next, graph)) return;
    const opened = next === blank ? "This is an empty page with one step." : `This is ${label}.`;
    open(next, isOwnWork(graph) ? `${opened} Your graph is one undo away.` : opened);
  };

  return (
    <div role="group" aria-label="Open a graph" className="flex flex-wrap justify-center gap-2">
      {options.map(({ graph: option, label }) => {
        const isOpen = sameGraph(option, graph);
        return (
          <button
            key={label}
            type="button"
            aria-pressed={isOpen}
            onClick={() => choose(option, label)}
            className={cn(
              "h-11 rounded-full border px-5 text-sm font-medium transition-[background-color,border-color,color,scale] duration-150 active:scale-[0.97]",
              isOpen
                ? "border-primary bg-primary/10 text-primary dark:border-indigo-400 dark:bg-indigo-400/15 dark:text-indigo-200"
                : "border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
