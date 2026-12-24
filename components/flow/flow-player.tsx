"use client";

import { PlayIcon, SquareIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { KIND_LABEL, type Flow } from "@/lib/flow/types";
import { onCue } from "@/lib/flow/cue";
import { cn } from "@/lib/utils";
import { AgentGraph } from "./agent-graph";
import { useFollow } from "./use-follow";
import { passedSoFar, useRun } from "./use-run";

interface FlowPlayerProps {
  flow: Flow;
  /** Adds a link that opens this flow in the studio, which holds the agent projects. */
  editable?: boolean;
  /** Above the play button. */
  children?: ReactNode;
  /** After the graph, or under the play button when that is beside the graph. */
  more?: ReactNode;
  /** Draws the graph the first time it scrolls into view. Read on mount. */
  drawIn?: boolean;
  className?: string;
}

/**
 * A flow you can play: press the button and one request goes the whole way. A wide container has
 * two columns, and the words and the button stay in view beside the tall graph.
 */
export function FlowPlayer({ flow, editable = true, children, more, drawIn, className }: FlowPlayerProps) {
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

  const follow = useFollow(root, run.step >= 0 ? flow.path[run.step] : null, run.playing);
  const start = useRef(() => {});
  useEffect(() => {
    start.current = () => {
      setPicked(null);
      follow();
      run.play();
    };
  });
  useEffect(() => onCue(flow.id, () => start.current()), [flow.id]);

  const activeId = run.step >= 0 ? flow.path[run.step] : picked;
  const node = flow.nodes.find((n) => n.id === activeId);

  return (
    <div className={cn("@container", className)}>
      <div className="grid gap-8 @min-[66rem]:grid-cols-[minmax(0,1fr)_46rem] @min-[66rem]:gap-12">
        <div className="contents @min-[66rem]:sticky @min-[66rem]:top-24 @min-[66rem]:block @min-[66rem]:self-start">
          <div>
            {children}
            <div className="flex flex-wrap gap-3">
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
            <p aria-live="polite" className="mt-5 min-h-12 text-pretty text-zinc-600 @min-[66rem]:min-h-18 dark:text-zinc-400">
              {node ? (
                <>
                  <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{node.label}</strong>
                  <span className="sr-only"> ({KIND_LABEL[node.kind]})</span>
                  {/* On a phone the list already shows this next to the step. */}
                  <span className="max-md:sr-only">. {node.detail}</span>
                </>
              ) : (
                <>Example: “{flow.example}”</>
              )}
            </p>
          </div>
          {more && <div className="order-1 @min-[66rem]:mt-6 @min-[66rem]:border-t @min-[66rem]:border-zinc-200 @min-[66rem]:pt-6 dark:@min-[66rem]:border-zinc-800">{more}</div>}
        </div>
        <AgentGraph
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
      </div>
      {run.engine}
    </div>
  );
}
