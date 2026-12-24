import type { CSSProperties, Ref } from "react";
import { bounds, placeTall, placeWide, type Placed } from "@/lib/flow/layout";
import { KIND_LABEL, type Flow, type FlowNode } from "@/lib/flow/types";
import { cn } from "@/lib/utils";
import { EDGE_COLOR, KindIcon } from "./kind";

interface FlowMapProps {
  flow: Flow;
  /** The node that is selected or that the run has reached. */
  active?: string | null;
  /** Shows the sound bars on the active node. */
  working?: boolean;
  /** Nodes and edges a run has passed. Without it, everything is drawn in full. */
  passed?: ReadonlySet<string> | null;
  onSelect?: (node: FlowNode) => void;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Draws a flow as cards on a music staff. Wide containers read left to right, narrow ones get a
 * list with the branches as lanes. Both are in the page and CSS picks one, so it works without
 * JavaScript and does not jump. Animations find their parts by data attribute.
 */
export function FlowMap({ flow, active, working, passed, onSelect, className, ref }: FlowMapProps) {
  const wide = placeWide(flow);
  const tall = placeTall(flow);
  const { cols } = bounds(flow);
  const Card = onSelect ? "button" : "div";

  return (
    <div ref={ref} className={cn("flow-map", className)} data-cols={cols} style={{ "--cols": cols } as CSSProperties}>
      <div className="flow-wide">
        <div className="relative mx-auto w-full" style={{ aspectRatio: `${wide.width} / ${wide.height}`, maxWidth: wide.width }}>
          <Staff top={pct(wide.main, wide.height)} />
          <Edges placed={wide} passed={passed} />
          <ul aria-label={`Steps in ${flow.title}`}>
            {wide.order.map((n) => (
              <li
                key={n.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: pct(wide.at[n.id].x, wide.width), top: pct(wide.at[n.id].y, wide.height) }}
              >
                <Card
                  data-node={n.id}
                  {...(onSelect && { type: "button" as const, "aria-pressed": active === n.id, onClick: () => onSelect(n) })}
                  className={cn(
                    "relative flex h-[5.75rem] w-[min(8.25rem,calc(100cqw/var(--cols)*0.92))] flex-col items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-1.5 text-center shadow-sm transition-[border-color,box-shadow,scale] duration-200 dark:border-zinc-700/70 dark:bg-zinc-900",
                    onSelect && "cursor-pointer active:scale-[0.97] [@media(hover:hover)]:hover:border-primary dark:[@media(hover:hover)]:hover:border-indigo-400/60",
                    active === n.id && "border-primary shadow-primary/25 scale-105 shadow-lg dark:border-indigo-400",
                  )}
                >
                  <span className={cn("contents", isDim(passed, n.id) && active !== n.id && "*:opacity-45")}>
                    <KindIcon kind={n.kind} className="transition-opacity duration-300" />
                    <span className="text-sm leading-tight font-semibold text-zinc-900 transition-opacity duration-300 dark:text-zinc-100">
                      {n.label}
                    </span>
                  </span>
                  {working && active === n.id && <SoundBars className="absolute top-2 right-2" />}
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flow-tall">
        <div className="relative" style={{ height: tall.height }}>
          <div className="absolute inset-y-0 left-0" style={{ width: tall.width }}>
            <Edges placed={tall} passed={passed} />
          </div>
          <ol aria-label={`Steps in ${flow.title}`}>
            {tall.order.map((n) => (
              <li key={n.id} data-node={n.id} className="absolute inset-x-0" style={{ top: tall.at[n.id].y }}>
                <span
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-4 ring-white transition-[box-shadow,scale] duration-200 dark:bg-zinc-900 dark:ring-zinc-900",
                    active === n.id && "ring-primary/40 scale-110 dark:ring-indigo-400/50",
                  )}
                  style={{ left: tall.at[n.id].x }}
                >
                  <KindIcon kind={n.kind} />
                </span>
                <span className="absolute right-0 -translate-y-3" style={{ left: tall.width + 14 }}>
                  <span className="flex items-center gap-2 leading-tight font-semibold text-zinc-900 dark:text-zinc-100">
                    {n.label}
                    {working && active === n.id && <SoundBars />}
                  </span>
                  <span className="mt-1 line-clamp-3 text-sm leading-snug text-zinc-600 dark:text-zinc-400">{n.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/** Five thin lines behind the main row, like the sheet music on the About card. */
function Staff({ top }: { top: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 flex -translate-y-1/2 flex-col gap-3.5" style={{ top }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} data-staff className="bg-primary/15 h-px w-full dark:bg-indigo-300/15" />
      ))}
    </div>
  );
}

function Edges({ placed, passed }: { placed: Placed; passed?: ReadonlySet<string> | null }) {
  return (
    <svg viewBox={`0 0 ${placed.width} ${placed.height}`} className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden="true">
      {placed.edges.map(({ key, edge, d }) => (
        <path
          key={key}
          data-edge={key}
          d={d}
          strokeWidth={2.5}
          strokeLinecap="round"
          className={cn("transition-opacity duration-300", EDGE_COLOR[edge.tint ?? "primary"])}
          style={{ opacity: isDim(passed, key) ? 0.25 : 0.9 }}
        />
      ))}
      <g data-note style={{ visibility: "hidden" }}>
        <circle r="13" className="fill-accent" />
        <text textAnchor="middle" y="6.5" fontSize="18" className="fill-zinc-900">
          ♪
        </text>
      </g>
    </svg>
  );
}

function SoundBars({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex h-4 items-end", className)}>
      <span className="music-bar" />
      <span className="music-bar" />
      <span className="music-bar" />
    </span>
  );
}

export const kindName = (n: FlowNode) => KIND_LABEL[n.kind];

const isDim = (passed: ReadonlySet<string> | null | undefined, key: string) => Boolean(passed && !passed.has(key));
const pct = (n: number, of: number) => `${(n / of) * 100}%`;
