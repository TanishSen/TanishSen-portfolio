import type { CSSProperties } from "react";
import type { Flow } from "@/lib/flow/types";
import { cn } from "@/lib/utils";

interface RunBarProps {
  flow: Flow;
  /** Index in `flow.path`, or -1 before the first run. */
  step: number;
  onSeek: (step: number) => void;
}

/**
 * One piece for each step of the run. Press or drag to go to any of them. The idea is from Agent Trace by
 * n1m4mz: https://21st.dev/@n1m4mz/components/agent-trace
 */
export function RunBar({ flow, step, onSeek }: RunBarProps) {
  const { path, nodes } = flow;
  const name = (i: number) => nodes.find((n) => n.id === path[i])?.label;
  return (
    <div className="relative flex h-11 max-w-md items-center gap-1 rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-current">
      {path.map((id, i) => (
        <span
          key={`${id}-${i}`}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-[background-color,scale] duration-200",
            i <= step ? "bg-primary dark:bg-indigo-400" : "bg-zinc-300 dark:bg-zinc-700",
            i === step && "scale-y-[1.75]",
          )}
        />
      ))}
      <input
        type="range"
        min={0}
        max={path.length - 1}
        value={Math.max(step, 0)}
        aria-label="Step of the run"
        aria-valuetext={step < 0 ? "Not started" : `${step + 1} of ${path.length}, ${name(step)}`}
        onChange={(event) => onSeek(Number(event.target.value))}
        // A press on the first piece changes no value.
        onClick={(event) => step < 0 && onSeek(Number(event.currentTarget.value))}
        // As wide as one piece, so the pointer and the pieces agree.
        style={{ "--thumb": `${100 / path.length}%` } as CSSProperties}
        className="run-bar absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </div>
  );
}
