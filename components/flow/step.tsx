import { CheckIcon, CornerUpLeftIcon, LoaderCircleIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { StepIcon } from "@/lib/flow/icons";
import type { NodeKind } from "@/lib/flow/types";
import { cn } from "@/lib/utils";
import { KindTag, StepTile } from "./kind";

/** `waiting` and `done` only exist while a request is on its way, or once it has arrived. */
export type StepState = "idle" | "waiting" | "working" | "done";

/** The card of a step. It is not see-through, so lines can pass behind it. */
export const stepCard = (isLit: boolean) =>
  cn(
    "rounded-2xl border border-zinc-200 bg-white shadow-xs transition-[border-color,box-shadow] duration-200 dark:border-zinc-800 dark:bg-zinc-900",
    isLit && "border-primary ring-primary/15 ring-3 dark:border-indigo-400 dark:ring-indigo-400/20",
  );

/** Above a card: what kind of step it is, and how far a run is with it. */
export function StepHead({ kind, state, children }: { kind: NodeKind; state: StepState; children?: ReactNode }) {
  return (
    <span className="absolute inset-x-0 bottom-full flex items-center justify-between pb-1.5">
      {/* The tag is see-through, so this keeps the dots of the canvas out of it. */}
      <span className="flex rounded-md bg-zinc-50 dark:bg-zinc-950">
        <KindTag kind={kind} />
      </span>
      {children}
      <StepStatus state={state} />
    </span>
  );
}

interface StepFaceProps {
  kind: NodeKind;
  icon?: StepIcon;
  name: string;
  /** What the step does. */
  text: string;
  state: StepState;
  /** Beside the name. */
  children?: ReactNode;
}

/** Icon, name and one line. */
export function StepFace({ kind, icon, name, text, state, children }: StepFaceProps) {
  // A step the run has not reached steps back, but its words stay dark enough to read.
  const isWaiting = state === "waiting";
  return (
    <span className="flex items-center gap-3">
      <StepTile kind={kind} icon={icon} className={cn("transition-opacity duration-300", isWaiting && "opacity-50")} />
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-sm leading-5 font-semibold transition-colors duration-300",
            isWaiting ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-900 dark:text-zinc-100",
          )}
        >
          {name}
        </span>
        <span className={cn("block truncate text-[0.8125rem] leading-4.5 transition-colors duration-300", isWaiting ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-600 dark:text-zinc-400")}>
          {text}
        </span>
      </span>
      {children}
    </span>
  );
}

/** The status badge of Agent Graph. The line next to the graph says the same in words, so screen readers skip this. */
export function StepStatus({ state }: { state: StepState }) {
  if (state === "working") {
    return (
      <span
        aria-hidden="true"
        className="text-primary border-primary/20 inline-flex h-6 flex-none items-center gap-1.5 rounded-full border bg-white px-2 text-xs font-medium dark:border-indigo-400/30 dark:bg-zinc-900 dark:text-indigo-300"
      >
        <LoaderCircleIcon className="size-3 animate-spin motion-reduce:animate-none" strokeWidth={2.25} />
        Working
      </span>
    );
  }
  if (state === "done") {
    return (
      <span
        aria-hidden="true"
        className="grid size-6 flex-none place-items-center rounded-full border border-emerald-600/20 bg-white text-emerald-700 dark:border-emerald-400/25 dark:bg-zinc-900 dark:text-emerald-400"
      >
        <CheckIcon className="size-3.5" strokeWidth={2.25} />
      </span>
    );
  }
  return null;
}

/** The step the work can go back to, in the second row of a card. */
export function BackTo({ name }: { name: string }) {
  return (
    <span className="flex h-6.5 min-w-0 items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
      <CornerUpLeftIcon aria-hidden="true" className="size-3.5 flex-none" />
      <span className="truncate">
        Back to <span className="font-medium text-zinc-800 dark:text-zinc-200">{name}</span>
      </span>
    </span>
  );
}
