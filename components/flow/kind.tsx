import { Braces, Database, Flag, ListChecks, MessageSquareText, Split, SquareTerminal, UserRound, type LucideIcon } from "lucide-react";
import { STEP_ICON, type StepIcon } from "@/lib/flow/icons";
import { KIND_LABEL, type EdgeTint, type NodeKind } from "@/lib/flow/types";
import { cn } from "@/lib/utils";

// Five colors, each with one meaning: people, agents, decisions, results and plain code.
const PERSON = "border-violet-500/20 bg-violet-500/12 text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/15 dark:text-violet-300";
const AGENT = "border-blue-500/20 bg-blue-500/12 text-blue-700 dark:border-blue-400/20 dark:bg-blue-400/15 dark:text-blue-300";
const DECISION = "border-amber-500/25 bg-amber-500/15 text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/15 dark:text-amber-300";
const RESULT = "border-emerald-500/20 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/15 dark:text-emerald-300";
const CODE = "border-zinc-500/20 bg-zinc-500/12 text-zinc-700 dark:border-zinc-400/20 dark:bg-zinc-400/15 dark:text-zinc-300";

/** The colors of each kind of step, and the icon of a step that has none of its own. */
export const KIND_LOOK: Record<NodeKind, { icon: LucideIcon; tint: string }> = {
  start: { icon: MessageSquareText, tint: PERSON },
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
  quiet: { stroke: "stroke-zinc-400 dark:stroke-zinc-600", border: "border-zinc-400 dark:border-zinc-600" },
};

/** Only lines that go back or to the side need one. All others go down. */
export const ARROW_HEAD = "M-6.5 -4.5L-1.5 0L-6.5 4.5";

/** The square with the icon on a card. */
export function StepTile({ kind, icon, className }: { kind: NodeKind; icon?: StepIcon; className?: string }) {
  const look = KIND_LOOK[kind];
  const Icon = icon ? STEP_ICON[icon] : look.icon;
  return (
    <span className={cn("grid size-10 flex-none place-items-center rounded-lg border", look.tint, className)}>
      <Icon className="size-1/2" strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
}

/** Says what kind of step a card is. It sits above its corner. */
export function KindTag({ kind }: { kind: NodeKind }) {
  return <span className={cn("inline-flex h-6 items-center rounded-md px-2 text-xs font-semibold", KIND_LOOK[kind].tint)}>{KIND_LABEL[kind]}</span>;
}
