import { Background, ReactFlow, useKeyPress, useReactFlow } from "@xyflow/react";
import { useMemo, useState, type ComponentProps, type DragEvent, type ReactNode, type RefObject } from "react";
import { KIND_LABEL, type NodeKind } from "@/lib/flow/types";
import type { Curve } from "@/lib/flow/path";
import { lineWay } from "@/lib/studio/geometry";
import { KINDS, findStep, nameOf, outgoing } from "@/lib/studio/graph";
import { CARD, SNAP } from "@/lib/studio/grid";
import type { Graph, Line } from "@/lib/studio/types";
import { cn } from "@/lib/utils";
import { LineView, type LineEdge } from "./line";
import { CANVAS_HEIGHT } from "./skeleton";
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
  { type: "source", position: "bottom", x: CARD.width / 2, y: CARD.height, width: 1, height: 1 },
  { type: "target", position: "top", x: CARD.width / 2, y: 0, width: 1, height: 1 },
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

  const lines = useLines();
  const nodes = useNodes(isTouch);
  const edges = useEdges(lines);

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
      className={cn("studio-canvas relative isolate scroll-mt-20 focus-visible:-outline-offset-2", CANVAS_HEIGHT)}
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
        <Background gap={2 * SNAP} size={1.5} />
      </ReactFlow>
      {children}
    </div>
  );
}

interface DrawnLine {
  line: Line;
  way: Curve;
  isLit: boolean;
}

/** Every line with its way around the cards. The ones a run has passed are navy, or else those of the picked step. */
function useLines(): DrawnLine[] {
  const { graph, picked, player } = useStudio();
  const run = player.playback?.run;
  const ways = useMemo(
    () =>
      graph.lines.flatMap((line) => {
        const from = findStep(graph, line.from);
        const to = findStep(graph, line.to);
        if (!from || !to) return [];
        return [{ line, way: lineWay(from, to, graph.steps.filter((s) => s !== from && s !== to)) }];
      }),
    [graph],
  );
  return useMemo(() => {
    const isLit = (line: Line) => (run ? run.passed.has(line.id) : picked !== null && [line.id, line.from, line.to].includes(picked.id));
    // Branches share a piece of line, so the navy ones go on top.
    return ways.map((w) => ({ ...w, isLit: isLit(w.line) })).sort((a, b) => Number(a.isLit) - Number(b.isLit));
  }, [ways, run, picked]);
}

function useNodes(isTouch: boolean): StepNode[] {
  const { graph, picked, issues, player } = useStudio();
  const run = player.playback?.run;
  const isWorking = player.playback?.phase !== "over";
  return useMemo(() => {
    const troubled = new Set(issues.map((i) => i.stepId));
    return graph.steps.map((step): StepNode => {
      const selected = picked?.type === "step" && picked.id === step.id;
      const isActive = Boolean(run?.active.includes(step.id));
      return {
        id: step.id,
        type: "step",
        position: { x: step.x, y: step.y },
        data: {
          step,
          state: !run ? "idle" : isActive && isWorking ? "working" : run.passed.has(step.id) ? "done" : "waiting",
          isActive,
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

function useEdges(lines: DrawnLine[]): LineEdge[] {
  const { picked, inspect } = useStudio();
  return useMemo(() => {
    const onPick = (id: string) => inspect({ type: "line", id });
    return lines.map(({ line, way, isLit }) => ({
      id: line.id,
      type: "line",
      source: line.from,
      target: line.to,
      selected: picked?.type === "line" && picked.id === line.id,
      data: { line, way, isLit, onPick },
    }));
  }, [lines, picked, inspect]);
}
