import { ViewportPortal } from "@xyflow/react";
import type { Line } from "@/lib/studio/types";

/** One amber note for every line the request is on. `usePlayback` moves them. */
export function Notes({ lines }: { lines: Line[] }) {
  return (
    <ViewportPortal>
      {lines.map((line) => (
        <span
          key={line.id}
          data-note={line.id}
          aria-hidden="true"
          className="bg-accent invisible absolute top-0 left-0 -mt-[13px] -ml-[13px] grid size-[26px] place-items-center rounded-full text-lg leading-none text-zinc-900"
        >
          ♪
        </span>
      ))}
    </ViewportPortal>
  );
}
