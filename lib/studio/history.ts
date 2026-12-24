import type { NodeKind } from "@/lib/flow/types";
import { KIND_HELP, findLine, findStep, freeSpot, freshId, freshName, lineId, spotAfter } from "./graph";
import { snap } from "./grid";
import { tidy } from "./layout";
import { MAX } from "./limits";
import type { Graph, Picked, Point, Step } from "./types";

export interface Studio {
  past: Graph[];
  now: Graph;
  future: Graph[];
  picked: Picked | null;
  /** Edits with the same tag, one after the other, are one step to undo. */
  tag: string | null;
}

type StepPatch = Partial<Pick<Step, "label" | "detail" | "kind" | "all" | "last">>;

export type Action =
  /** With `after`, the new step is connected to that one. Otherwise it goes near `at`. */
  | { type: "add"; kind: NodeKind; after?: string; at?: Point }
  | { type: "edit"; id: string; patch: StepPatch }
  | { type: "move"; id: string; to: Point }
  | { type: "duplicate"; id: string }
  | { type: "remove"; picked: Picked }
  | { type: "connect"; from: string; to: string }
  | { type: "condition"; id: string; label: string }
  | { type: "describe"; patch: Partial<Pick<Graph, "title" | "example">> }
  | { type: "open"; graph: Graph }
  | { type: "tidy" }
  | { type: "pick"; picked: Picked | null }
  /** Ends a drag or a round of typing, so the next edit is its own step to undo. */
  | { type: "settle" }
  | { type: "undo" }
  | { type: "redo" };

const DEPTH = 100;

export const startStudio = (now: Graph, before?: Graph): Studio => ({
  past: before ? [before] : [],
  now,
  future: [],
  picked: null,
  tag: null,
});

export function studioReducer(state: Studio, action: Action): Studio {
  const { now } = state;
  switch (action.type) {
    case "add": {
      if (now.steps.length >= MAX.steps) return state;
      const before = findStep(now, action.after);
      const step: Step = {
        id: freshId(now),
        kind: action.kind,
        label: freshName(now, action.kind),
        detail: KIND_HELP[action.kind],
        ...snap(before ? spotAfter(now, before) : freeSpot(now, action.at ?? { x: 0, y: 0 })),
      };
      const graph = { ...now, steps: [...now.steps, step] };
      const next = before && canConnect(graph, before.id, step.id) ? withLine(graph, before.id, step.id) : graph;
      return change(state, next, { picked: { type: "step", id: step.id } });
    }
    case "edit":
      return change(state, editStep(now, action.id, action.patch), {
        tag: `edit:${action.id}:${Object.keys(action.patch).join()}`,
      });
    case "move":
      return change(state, editStep(now, action.id, snap(action.to)), { tag: `move:${action.id}` });
    case "duplicate": {
      const step = findStep(now, action.id);
      if (!step || now.steps.length >= MAX.steps) return state;
      const copy = { ...step, id: freshId(now), ...freeSpot(now, step) };
      return change(state, { ...now, steps: [...now.steps, copy] }, { picked: { type: "step", id: copy.id } });
    }
    case "remove": {
      const { type, id } = action.picked;
      const steps = type === "step" ? now.steps.filter((s) => s.id !== id) : now.steps;
      const lines = now.lines.filter((l) => (type === "line" ? l.id !== id : l.from !== id && l.to !== id));
      return change(state, { ...now, steps, lines });
    }
    case "connect":
      return canConnect(now, action.from, action.to) ? change(state, withLine(now, action.from, action.to)) : state;
    case "condition":
      return change(
        state,
        {
          ...now,
          lines: now.lines.map((l) => (l.id === action.id ? { ...l, label: action.label.slice(0, MAX.condition) } : l)),
        },
        { tag: `condition:${action.id}` },
      );
    case "describe":
      return change(state, { ...now, ...action.patch }, { tag: `describe:${Object.keys(action.patch).join()}` });
    case "open":
      return change(state, action.graph, { picked: null });
    case "tidy":
      return change(state, tidy(now));
    case "pick":
      return { ...state, picked: action.picked, tag: null };
    case "settle":
      return state.tag ? { ...state, tag: null } : state;
    case "undo": {
      const last = state.past.at(-1);
      if (!last) return state;
      return settle({ ...state, past: state.past.slice(0, -1), now: last, future: [now, ...state.future] });
    }
    case "redo": {
      const [next, ...future] = state.future;
      if (!next) return state;
      return settle({ ...state, past: [...state.past, now], now: next, future });
    }
  }
}

/** No line from a step to itself, no second line between the same two steps, nothing after a result. */
export function canConnect(graph: Graph, from: string, to: string) {
  const source = findStep(graph, from);
  return Boolean(
    source &&
      findStep(graph, to) &&
      from !== to &&
      source.kind !== "end" &&
      !findLine(graph, lineId(from, to)) &&
      graph.lines.length < MAX.lines,
  );
}

const withLine = (graph: Graph, from: string, to: string): Graph => ({
  ...graph,
  lines: [...graph.lines, { id: lineId(from, to), from, to, label: "" }],
});

const editStep = (graph: Graph, id: string, patch: Partial<Step>): Graph => ({
  ...graph,
  steps: graph.steps.map((s) => (s.id === id ? { ...s, ...patch } : s)),
});

function change(state: Studio, now: Graph, { picked = state.picked, tag = null as string | null } = {}): Studio {
  const merge = tag !== null && tag === state.tag;
  return settle(
    { past: merge ? state.past : [...state.past, state.now].slice(-DEPTH), now, future: [], picked, tag },
    tag,
  );
}

/** Drops a selection that points at something the graph no longer has. */
function settle(state: Studio, tag: string | null = null): Studio {
  const { picked, now } = state;
  const there = picked && (picked.type === "step" ? findStep(now, picked.id) : findLine(now, picked.id));
  return { ...state, picked: there ? picked : null, tag };
}
