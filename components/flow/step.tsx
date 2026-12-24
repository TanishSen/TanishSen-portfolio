import { CheckIcon, CornerUpLeftIcon, LoaderCircleIcon } from "lucide-react";
import type { ReactNode } from "react";
import { STEP_ICON, type StepIcon } from "@/lib/flow/icons";
import type { Shape } from "@/lib/flow/layout";
import type { FlowNode, NodeKind } from "@/lib/flow/types";
import { cn } from "@/lib/utils";
import { StepTile } from "./kind";

/** `waiting` and `done` only exist while a request is on its way, or once it has arrived. */
export type StepState = "idle" | "waiting" | "working" | "done";

const PAPER = "border border-zinc-200 bg-white shadow-xs dark:border-zinc-700/80 dark:bg-zinc-900";

// None of them is see-through, so lines can pass behind.
const SHELL: Record<Shape, string> = {
  request: "rounded-[1.75rem] rounded-bl-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900",
  switch: cn("rounded-2xl", PAPER),
  card: cn("rounded-2xl", PAPER),
  gate: "",
  person: cn("rounded-full", PAPER),
  pill: "rounded-full bg-zinc-200/90 dark:bg-zinc-800",
  result: "rounded-[1.75rem] rounded-br-md bg-primary text-white",
};

interface StepShapeProps {
  shape: Shape;
  state: StepState;
  /** The run is at this step, or it is picked. */
  isLit: boolean;
  /** Has more than one or two lines, so round ends would not fit. */
  tall?: boolean;
  className?: string;
  children: ReactNode;
}

/** The outside of a step. What it looks like says what kind of step it is. */
export function StepShape({ shape, state, isLit, tall, className, children }: StepShapeProps) {
  const isEmpty = shape === "result" && state === "waiting";
  return (
    <div
      className={cn(
        "relative transition-[background-color,border-color,color,box-shadow] duration-300",
        SHELL[shape],
        tall && (shape === "person" || shape === "pill") && "rounded-2xl",
        // The result is only there once the request has arrived.
        isEmpty && "bg-zinc-50 text-zinc-500 ring-1 ring-zinc-300 ring-inset dark:bg-zinc-950 dark:text-zinc-400 dark:ring-zinc-700",
        isLit && shape !== "gate" && "ring-primary/20 border-primary ring-4 dark:border-indigo-400 dark:ring-indigo-400/25",
        className,
      )}
    >
      {shape === "gate" && <Gate isLit={isLit} />}
      {children}
    </div>
  );
}

/** A box with a point on both sides, as in a flowchart: here something is decided. The points keep their width. */
function Gate({ isLit }: { isLit: boolean }) {
  const line = cn(
    "fill-white transition-[stroke,stroke-width] duration-300 dark:fill-zinc-900",
    isLit ? "stroke-primary stroke-3 dark:stroke-indigo-400" : "stroke-amber-500 stroke-[1.5] dark:stroke-amber-400",
  );
  return (
    <span aria-hidden="true" className="absolute inset-0 flex">
      <GatePoint line={line} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full min-w-0 flex-1 overflow-visible">
        <path d="M0 0H100V100H0" className="fill-white dark:fill-zinc-900" />
        <path d="M0 0H100M0 100H100" vectorEffect="non-scaling-stroke" className={line} />
      </svg>
      <GatePoint line={line} className="-scale-x-100" />
    </span>
  );
}

const GatePoint = ({ line, className }: { line: string; className?: string }) => (
  <svg viewBox="0 0 18 100" preserveAspectRatio="none" className={cn("h-full w-4.5 flex-none overflow-visible", className)}>
    <path d="M18.5 0H15L0 50L15 100H18.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" className={line} />
  </svg>
);

interface StepFaceProps {
  kind: NodeKind;
  icon?: StepIcon;
  name: string;
  /** What the step does. */
  text: string;
  state: StepState;
  /** Name and text beside each other, with the icon on nothing. */
  slim?: boolean;
  /** On a filled card, which has its own text color. */
  filled?: boolean;
  /** Beside the name. */
  children?: ReactNode;
  className?: string;
}

