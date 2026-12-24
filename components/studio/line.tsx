import { EdgeLabelRenderer, type Edge, type EdgeProps } from "@xyflow/react";
import { memo } from "react";
import { ARROW_HEAD, EDGE_COLOR, LINE_COLOR, PACKET } from "@/components/flow/kind";
import type { Curve } from "@/lib/flow/path";
import type { Line } from "@/lib/studio/types";
import { cn } from "@/lib/utils";

export type LineEdge = Edge<
  {
    line: Line;
    way: Curve;
    /** Navy: the run has passed it, or it belongs to the step that is picked. */
    isLit: boolean;
    onPick: (id: string) => void;
  },
  "line"
>;

/** A line and its condition. A run draws the navy one on top of it from one step to the next. */
export const LineView = memo(function LineView({ id, data, selected }: EdgeProps<LineEdge>) {
  if (!data) return null;
  const { line, way, isLit, onPick } = data;
  const color = !isLit && line.tint ? EDGE_COLOR[line.tint] : LINE_COLOR[isLit ? "lit" : "quiet"].stroke;
  return (
    <>
      <g
        fill="none"
        strokeWidth={selected ? 3.5 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("transition-[stroke] duration-300", color)}
      >
        <path data-line={id} d={way.d} />
        {way.head && <path d={ARROW_HEAD} transform={`translate(${way.head.x} ${way.head.y}) rotate(${way.head.angle})`} />}
      </g>
      <path data-beam={id} d={way.d} fill="none" strokeWidth={3} strokeLinecap="round" className={cn("invisible", LINE_COLOR.lit.stroke)} />
      <circle data-packet={id} r={7.5} strokeWidth={3} className={PACKET} />
      <path d={way.d} className="react-flow__edge-interaction" fill="none" strokeOpacity={0} strokeWidth={26} />
      {line.label && (
        <EdgeLabelRenderer>
          <button
            type="button"
            tabIndex={-1}
            onClick={() => onPick(id)}
            className={cn(
              "nodrag nopan pointer-events-auto absolute top-0 left-0 max-w-36 cursor-pointer truncate rounded-full border border-zinc-200 bg-white px-3 text-[0.8125rem] leading-6.5 font-medium text-zinc-600 transition-[border-color,color] duration-200 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400",
              isLit && "border-amber-400 bg-amber-400 text-zinc-950 dark:border-amber-400 dark:bg-amber-400 dark:text-zinc-950",
            )}
            style={{ transform: `translate(-50%, -50%) translate(${way.middle.x}px, ${way.middle.y}px)` }}
          >
            {line.label}
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  );
});
