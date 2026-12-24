"use client";

import { PlayIcon, SquareIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Flow } from "@/lib/flow/types";
import { cn } from "@/lib/utils";
import { FlowMap, kindName } from "./flow-map";
import { passedSoFar, useRun } from "./use-run";

interface FlowPlayerProps {
  flow: Flow;
  /** Adds a link that opens this flow in the studio, which holds the agent projects. */
  editable?: boolean;
  /** Above keeps the play button in place when graphs of different heights share a panel. */
  controls?: "above" | "below";
  /** Draws the graph the first time it scrolls into view. Read on mount. */
  drawIn?: boolean;
  className?: string;
}

/** A flow you can play: press the button and one request travels the whole path. */
export function FlowPlayer({ flow, editable = true, controls = "below", drawIn, className }: FlowPlayerProps) {
  const root = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const run = useRun(flow, root, { drawIn });
  const { load } = run;

  // One screen before the graph is reached, so it is ready to draw itself and a press plays at once.
  useEffect(() => {
    if (!root.current) return;
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      load();
    }, { rootMargin: "100% 0px" });
    near.observe(root.current);
    return () => near.disconnect();
  }, [load]);

  const activeId = run.step >= 0 ? flow.path[run.step] : picked;
  const node = flow.nodes.find((n) => n.id === activeId);

  const bar = (
    <div className={cn("flex flex-col gap-4 lg:flex-row lg:items-center", controls === "above" ? "mb-8" : "mt-6")}>
      <div className="flex shrink-0 flex-wrap gap-3">
        {/* As wide as its longest label, so nothing beside it moves when a run starts. */}
        <Button
          className="min-w-40"
          onClick={() => {
            setPicked(null);
            if (run.playing) run.stop();
            else run.play();
          }}
        >
          {run.playing ? <SquareIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
          {run.playing ? "Stop" : run.step >= 0 ? "Play again" : "Play a request"}
        </Button>
        {editable && (
          <Button variant="outline" asChild>
            <Link href={`/studio?flow=${flow.id}`}>Open in the studio</Link>
          </Button>
        )}
      </div>
      <p aria-live="polite" className="min-h-12 text-zinc-600 lg:content-center dark:text-zinc-400">
        {node ? (
          <>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{node.label}</strong>
            <span className="sr-only"> ({kindName(node)})</span>
            {/* On a phone the list already shows this next to the step. */}
            <span className="max-md:sr-only">. {node.detail}</span>
          </>
        ) : (
          <>Example: “{flow.example}”</>
        )}
      </p>
    </div>
  );

  return (
    <div className={className}>
      {controls === "above" && bar}
      <FlowMap
        ref={root}
        flow={flow}
        active={activeId}
        working={run.playing}
        passed={passedSoFar(flow.path, run.step)}
        onSelect={(n) => {
          run.finishDrawing();
          run.stop();
          setPicked((p) => (p === n.id ? null : n.id));
        }}
      />
      {controls === "below" && bar}
      {run.engine}
    </div>
  );
}
