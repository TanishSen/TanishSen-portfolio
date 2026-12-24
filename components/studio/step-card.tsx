import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { memo } from "react";
import { StepFace, StepHead, stepCard, type StepState } from "@/components/flow/step";
import { nameOf } from "@/lib/studio/graph";
import { iconOf, shortDetail } from "@/lib/studio/presets";
import type { Step } from "@/lib/studio/types";
import { cn } from "@/lib/utils";

export type StepNode = Node<
  {
    step: Step;
    state: StepState;
    /** The run is at this step. */
    isActive: boolean;
    hasIssue: boolean;
  },
  "step"
>;

/** The same card as in `components/flow/agent-graph.tsx`, with a dot to pull a line from. */
export const StepCard = memo(function StepCard({ data: { step, state, isActive, hasIssue }, selected }: NodeProps<StepNode>) {
  return (
    <>
      <StepHead kind={step.kind} state={state}>
        {hasIssue && state === "idle" && (
          <span aria-hidden="true" className="grid size-6 flex-none place-items-center rounded-full bg-rose-600 text-xs font-bold text-white">
            !
          </span>
        )}
      </StepHead>
      <div
        className={cn(
          stepCard(isActive || selected),
          "flex h-15 flex-col justify-center px-2.5 [@media(hover:hover)]:hover:border-zinc-300 dark:[@media(hover:hover)]:hover:border-zinc-700",
          (isActive || selected) && "[@media(hover:hover)]:hover:border-primary dark:[@media(hover:hover)]:hover:border-indigo-400",
        )}
      >
        <StepFace kind={step.kind} icon={iconOf(step)} name={nameOf(step)} text={shortDetail(step)} state={state} />
      </div>
      <Handle type="target" position={Position.Top} className="studio-drop" />
      {step.kind !== "end" && <Handle type="source" position={Position.Bottom} className="studio-dot" />}
    </>
  );
});
