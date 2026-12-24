import { ReactFlow, useKeyPress, useReactFlow } from "@xyflow/react";
import { useMemo, useState, type ComponentProps, type DragEvent, type ReactNode, type RefObject } from "react";
import { KIND_LABEL, type NodeKind } from "@/lib/flow/types";
import { lineCurve } from "@/lib/studio/geometry";
import { KINDS, findStep, nameOf, outgoing } from "@/lib/studio/graph";
import { CARD, SNAP } from "@/lib/studio/grid";
import { asking, leaving } from "@/lib/studio/simulate";
import type { Graph } from "@/lib/studio/types";
import { cn } from "@/lib/utils";
import { LineView, type LineEdge } from "./line";
import { Notes } from "./notes";
import { CANVAS_HEIGHT } from "./skeleton";
import { Staff } from "./staff";
import { StepCard, type StepNode } from "./step-card";
import { useStudio } from "./studio-context";
import { stepOf, useCanvasKeys } from "./use-canvas-keys";
import { useMedia } from "./use-media";
import { useTouchPan } from "./use-touch-pan";
import { SMALLEST, type StudioView } from "./use-view";

/** The type of a dragged step from the palette. */
export const DRAG_TYPE = "application/x-studio-step";

const nodeTypes = { step: StepCard };
const edgeTypes = { line: LineView };
const ZOOM_KEYS = ["Meta", "Control"];

/** Where lines are pulled from and dropped. Given up front, so the library never has to measure. */
const HANDLES = [
  { type: "source", position: "right", x: CARD.width, y: CARD.height / 2, width: 1, height: 1 },
  { type: "target", position: "left", x: 0, y: CARD.height / 2, width: 1, height: 1 },
] as StepNode["handles"];

type FlowProps = ComponentProps<typeof ReactFlow<StepNode, LineEdge>>;

export function Canvas({ box, view, children }: { box: RefObject<HTMLDivElement | null>; view: StudioView; children?: ReactNode }) {
  const { graph, dispatch, add, inspect, rename } = useStudio();
  const [connecting, setConnecting] = useState(false);
  const isTouch = useMedia("(pointer: coarse)");
  const zoomKey = useKeyPress(ZOOM_KEYS);
  const { screenToFlowPosition } = useReactFlow();
  const onKeyDown = useCanvasKeys(box, view);
  useTouchPan(box, isTouch);

  const nodes = useNodes(isTouch);
  const edges = useEdges();
  const travelling = useTravelling();

  const onNodesChange: FlowProps["onNodesChange"] = (changes) => {
    for (const { id, position } of changes.getByType("position")) {
      if (position) dispatch({ type: "move", id, to: position });
    }
  };

  function onDrop(event: DragEvent) {
    const kind = event.dataTransfer.getData(DRAG_TYPE) as NodeKind;
    if (!KINDS.includes(kind)) return;
    event.preventDefault();
    add(kind, screenToFlowPosition({ x: event.clientX, y: event.clientY }));
  }

  return (
    <div
      ref={box}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onFocus={(event) => {
        const step = findStep(graph, stepOf(event.target));
        if (step && event.target.matches(":focus-visible")) view.bring(step);
      }}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes(DRAG_TYPE)) event.preventDefault();
      }}
      onDrop={onDrop}
      data-touch={isTouch || undefined}
      data-connecting={connecting || undefined}
      className={cn("studio-canvas relative isolate scroll-mt-20 outline-none", CANVAS_HEIGHT)}
    >
      <ReactFlow<StepNode, LineEdge>
        aria-label={`${graph.title || "Your graph"}. Press Tab to go from step to step. Arrow keys move a step, Enter opens it and Delete removes it.`}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodeOrigin={[0.5, 0.5]}
        onNodesChange={onNodesChange}
        onInit={() => view.open(graph)}
        onNodeClick={(_, { id }) => inspect({ type: "step", id })}
        onNodeDragStart={(_, { id }) => dispatch({ type: "pick", picked: { type: "step", id } })}
        onNodeDragStop={() => dispatch({ type: "settle" })}
        onNodeDoubleClick={(_, { id }) => rename(id)}
        onEdgeClick={(_, { id }) => inspect({ type: "line", id })}
        onPaneClick={() => dispatch({ type: "pick", picked: null })}
        onConnect={({ source, target }) => dispatch({ type: "connect", from: source, to: target })}
        onConnectStart={() => setConnecting(true)}
        onConnectEnd={() => setConnecting(false)}
        connectOnClick={false}
        nodeDragThreshold={4}
        snapToGrid
        snapGrid={[SNAP, SNAP]}
        minZoom={SMALLEST}
        maxZoom={2}
        zoomOnScroll={false}
        zoomOnDoubleClick={false}
        zoomActivationKeyCode={ZOOM_KEYS}
        // The wheel belongs to the page, unless a zoom key is held.
        preventScrolling={zoomKey}
        panOnDrag={!isTouch}
        edgesFocusable={false}
        disableKeyboardA11y
        deleteKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode={null}
      >
        <Staff />
        <Notes lines={travelling} />
      </ReactFlow>
      {children}
    </div>
  );
}

