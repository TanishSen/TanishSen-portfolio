import { StepTile } from "@/components/flow/kind";
import { KIND_LABEL } from "@/lib/flow/types";
import { KINDS, KIND_HELP } from "@/lib/studio/graph";
import { MAX } from "@/lib/studio/limits";
import { cn } from "@/lib/utils";
import { DRAG_TYPE } from "./canvas";
import { useStudio } from "./studio-context";

const chip =
  "border border-zinc-200 bg-white text-zinc-800 transition-[border-color,background-color,scale] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 [@media(hover:hover)]:hover:border-primary dark:[@media(hover:hover)]:hover:border-indigo-400/60";

/** Floats over the bottom of the canvas. Press a kind to add it after the picked step, or drag it to a place. */
export function PaletteDock() {
  const { add, graph } = useStudio();
  return (
    <div
      role="group"
      aria-label="Add a step"
      className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-lg shadow-zinc-950/8 max-md:hidden dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/40"
    >
      {KINDS.map((kind) => (
        <button
          key={kind}
          type="button"
          title={KIND_HELP[kind]}
          disabled={graph.steps.length >= MAX.steps}
          draggable
          onDragStart={(event) => {
            event.dataTransfer.setData(DRAG_TYPE, kind);
            event.dataTransfer.effectAllowed = "copy";
          }}
          onClick={() => add(kind)}
          className="group flex w-16 cursor-grab flex-col items-center gap-1.5 rounded-xl pt-2 pb-1.5 text-xs font-medium text-zinc-700 transition-[background-color,scale] duration-150 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 dark:text-zinc-300 [@media(hover:hover)]:hover:bg-zinc-100 dark:[@media(hover:hover)]:hover:bg-zinc-800"
        >
          <StepTile kind={kind} className="size-8 rounded-[0.5625rem] transition-transform duration-200 ease-out motion-safe:[@media(hover:hover)]:group-hover:-translate-y-0.5" />
          {KIND_LABEL[kind]}
        </button>
      ))}
    </div>
  );
}

/** The same steps as a list with a line about each, for phones. */
export function PaletteList() {
  const { add, graph, picked } = useStudio();
  const isFull = graph.steps.length >= MAX.steps;
  return (
    <>
      <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
        {isFull
          ? `A graph can hold ${MAX.steps} steps, and this one is full.`
          : picked?.type === "step"
            ? "The new step goes after the one you picked."
            : "Pick a step on the canvas to add the new one after it."}
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {KINDS.map((kind) => (
          <li key={kind}>
            <button type="button" disabled={isFull} onClick={() => add(kind)} className={cn(chip, "flex w-full items-center gap-3 rounded-xl p-2.5 text-left")}>
              <StepTile kind={kind} />
              <span>
                <span className="block text-sm font-semibold">{KIND_LABEL[kind]}</span>
                <span className="block text-sm text-zinc-600 dark:text-zinc-400">{KIND_HELP[kind]}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
