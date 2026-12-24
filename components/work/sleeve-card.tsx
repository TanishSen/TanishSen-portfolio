import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The large card of the About section: a soft navy gradient that shows as an edge. */
export function SleeveCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-flow-card className="group relative h-full overflow-hidden rounded-3xl">
      <div
        aria-hidden="true"
        className="from-primary/20 to-secondary/20 absolute inset-0 bg-gradient-to-br via-purple-500/10 opacity-70 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 dark:from-indigo-400/25 dark:to-indigo-300/20"
      />
      <div aria-hidden="true" className="absolute inset-px rounded-[calc(1.5rem-1px)] bg-white/80 dark:bg-zinc-900/80" />
      <div className={cn("relative h-full p-6 md:p-8", className)}>{children}</div>
    </div>
  );
}

/** Icon in a navy square with a title, as on the About cards. */
export function SleeveTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="bg-primary rounded-xl p-2 text-white">
        {icon}
      </span>
      <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{children}</h2>
    </div>
  );
}
