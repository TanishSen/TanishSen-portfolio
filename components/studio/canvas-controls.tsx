import { MaximizeIcon, MinusIcon, PlusIcon } from "lucide-react";
import { useStudio } from "./studio-context";
import { Hint } from "./hint";
import type { StudioView } from "./use-view";

const button =
  "grid size-11 place-items-center text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 focus-visible:-outline-offset-2 active:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:active:bg-zinc-700";

export function CanvasControls({ view }: { view: StudioView }) {
  const { graph } = useStudio();
  return (
    <div className="absolute top-3 right-3 z-10 flex overflow-hidden rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <Hint text="Zoom out">
        <button type="button" aria-label="Zoom out" onClick={view.zoomOut} className={button}>
          <MinusIcon aria-hidden="true" className="size-4" />
        </button>
      </Hint>
      <Hint text="Zoom in">
        <button type="button" aria-label="Zoom in" onClick={view.zoomIn} className={button}>
          <PlusIcon aria-hidden="true" className="size-4" />
        </button>
      </Hint>
      <Hint text="Show the whole graph">
        <button type="button" aria-label="Show the whole graph" onClick={() => view.fit(graph)} className={button}>
          <MaximizeIcon aria-hidden="true" className="size-4" />
        </button>
      </Hint>
    </div>
  );
}
