import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { findLine, findStep } from "@/lib/studio/graph";
import { cn } from "@/lib/utils";
import { Quiet, TAB, TABS } from "./field";
import { GraphForm } from "./graph-form";
import { LineForm } from "./line-form";
import { PaletteList } from "./palette";
import { RunLog } from "./run-log";
import { StepForm } from "./step-form";
import { useStudio, type Tab } from "./studio-context";

/** Next to the canvas on a large screen, under it on a small one. */
export function SidePanel({ tab, onTab, open }: { tab: Tab; onTab: (tab: Tab) => void; open: boolean }) {
  const { graph, picked, issues } = useStudio();
  const step = picked?.type === "step" ? findStep(graph, picked.id) : undefined;
  const line = picked?.type === "line" ? findLine(graph, picked.id) : undefined;

  return (
    <section
      id="studio-panel"
      aria-label="Details"
      className={cn(
        "min-h-96 border-t border-zinc-200 lg:relative lg:min-h-0 lg:w-80 lg:flex-none lg:border-t-0 lg:border-l dark:border-zinc-800",
        !open && "lg:hidden",
      )}
    >
      {/* On a large screen the canvas sets the height, and a long form scrolls inside. */}
      <Tabs value={tab} onValueChange={(next) => onTab(next as Tab)} className="gap-4 p-3 lg:absolute lg:inset-0 lg:overflow-y-auto">
        <TabsList className={cn(TABS, "w-full")}>
          <TabsTrigger value="add" className={cn(TAB, "md:hidden")}>
            Add
          </TabsTrigger>
          <TabsTrigger value="step" className={TAB}>
            {line ? "Line" : "Step"}
          </TabsTrigger>
          <TabsTrigger value="graph" className={TAB}>
            Graph
            {issues.length > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-xs font-bold text-white">
                {issues.length}
                <span className="sr-only"> to look at</span>
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="run" className={TAB}>
            Run
          </TabsTrigger>
        </TabsList>
        <TabsContent value="add" className="px-1 pb-1">
          <PaletteList />
        </TabsContent>
        <TabsContent value="step" className="px-1 pb-1">
          {step ? (
            <StepForm key={step.id} step={step} />
          ) : line ? (
            <LineForm key={line.id} line={line} />
          ) : (
            <Quiet>Pick a step or a line on the canvas to change it.</Quiet>
          )}
        </TabsContent>
        <TabsContent value="graph" className="px-1 pb-1">
          <GraphForm />
        </TabsContent>
        <TabsContent value="run" className="px-1 pb-1">
          <RunLog />
        </TabsContent>
      </Tabs>
    </section>
  );
}
