import { useViewport } from "@xyflow/react";
import { ROW } from "@/lib/studio/grid";

const LINES = [-28, -14, 0, 14, 28];

/** One music staff behind every row of cards. It moves and zooms with the canvas. */
export function Staff() {
  const { x, y, zoom } = useViewport();
  const height = ROW * zoom;
  return (
    <svg aria-hidden="true" className="studio-staff text-primary/15 dark:text-indigo-300/15">
      <pattern id="studio-staff" width="64" height={height} patternUnits="userSpaceOnUse" patternTransform={`translate(${x} ${y - height / 2})`}>
        {LINES.map((line) => (
          <path key={line} d={`M0 ${height / 2 + line * zoom}H64`} stroke="currentColor" strokeWidth="1" />
        ))}
      </pattern>
      <rect width="100%" height="100%" fill="url(#studio-staff)" />
    </svg>
  );
}
