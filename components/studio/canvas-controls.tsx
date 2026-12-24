import { MaximizeIcon, MinusIcon, PlusIcon, Redo2Icon, Undo2Icon, type LucideIcon } from "lucide-react";
import { Hint } from "./hint";
import { useStudio } from "./studio-context";
import type { StudioView } from "./use-view";

interface CanvasControlsProps {
  view: StudioView;
  canUndo: boolean;
  canRedo: boolean;
}

const group = "flex overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900";

export function CanvasControls({ view, canUndo, canRedo }: CanvasControlsProps) {
  const { graph, undo, redo } = useStudio();
  return (
    <div className="absolute top-3 right-3 z-10 flex gap-2">
      <div className={group}>
        <Control name="Undo" icon={Undo2Icon} disabled={!canUndo} onClick={undo} />
        <Control name="Redo" icon={Redo2Icon} disabled={!canRedo} onClick={redo} />
      </div>
      <div className={group}>
        <Control name="Zoom out" icon={MinusIcon} onClick={view.zoomOut} />
        <Control name="Zoom in" icon={PlusIcon} onClick={view.zoomIn} />
        <Control name="Show the whole graph" icon={MaximizeIcon} onClick={() => view.fit(graph)} />
      </div>
    </div>
  );
}

function Control({ name, icon: Icon, disabled, onClick }: { name: string; icon: LucideIcon; disabled?: boolean; onClick: () => void }) {
  return (
    <Hint text={name}>
      <button
        type="button"
        aria-label={name}
        disabled={disabled}
        onClick={onClick}
        className="grid size-11 place-items-center text-zinc-700 transition-colors duration-150 hover:bg-zinc-100 focus-visible:-outline-offset-2 active:bg-zinc-200 disabled:pointer-events-none disabled:text-zinc-400 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:active:bg-zinc-700 dark:disabled:text-zinc-600"
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
    </Hint>
  );
}