function useNodes(isTouch: boolean): StepNode[] {
  const { graph, picked, issues, player } = useStudio();
  const run = player.playback?.run;
  const isWorking = player.playback?.phase !== "over";
  return useMemo(() => {
    const troubled = new Set(issues.map((i) => i.stepId));
    return graph.steps.map((step): StepNode => {
      const selected = picked?.type === "step" && picked.id === step.id;
      const active = run?.active.includes(step.id);
      return {
        id: step.id,
        type: "step",
        position: { x: step.x, y: step.y },
        data: {
          step,
          run: run ? (active ? (isWorking ? "working" : "active") : run.passed.has(step.id) ? null : "dim") : null,
          hasIssue: troubled.has(step.id),
        },
        selected,
        draggable: !isTouch || selected,
        width: CARD.width,
        height: CARD.height,
        measured: CARD,
        handles: HANDLES,
        ariaRole: "button",
        ariaLabel: describe(graph, step),
        domAttributes: { "aria-pressed": selected, "aria-roledescription": undefined },
      };
    });
  }, [graph, picked, issues, run, isWorking, isTouch]);
}

/** Says where a step leads, because the lines cannot be seen by everyone. */
function describe(graph: Graph, step: Graph["steps"][number]) {
  const next = outgoing(graph, step).flatMap((l) => findStep(graph, l.to) ?? []);
  const list = new Intl.ListFormat("en").format(next.map(nameOf));
  return `${nameOf(step)}, ${KIND_LABEL[step.kind]}. ${list ? `Goes to ${list}.` : "Nothing after it."}`;
}

function useEdges(): LineEdge[] {
  const { graph, picked, player, inspect } = useStudio();
  const run = player.playback?.run;
  return useMemo(() => {
    const onPick = (id: string) => inspect({ type: "line", id });
    return graph.lines.flatMap((line): LineEdge[] => {
      const from = findStep(graph, line.from);
      const to = findStep(graph, line.to);
      if (!from || !to) return [];
      return [
        {
          id: line.id,
          type: "line",
          source: line.from,
          target: line.to,
          selected: picked?.type === "line" && picked.id === line.id,
          data: { line, curve: lineCurve(from, to), dim: Boolean(run && !run.passed.has(line.id)), onPick },
        },
      ];
    });
  }, [graph, picked, run, inspect]);
}

/** The lines the request is on right now. */
function useTravelling() {
  const { graph, player } = useStudio();
  const { playback } = player;
  if (playback?.phase === "move") return leaving(graph, playback.run);
  if (playback?.phase === "work") return asking(graph, playback.run);
  return [];
}
