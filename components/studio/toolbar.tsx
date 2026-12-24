import { PanelRightIcon, PlayIcon, Redo2Icon, Share2Icon, SquareIcon, Undo2Icon, WandSparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Hint } from "./hint";
import { useStudio } from "./studio-context";

interface ToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  panelOpen: boolean;
  onTogglePanel: () => void;
}

export function Toolbar({ canUndo, canRedo, panelOpen, onTogglePanel }: ToolbarProps) {
  const { undo, redo, player, share, tidy, graph } = useStudio();
  const { playback, play, stop } = player;
  const isPlaying = playback !== null && playback.phase !== "over";

  return (
    <div className="flex items-center gap-1 border-b border-zinc-200 p-3 sm:gap-2 dark:border-zinc-800">
      <Button className="min-w-40" disabled={graph.steps.length === 0} onClick={isPlaying ? stop : play}>
        {isPlaying ? <SquareIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
        {isPlaying ? "Stop" : playback ? "Play again" : "Play a request"}
      </Button>
      <p className="ml-2 text-sm text-zinc-600 max-xl:hidden dark:text-zinc-400">This is a simulation. No model is called.</p>

      <div className="ml-auto flex items-center gap-1">
        <Hint text="Undo">
          <Button variant="ghost" size="icon" aria-label="Undo" disabled={!canUndo} onClick={undo}>
            <Undo2Icon aria-hidden="true" />
          </Button>
        </Hint>
        <Hint text="Redo">
          <Button variant="ghost" size="icon" aria-label="Redo" disabled={!canRedo} onClick={redo}>
            <Redo2Icon aria-hidden="true" />
          </Button>
        </Hint>
        <Button variant="ghost" className="px-4 max-md:hidden" onClick={tidy}>
          <WandSparklesIcon aria-hidden="true" />
          Tidy up
        </Button>
        <Button variant="ghost" className="px-4 max-md:hidden" onClick={share}>
          <Share2Icon aria-hidden="true" />
          Copy a link
        </Button>
        <Button variant="outline" className="px-4 max-lg:hidden" aria-expanded={panelOpen} aria-controls="studio-panel" onClick={onTogglePanel}>
          <PanelRightIcon aria-hidden="true" />
          {panelOpen ? "Hide details" : "Details"}
        </Button>
      </div>
    </div>
  );
}
