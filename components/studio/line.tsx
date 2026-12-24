import { EdgeLabelRenderer, type Edge, type EdgeProps } from "@xyflow/react";
import { memo } from "react";
import { EDGE_COLOR } from "@/components/flow/kind";
import type { Curve } from "@/lib/studio/geometry";
import type { Line } from "@/lib/studio/types";
import { cn } from "@/lib/utils";

export type LineEdge = Edge<{ line: Line; curve: Curve; dim: boolean; onPick: (id: string) => void }, "line">;

/** A thin curve with an arrow head, and its condition in the middle. */
export const LineView = memo(function LineView({ id, data, selected }: EdgeProps<LineEdge>) {
  if (!data) return null;
  const { line, curve, dim, onPick } = data;
  return (
    <>
      <g
        fill="none"
        strokeWidth={selected ? 4 : 2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={dim ? 0.25 : 0.9}
        className={cn("transition-opacity duration-300", EDGE_COLOR[line.tint ?? "primary"])}
      >
        <path data-line={id} d={curve.d} />
        <path d="M-7 -5L0 0L-7 5" transform={`translate(${curve.end.x} ${curve.end.y}) rotate(${curve.angle})`} />
      </g>
      <path d={curve.d} className="react-flow__edge-interaction" fill="none" strokeOpacity={0} strokeWidth={26} />
      {line.label && (
        <EdgeLabelRenderer>
          <button
            type="button"
            tabIndex={-1}
            onClick={() => onPick(id)}
            className={cn(
              "nodrag nopan pointer-events-auto absolute top-0 left-0 max-w-36 cursor-pointer truncate rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-sm text-zinc-700 transition-[border-color,color] duration-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
              selected && "border-primary dark:border-indigo-400",
              // Not see-through, or the line would cross the words.
              dim && "text-zinc-500 dark:text-zinc-400",
            )}
            style={{ transform: `translate(-50%, -50%) translate(${curve.middle.x}px, ${curve.middle.y}px)` }}
          >
            {line.label}
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  );
});
