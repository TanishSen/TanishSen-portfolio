import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { memo } from "react";
import { StepFace, StepShape, StepStatus, type StepState } from "@/components/flow/step";
import { SHAPE_OF } from "@/lib/flow/layout";
import { KIND_LABEL } from "@/lib/flow/types";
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

/** The same shapes as in `components/flow/agent-graph.tsx`, all of one size, with a dot to pull a line from. */
export const StepCard = memo(function StepCard({ data: { step, state, isActive, hasIssue }, selected }: NodeProps<StepNode>) {
  const shape = SHAPE_OF[step.kind];
  return (
    <>
      <StepShape
        shape={shape}
        state={state}
        isLit={isActive || selected}
        className={cn("flex h-15 flex-col justify-center px-2.5", shape === "gate" && "px-5", (shape === "request" || shape === "result") && "px-3.5")}
      >
        <StepFace
          kind={step.kind}
          icon={iconOf(step)}
          name={nameOf(step)}
          text={shortDetail(step) || KIND_LABEL[step.kind]}
          state={state}
          filled={shape === "request" || shape === "result"}
          className="relative"
        />
      </StepShape>
      <span className="pointer-events-none absolute -top-3 right-4 flex gap-1.5">
        {hasIssue && state === "idle" && (
          <span aria-hidden="true" className="grid size-6 flex-none place-items-center rounded-full bg-rose-600 text-xs font-bold text-white">
            !
          </span>
        )}
        <StepStatus state={state} />
      </span>
      <Handle type="target" position={Position.Top} className="studio-drop" />
      {step.kind !== "end" && <Handle type="source" position={Position.Bottom} className="studio-dot" />}
    </>
  );
});
