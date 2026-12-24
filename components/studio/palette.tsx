import { KIND_LOOK } from "@/components/flow/kind";
import { KIND_LABEL, type NodeKind } from "@/lib/flow/types";
import { KINDS, KIND_HELP } from "@/lib/studio/graph";
import { MAX } from "@/lib/studio/limits";
import { cn } from "@/lib/utils";
import { DRAG_TYPE } from "./canvas";
import { useStudio } from "./studio-context";

const chip =
  "border border-zinc-200 bg-white text-zinc-800 transition-[border-color,background-color,scale] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 [@media(hover:hover)]:hover:border-primary dark:[@media(hover:hover)]:hover:border-indigo-400/60";

function Icon({ kind, className }: { kind: NodeKind; className: string }) {
  const { icon: KindIcon, tint } = KIND_LOOK[kind];
  return (
    <span aria-hidden="true" className={cn("grid flex-none place-items-center rounded-full bg-gradient-to-br", tint, className)}>
      <KindIcon className="size-4" />
    </span>
  );
}

/** One row above the canvas. Press a kind to add it after the picked step, or drag it to a place. */
export function PaletteRow() {
  const { add, graph } = useStudio();
  return (
    <div role="group" aria-label="Add a step" className="flex flex-wrap items-center gap-2 border-b border-zinc-200 p-3 max-md:hidden dark:border-zinc-800">
      <span aria-hidden="true" className="mr-1 text-sm font-medium text-zinc-600 dark:text-zinc-400">
        Add a step
      </span>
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
          className={cn(chip, "inline-flex h-11 cursor-grab items-center gap-2 rounded-full pr-4 pl-2 text-sm font-medium")}
        >
          <Icon kind={kind} className="size-7" />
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
              <Icon kind={kind} className="size-9" />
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
