import { placeWide } from "@/lib/flow/layout";
import type { Flow } from "@/lib/flow/types";
import { agentProjects } from "@/lib/work/projects";
import { KIND_HELP, isHelper, lineId, outgoing, sameGraph } from "./graph";
import type { Graph } from "./types";

export const BLANK = "blank";

/** Routers that hand work to every branch at once. The flow maps draw this but do not say it. */
const SENDS_TO_ALL = new Set(["deep-research/planner"]);

function fromFlow(flow: Flow): Graph {
  const placed = placeWide(flow);
  const left = Math.min(...flow.nodes.map((n) => placed.at[n.id].x));
  const usual = (from: string, to: string) => flow.path.some((id, i) => id === from && flow.path[i + 1] === to);
  const graph: Graph = {
    title: flow.title,
    example: flow.example,
    origin: flow.id,
    steps: flow.nodes.map((n) => ({
      id: n.id,
      kind: n.kind,
      label: n.label,
      detail: n.detail,
      x: Math.round(placed.at[n.id].x - left),
      y: placed.at[n.id].y - placed.main,
      ...(SENDS_TO_ALL.has(`${flow.id}/${n.id}`) && { all: true }),
    })),
    // The usual way comes first, so a run that picks by itself takes it.
    lines: [...flow.edges]
      .sort((a, b) => Number(usual(b.from, b.to)) - Number(usual(a.from, a.to)))
      .map((e) => ({ id: lineId(e.from, e.to), from: e.from, to: e.to, label: e.label ?? "", tint: e.tint })),
  };
  return {
    ...graph,
    // The published maps are complete as drawn: a step with nothing after it is a place to stop.
    steps: graph.steps.map((s) =>
      s.kind !== "end" && outgoing(graph, s).length === 0 && !isHelper(graph, s) ? { ...s, last: true } : s,
    ),
  };
}

export const presets: Graph[] = agentProjects.map((p) => fromFlow(p.flow));

export const blank: Graph = {
  title: "My agent",
  example: "What can you do for me?",
  origin: BLANK,
  steps: [{ id: "s1", kind: "start", label: "Request", detail: KIND_HELP.start, x: 0, y: 0 }],
  lines: [],
};

export const findPreset = (id: string) => (id === BLANK ? blank : presets.find((g) => g.origin === id));

/** True once a visitor has changed something, so it is worth keeping. */
export const isOwnWork = (graph: Graph) => ![blank, ...presets].some((p) => sameGraph(p, graph));
