import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { memo } from "react";
import { KindIcon } from "@/components/flow/kind";
import { nameOf } from "@/lib/studio/graph";
import type { Step } from "@/lib/studio/types";
import { cn } from "@/lib/utils";

export type StepNode = Node<
  {
    step: Step;
    /** The run is at this step, or has not been here yet. */
    run: "active" | "working" | "dim" | null;
    hasIssue: boolean;
  },
  "step"
>;

/** The same card as in `components/flow/flow-map.tsx`, with a dot to pull a line from. */
export const StepCard = memo(function StepCard({ data: { step, run, hasIssue }, selected }: NodeProps<StepNode>) {
  const lit = run === "active" || run === "working";
  return (
    <>
      <div
        className={cn(
          "relative flex h-23 w-33 flex-col items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-1.5 text-center shadow-sm transition-[border-color,box-shadow,scale] duration-200 dark:border-zinc-700/70 dark:bg-zinc-900",
          "[@media(hover:hover)]:hover:border-primary dark:[@media(hover:hover)]:hover:border-indigo-400/60",
          (lit || selected) && "border-primary shadow-primary/25 shadow-lg dark:border-indigo-400",
          selected && "ring-primary/25 ring-2 dark:ring-indigo-400/30",
          lit && "scale-105",
        )}
      >
        <span className={cn("contents", run === "dim" && "*:opacity-45")}>
          <KindIcon kind={step.kind} className="transition-opacity duration-300" />
          <span className="line-clamp-2 max-w-full text-sm leading-tight font-semibold break-words text-zinc-900 transition-opacity duration-300 dark:text-zinc-100">
            {nameOf(step)}
          </span>
        </span>
        {run === "working" && <SoundBars className="absolute top-2 right-2" />}
        {hasIssue && !run && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 left-1.5 grid size-5 place-items-center rounded-full bg-rose-600 text-xs font-bold text-white"
          >
            !
          </span>
        )}
      </div>
      <Handle type="target" position={Position.Left} className="studio-drop" />
      {step.kind !== "end" && <Handle type="source" position={Position.Right} className="studio-dot" />}
    </>
  );
});

export function SoundBars({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex h-4 items-end", className)}>
      <span className="music-bar" />
      <span className="music-bar" />
      <span className="music-bar" />
    </span>
  );
}
