import { BadgeCheck, Bot, Database, FileCheck2, MessageCircle, Split, UserCheck, Wrench, type LucideIcon } from "lucide-react";
import type { EdgeTint, NodeKind } from "@/lib/flow/types";
import { cn } from "@/lib/utils";

/** Icon and tint for each kind of step. The tints are the ones on the skill cards. */
export const KIND_LOOK: Record<NodeKind, { icon: LucideIcon; tint: string }> = {
  start: { icon: MessageCircle, tint: "from-primary/20 to-secondary/20 text-primary dark:from-indigo-400/20 dark:to-indigo-300/10 dark:text-indigo-300" },
  router: { icon: Split, tint: "from-purple-500/20 to-pink-500/20 text-purple-700 dark:text-purple-400" },
  agent: { icon: Bot, tint: "from-amber-500/20 to-orange-500/20 text-amber-700 dark:text-amber-400" },
  tool: { icon: Wrench, tint: "from-blue-500/20 to-cyan-400/20 text-blue-700 dark:text-blue-400" },
  data: { icon: Database, tint: "from-rose-500/20 to-red-400/20 text-rose-700 dark:text-rose-400" },
  check: { icon: BadgeCheck, tint: "from-emerald-500/20 to-teal-500/20 text-emerald-700 dark:text-emerald-400" },
  human: { icon: UserCheck, tint: "from-purple-500/20 to-pink-500/20 text-purple-700 dark:text-purple-400" },
  end: { icon: FileCheck2, tint: "from-primary/20 to-secondary/20 text-primary dark:from-indigo-400/20 dark:to-indigo-300/10 dark:text-indigo-300" },
};

export const EDGE_COLOR: Record<EdgeTint, string> = {
  primary: "stroke-primary dark:stroke-indigo-400",
  blue: "stroke-blue-500 dark:stroke-blue-400",
  rose: "stroke-rose-500 dark:stroke-rose-400",
  emerald: "stroke-emerald-600 dark:stroke-emerald-400",
  amber: "stroke-amber-500 dark:stroke-amber-400",
  zinc: "stroke-zinc-400 dark:stroke-zinc-500",
};

export function KindIcon({ kind, className }: { kind: NodeKind; className?: string }) {
  const { icon: Icon, tint } = KIND_LOOK[kind];
  return (
    <span className={cn("grid size-9 flex-none place-items-center rounded-full bg-gradient-to-br", tint, className)}>
      <Icon className="size-[1.15rem]" aria-hidden="true" />
    </span>
  );
}
