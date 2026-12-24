import type { StepIcon } from "@/lib/flow/icons";
import type { Flow, NodeKind } from "@/lib/flow/types";
import { agentProjects } from "@/lib/work/projects";
import { COLUMN, ROW } from "./grid";
import { KINDS, KIND_HELP, isHelper, lineId, outgoing, sameGraph } from "./graph";
import type { Graph, Step } from "./types";

export const BLANK = "blank";

/** Routers that hand work to every branch at once. The flow maps draw this but do not say it. */
const SENDS_TO_ALL = new Set(["deep-research/planner"]);

function fromFlow(flow: Flow): Graph {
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
      x: n.col * COLUMN,
      y: n.row * ROW,
      ...(SENDS_TO_ALL.has(`${flow.id}/${n.id}`) && { all: true }),
    })),
    // The usual way comes first, so a run that picks by itself takes it.
    lines: [...flow.edges]
      .sort((a, b) => Number(usual(b.from, b.to)) - Number(usual(a.from, a.to)))
      .map((e) => ({ id: lineId(e.from, e.to), from: e.from, to: e.to, label: e.label ?? "" })),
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

const KIND_SHORT: Record<NodeKind, string> = {
  start: "A run begins here",
  agent: "Works on the request",
  router: "Picks the way to go",
  tool: "Does one thing in code",
  data: "Facts to read or keep",
  check: "Tests the work",
  human: "Waits for an answer",
  end: "A run ends here",
};

const short = new Map([
  ...KINDS.map((kind) => [KIND_HELP[kind], KIND_SHORT[kind]] as const),
  ...agentProjects.flatMap((p) => p.flow.nodes.map((n) => [n.detail, n.does] as const)),
]);

/** What a card says about its step. Words a visitor wrote are cut off by the card, mine have a short form. */
export const shortDetail = ({ detail }: Step) => short.get(detail) ?? detail;

const nameKey = (kind: NodeKind, label: string) => `${kind} ${label.trim().toLowerCase()}`;

const icons = new Map(agentProjects.flatMap((p) => p.flow.nodes.map((n) => [nameKey(n.kind, n.label), n.icon] as const)));

/** The steps of my graphs keep their own icon. All others show the one of their kind. */
export const iconOf = ({ kind, label }: Step): StepIcon | undefined => icons.get(nameKey(kind, label));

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