/** Icon, name and one line. */
export function StepFace({ kind, icon, name, text, state, slim, filled, children, className }: StepFaceProps) {
  // A step the run has not reached steps back, but its words stay dark enough to read.
  const isWaiting = state === "waiting";
  const Icon = icon && STEP_ICON[icon];
  return (
    <span className={cn("flex min-w-0 items-center", slim ? "gap-2.5" : "gap-3", className)}>
      {slim && Icon ? (
        <Icon aria-hidden="true" strokeWidth={1.75} className={cn("size-4.5 flex-none transition-opacity duration-300", isWaiting && "opacity-50")} />
      ) : (
        <StepTile kind={kind} icon={icon} className={cn("transition-opacity duration-300", filled && "bg-current/15 text-current dark:bg-current/15 dark:text-current", isWaiting && "opacity-45")} />
      )}
      <span className={cn("min-w-0", slim ? "flex flex-1 items-baseline justify-between gap-3" : "text-left")}>
        <span
          className={cn(
            "block truncate leading-5 font-semibold transition-colors duration-300",
            slim ? "flex-none text-sm" : "text-[0.9375rem]",
            !filled && (isWaiting ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-900 dark:text-zinc-100"),
          )}
        >
          {name}
        </span>
        <span
          className={cn(
            "block truncate text-[0.8125rem] leading-4.5 transition-colors duration-300",
            filled ? "opacity-75" : isWaiting ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-600 dark:text-zinc-400",
          )}
        >
          {text}
        </span>
      </span>
      {children}
    </span>
  );
}

/** The first and the last word: who says it, and what. */
export function StepWords({ icon, name, words, className }: { icon: StepIcon; name: string; words: ReactNode; className?: string }) {
  const Icon = STEP_ICON[icon];
  return (
    <span className="block text-left">
      <span className="flex items-center gap-2 text-sm leading-5 font-medium opacity-75">
        <Icon aria-hidden="true" className="size-4 flex-none" strokeWidth={1.75} />
        <span className="truncate">{name}</span>
      </span>
      <span className={cn("mt-1 block text-lg leading-7 font-medium tracking-[-0.01em] text-pretty", className)}>{words}</span>
    </span>
  );
}

/** The status badge of Agent Graph. The words next to the graph say the same, so screen readers skip this. */
export function StepStatus({ state }: { state: StepState }) {
  if (state === "working") {
    return (
      <span
        aria-hidden="true"
        className="text-primary border-primary/25 inline-flex h-6 flex-none items-center gap-1.5 rounded-full border bg-white px-2 text-xs font-medium dark:border-indigo-400/40 dark:bg-zinc-900 dark:text-indigo-300"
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
        className="grid size-6 flex-none place-items-center rounded-full border border-emerald-600/25 bg-white text-emerald-700 dark:border-emerald-400/30 dark:bg-zinc-900 dark:text-emerald-400"
      >
        <CheckIcon className="size-3.5" strokeWidth={2.25} />
      </span>
    );
  }
  return null;
}

interface ToolRowProps {
  tool: FlowNode;
  /** The run is at this tool, or it is picked. */
  isAsked: boolean;
  /** The run has come back from it, so it shows what it found. */
  hasAnswered: boolean;
  onSelect?: (node: FlowNode) => void;
}

const ROW = "flex h-9.5 w-full min-w-0 items-center gap-2 border-t border-zinc-200 px-3.5 text-left text-[0.8125rem] dark:border-zinc-700/80";

/** A tool in the card of the step that asks it. */
export function ToolRow({ tool, isAsked, hasAnswered, onSelect }: ToolRowProps) {
  const Icon = STEP_ICON[tool.icon];
  const Row = onSelect ? "button" : "span";
  return (
    <Row
      {...(onSelect && { type: "button" as const, "aria-pressed": isAsked, onClick: () => onSelect(tool) })}
      className={cn(
        ROW,
        "transition-colors duration-200",
        onSelect && "cursor-pointer focus-visible:-outline-offset-2 [@media(hover:hover)]:hover:bg-zinc-50 dark:[@media(hover:hover)]:hover:bg-zinc-800/60",
        isAsked ? "text-primary bg-primary/8 dark:bg-indigo-400/15 dark:text-indigo-200" : "text-zinc-700 dark:text-zinc-300",
      )}
    >
      <Icon aria-hidden="true" className="size-4 flex-none" strokeWidth={1.75} />
      <span className="truncate font-medium">{tool.label}</span>
      {hasAnswered && tool.out && (
        <span className="text-primary ml-auto flex-none transition-opacity duration-300 dark:text-indigo-300 starting:opacity-0">{tool.out}</span>
      )}
    </Row>
  );
}

/** The step the work can go back to, as a row in a card. */
export function BackTo({ name }: { name: string }) {
  return (
    <span className={cn(ROW, "text-zinc-600 dark:text-zinc-400")}>
      <CornerUpLeftIcon aria-hidden="true" className="size-4 flex-none" />
      <span className="truncate">
        Back to <span className="font-medium text-zinc-800 dark:text-zinc-200">{name}</span>
      </span>
    </span>
  );
}
