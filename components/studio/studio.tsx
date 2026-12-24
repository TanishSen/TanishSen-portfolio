"use client";

import { ReactFlowProvider } from "@xyflow/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Canvas } from "./canvas";
import { CanvasControls } from "./canvas-controls";
import { CodePanel } from "./code-panel";
import { PaletteRow } from "./palette";
import { PresetPills } from "./preset-pills";
import { SidePanel } from "./side-panel";
import { FRAME, StudioSkeleton } from "./skeleton";
import { StatusBar } from "./status-bar";
import { StudioContext } from "./studio-context";
import { Toolbar } from "./toolbar";
import { useEditor } from "./use-editor";
import { useOpening, type OpeningProps } from "./use-opening";

export default function Studio() {
  const { opening, setAddress } = useOpening();
  if (!opening) return <StudioSkeleton />;
  return (
    <ReactFlowProvider>
      <TooltipProvider delayDuration={400}>
        <Editor opening={opening} setAddress={setAddress} />
      </TooltipProvider>
    </ReactFlowProvider>
  );
}

function Editor(props: OpeningProps) {
  const { studio, stage, canvas, view, notice, spoken, tab, setTab, panelOpen, setPanelOpen, canUndo, canRedo, onKeyDown } = useEditor(props);

  return (
    <StudioContext value={studio}>
      <div className="studio mt-8" onKeyDown={onKeyDown}>
        <PresetPills />
        <div className={cn(FRAME, "mt-6")}>
          <Toolbar canUndo={canUndo} canRedo={canRedo} panelOpen={panelOpen} onTogglePanel={() => setPanelOpen(!panelOpen)} />
          <PaletteRow />
          <div className="lg:flex">
            <div ref={stage} className="min-w-0 flex-1">
              <Canvas box={canvas} view={view}>
                <CanvasControls view={view} />
              </Canvas>
              <StatusBar notice={notice} />
            </div>
            <SidePanel tab={tab} onTab={setTab} open={panelOpen} />
          </div>
        </div>
        <p className="mt-3 text-center text-sm text-pretty text-zinc-600 dark:text-zinc-400">
          Your graph stays in this browser.{" "}
          <span className="max-lg:hidden">
            Pull the dot on the right of a step to connect it. Hold Ctrl or ⌘ and scroll to zoom.
          </span>
        </p>
        <span role="status" className="sr-only">
          {spoken}
        </span>
        <CodePanel />
      </div>
    </StudioContext>
  );
}
