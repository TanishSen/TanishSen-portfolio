"use client";

import { useEffect, useRef } from "react";
import { EDGE_COLOR, KindIcon } from "@/components/flow/kind";
import { useRun } from "@/components/flow/use-run";
import { placeWide } from "@/lib/flow/layout";
import type { Flow } from "@/lib/flow/types";
import { cn } from "@/lib/utils";

/**
 * A small picture of a flow: its icons as notes on a staff. While the pointer is on the card
 * around it, one request plays through. The project page has the full graph with its words.
 */
export function FlowCover({ flow, className }: { flow: Flow; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const run = useRun(flow, root);
  const player = useRef(run);

  useEffect(() => {
    player.current = run;
  });

  useEffect(() => {
    const card = root.current?.closest("[data-flow-card]");
    if (!card || !window.matchMedia("(hover: hover)").matches) return;
    const play = () => player.current.play();
    const stop = () => player.current.stop();
    card.addEventListener("pointerenter", play);
    card.addEventListener("pointerleave", stop);
    return () => {
      card.removeEventListener("pointerenter", play);
      card.removeEventListener("pointerleave", stop);
    };
  }, []);

  const { width, height, main, at, order, edges } = placeWide(flow);
  const active = run.step >= 0 ? flow.path[run.step] : null;

  return (
    <div ref={root} aria-hidden="true" className={cn("@container", className)}>
      {/* `useRun` looks for the flow-wide class to find the drawing it should play. */}
      <div className="flow-wide relative block" style={{ aspectRatio: `${width} / ${height}` }}>
        <div className="absolute inset-x-0 flex -translate-y-1/2 flex-col gap-[1.6cqw]" style={{ top: `${(main / height) * 100}%` }}>
          {[0, 1, 2, 3, 4].map((line) => (
            <span key={line} className="bg-primary/20 h-px dark:bg-indigo-300/20" />
          ))}
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} fill="none" className="absolute inset-0 size-full overflow-visible">
          {edges.map(({ key, edge, d }) => (
            <path
              key={key}
              data-edge={key}
              d={d}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              className={EDGE_COLOR[edge.tint ?? "primary"]}
            />
          ))}
          <g data-note style={{ visibility: "hidden" }}>
            <circle r="22" className="fill-accent" />
            <text textAnchor="middle" y="11" fontSize="30" className="fill-zinc-900">
              ♪
            </text>
          </g>
        </svg>
        {order.map((node) => (
          <span
            key={node.id}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-white transition-[box-shadow,scale] duration-200 dark:bg-zinc-900 dark:ring-zinc-900",
              active === node.id && "ring-primary scale-115 dark:ring-indigo-400",
            )}
            style={{ left: `${(at[node.id].x / width) * 100}%`, top: `${(at[node.id].y / height) * 100}%` }}
          >
            <KindIcon kind={node.kind} className="size-[clamp(1.25rem,6.5cqw,2.5rem)] [&>svg]:size-1/2" />
          </span>
        ))}
      </div>
      {run.engine}
    </div>
  );
}
