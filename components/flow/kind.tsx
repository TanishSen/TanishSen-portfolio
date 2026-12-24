import { Braces, Database, Flag, ListChecks, MessageSquareText, Split, SquareTerminal, UserRound, type LucideIcon } from "lucide-react";
import { STEP_ICON, type StepIcon } from "@/lib/flow/icons";
import type { EdgeTint, NodeKind } from "@/lib/flow/types";
import { cn } from "@/lib/utils";

// Each color has one meaning: people, agents, decisions, results and plain code.
const PERSON = "bg-violet-600 text-white dark:bg-violet-500";
const AGENT = "bg-blue-600 text-white dark:bg-blue-500";
const DECISION = "bg-amber-400 text-zinc-950";
const RESULT = "bg-primary text-white";
const CODE = "bg-white text-zinc-800 ring-1 ring-zinc-300 ring-inset dark:bg-zinc-700 dark:text-zinc-100 dark:ring-0";

/** The colors of each kind of step, and the icon of a step that has none of its own. */
export const KIND_LOOK: Record<NodeKind, { icon: LucideIcon; tint: string }> = {
  start: { icon: MessageSquareText, tint: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" },
  human: { icon: UserRound, tint: PERSON },
  agent: { icon: SquareTerminal, tint: AGENT },
  router: { icon: Split, tint: DECISION },
  check: { icon: ListChecks, tint: DECISION },
  tool: { icon: Braces, tint: CODE },
  data: { icon: Database, tint: CODE },
  end: { icon: Flag, tint: RESULT },
};

export const EDGE_COLOR: Record<EdgeTint, string> = {
  primary: "stroke-primary dark:stroke-indigo-400",
  blue: "stroke-blue-500 dark:stroke-blue-400",
  rose: "stroke-rose-500 dark:stroke-rose-400",
  emerald: "stroke-emerald-600 dark:stroke-emerald-400",
  amber: "stroke-amber-500 dark:stroke-amber-400",
  zinc: "stroke-zinc-400 dark:stroke-zinc-500",
};

/** Lines are gray. The ones a request has passed are navy. */
export const LINE_COLOR = {
  lit: { stroke: "stroke-primary dark:stroke-indigo-400", border: "border-primary dark:border-indigo-400" },
  quiet: { stroke: "stroke-zinc-300 dark:stroke-zinc-700", border: "border-zinc-300 dark:border-zinc-700" },
};

/** What a request carries is written in white on navy, like the line it is on. */
export const CARRIED = "bg-primary text-white dark:bg-indigo-300 dark:text-zinc-950";

/** The round thing a run moves along a line. */
export const PACKET = "fill-primary invisible stroke-zinc-50 dark:fill-indigo-300 dark:stroke-zinc-950";

/** Only lines that go back or to the side need one. All others go down. */
export const ARROW_HEAD = "M-7.5 -5L-2 0L-7.5 5";

/** The icon of a step on its color. People get a round one. */
export function StepTile({ kind, icon, className }: { kind: NodeKind; icon?: StepIcon; className?: string }) {
  const look = KIND_LOOK[kind];
  const Icon = icon ? STEP_ICON[icon] : look.icon;
  return (
    <span className={cn("grid size-10 flex-none place-items-center", kind === "human" ? "rounded-full" : "rounded-[0.6875rem]", look.tint, className)}>
      <Icon className="size-1/2" strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
}
