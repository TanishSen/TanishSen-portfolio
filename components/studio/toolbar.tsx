import { PanelRightIcon, Share2Icon, WandSparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GraphTabs } from "./graph-tabs";
import { useStudio } from "./studio-context";

interface ToolbarProps {
  panelOpen: boolean;
  onTogglePanel: () => void;
}

/** The top of the frame: which graph is open, and what can be done with it. */
export function Toolbar({ panelOpen, onTogglePanel }: ToolbarProps) {
  const { share, tidy } = useStudio();
  return (
    <div className="flex items-center gap-2 border-b border-zinc-200 p-2 dark:border-zinc-800">
      <GraphTabs />
      <div className="ml-auto flex flex-none items-center gap-1 max-md:hidden">
        <Button variant="ghost" className="px-4" onClick={tidy}>
          <WandSparklesIcon aria-hidden="true" />
          <span className="max-lg:sr-only">Tidy up</span>
        </Button>
        <Button variant="ghost" className="px-4" onClick={share}>
          <Share2Icon aria-hidden="true" />
          <span className="max-lg:sr-only">Copy a link</span>
        </Button>
        <Button variant="outline" className="px-4 max-lg:hidden" aria-expanded={panelOpen} aria-controls="studio-panel" onClick={onTogglePanel}>
          <PanelRightIcon aria-hidden="true" />
          {panelOpen ? "Hide details" : "Details"}
        </Button>
      </div>
    </div>
  );
}
