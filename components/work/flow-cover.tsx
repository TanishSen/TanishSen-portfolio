import type { CSSProperties } from "react";
import { Drawing } from "@/components/flow/agent-graph";
import { placeWide } from "@/lib/flow/layout";
import type { Flow } from "@/lib/flow/types";
import { cn } from "@/lib/utils";

/** The cards are a little smaller here, so three of them nearly fit side by side. */
const SCALE = 0.8;

/**
 * A window onto the top of a flow. While the pointer is on the card around it, the flow moves up
 * until its last step can be seen. The project page has the whole graph.
 */
export function FlowCover({ flow, className }: { flow: Flow; className?: string }) {
  const placed = placeWide(flow);
  return (
    <div aria-hidden="true" className={cn("flow-canvas @container-[size] pointer-events-none relative overflow-hidden", className)}>
      <div
        className="absolute top-0 left-1/2 origin-top -translate-x-1/2 transition-[translate] duration-500 ease-out [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover:translate-y-[min(0px,100cqh-var(--tall))] [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover:duration-[3s] [@media(hover:hover)_and_(prefers-reduced-motion:no-preference)]:group-hover:ease-in-out"
        style={{ "--tall": `${placed.height * SCALE}px`, scale: SCALE } as CSSProperties}
      >
        <Drawing flow={flow} placed={placed} />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-zinc-50 to-transparent dark:from-zinc-950" />
    </div>
  );
}
