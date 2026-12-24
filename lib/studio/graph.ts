import { KIND_LABEL, type NodeKind } from "@/lib/flow/types";
import { CARD, COLUMN, ROW, TAG } from "./grid";
import type { Graph, Line, Point, Step } from "./types";

/** What each kind of step does. Shown in the palette and used as the first description of a new step. */
export const KIND_HELP: Record<NodeKind, string> = {
  start: "What someone asks. A run begins here.",
  agent: "A model works on the request.",
  router: "Decides which way the request goes.",
  tool: "Code that does one thing, such as a search.",
  data: "A place to read facts from, or to keep them.",
  check: "Tests the work, then lets it through or sends it back.",
  human: "The run waits here until a person answers.",
  end: "What the person gets. A run ends here.",
};

export const KINDS = Object.keys(KIND_HELP) as NodeKind[];

export const lineId = (from: string, to: string) => `${from}__${to}`;

export const findStep = (graph: Graph, id: string | undefined) => graph.steps.find((s) => s.id === id);
export const findLine = (graph: Graph, id: string | undefined) => graph.lines.find((l) => l.id === id);

export const nameOf = (step: Step) => step.label.trim() || KIND_LABEL[step.kind];

/** Lines a request can leave on. A result is always the last step, so its lines do not count. */
export const outgoing = (graph: Graph, step: Step) =>
  step.kind === "end" ? [] : graph.lines.filter((l) => l.from === step.id);

/**
 * A tool or data step that an agent asks and that answers the agent, so the run goes on from the
 * agent. It is drawn as a line from the agent with nothing after it.
 */
export function isHelper(graph: Graph, step: Step): boolean {
  if (!isAnswerer(graph, step)) return false;
  const callers = graph.lines.filter((l) => l.to === step.id).map((l) => findStep(graph, l.from));
  return (
    callers.length > 0 &&
    callers.every((c) => c?.kind === "agent" && outgoing(graph, c).some((l) => !isAnswerer(graph, findStep(graph, l.to))))
  );
}

const isAnswerer = (graph: Graph, step: Step | undefined) =>
  Boolean(step && (step.kind === "tool" || step.kind === "data") && !step.last && outgoing(graph, step).length === 0);

/** The steps an agent asks while it works. */
export const helperLines = (graph: Graph, step: Step) =>
  step.kind === "agent" ? outgoing(graph, step).filter((l) => leadsToHelper(graph, l)) : [];

/** The lines the run itself can take from a step. */
export const ways = (graph: Graph, step: Step) =>
  step.kind === "agent" ? outgoing(graph, step).filter((l) => !leadsToHelper(graph, l)) : outgoing(graph, step);

function leadsToHelper(graph: Graph, line: Line) {
  const target = findStep(graph, line.to);
  return Boolean(target && isHelper(graph, target));
}

/** Routers, checks and people pick one way. Every other step sends the request down all of its lines. */
export const canChoose = (step: Step) => step.kind === "router" || step.kind === "check" || step.kind === "human";

export const picksOne = (graph: Graph, step: Step) => canChoose(step) && !step.all && ways(graph, step).length > 1;

/** The condition on a line. Without one, the name of the next step says the same. */
export function conditionOf(graph: Graph, line: Line) {
  const target = findStep(graph, line.to);
  return line.label.trim() || (target ? nameOf(target) : "");
}

/** Where a run begins: the request steps, or else the first steps nothing leads to. */
export function entries(graph: Graph): Step[] {
  const starts = graph.steps.filter((s) => s.kind === "start");
  if (starts.length > 0) return starts;
  const open = graph.steps.find((s) => !graph.lines.some((l) => l.to === s.id));
  return [open ?? graph.steps[0]].filter(Boolean);
}

const STUCK = 1000;

/**
 * How far each step is from the end of a run. A step that picks one way needs one way that ends,
 * a step that takes all of its ways needs every one to end. Steps without a rank are on a loop
 * that never stops, or lead into one. Following lower ranks always reaches an end.
 *
 * A step that just has nothing after it ends a run too, but from `STUCK` on, so a result wins.
 */
export function finishRanks(graph: Graph): Map<string, number> {
  const ranks = new Map<string, number>();
  const steps = graph.steps.filter((s) => !isHelper(graph, s)).map((step) => ({ step, next: ways(graph, step) }));
  const settle = (start: number, stops: (step: Step) => boolean) => {
    for (let rank = start; ; rank++) {
      const ready = steps.filter(({ step, next }) => {
        if (ranks.has(step.id)) return false;
        if (next.length === 0) return stops(step);
        const ends = (l: Line) => ranks.has(l.to);
        return canChoose(step) && !step.all ? next.some(ends) : next.every(ends);
      });
      if (ready.length === 0) return;
      for (const { step } of ready) ranks.set(step.id, rank);
    }
  };
  settle(0, (s) => s.kind === "end" || Boolean(s.last));
  settle(STUCK, () => true);
  return ranks;
}

/** The one step that still needs a next step, if there is just one. A new step goes after it. */
export function openEnd(graph: Graph): Step | undefined {
  const open = graph.steps.filter(
    (s) => s.kind !== "end" && !s.last && outgoing(graph, s).length === 0 && !isHelper(graph, s),
  );
  return open.length === 1 ? open[0] : undefined;
}

/** The first name of a new step: "Agent", then "Agent 2", so that two of them can be told apart. */
export function freshName(graph: Graph, kind: NodeKind) {
  const used = new Set(graph.steps.map((s) => nameOf(s)));
  const name = KIND_LABEL[kind];
  let n = 1;
  while (used.has(n === 1 ? name : `${name} ${n}`)) n++;
  return n === 1 ? name : `${name} ${n}`;
}

const isFirstName = ({ kind, label }: Step) => label.startsWith(KIND_LABEL[kind]) && /^(?: \d+)?$/.test(label.slice(KIND_LABEL[kind].length));

/** What changes with the kind of a step. Words nobody has edited yet follow the new kind. */
export function withKind(step: Step, kind: NodeKind): Partial<Step> {
  return {
    kind,
    ...(isFirstName(step) && { label: step.label.replace(KIND_LABEL[step.kind], KIND_LABEL[kind]) }),
    ...(step.detail === KIND_HELP[step.kind] && { detail: KIND_HELP[kind] }),
    ...(kind !== "router" && step.all && { all: false }),
    ...(kind === "end" && step.last && { last: false }),
  };
}

export function freshId(graph: Graph) {
  const used = new Set(graph.steps.map((s) => s.id));
  let n = graph.steps.length + 1;
  while (used.has(`s${n}`)) n++;
  return `s${n}`;
}

/** The nearest place to `wanted` where a card does not cover another one. */
export function freeSpot(graph: Graph, wanted: Point): Point {
  const taken = ({ x, y }: Point) =>
    graph.steps.some((s) => Math.abs(s.x - x) < CARD.width + 12 && Math.abs(s.y - y) < CARD.height + TAG + 12);
  for (let i = 0; i <= graph.steps.length; i++) {
    for (const column of i === 0 ? [0] : [i, -i]) {
      const spot = { x: wanted.x + column * COLUMN, y: wanted.y };
      if (!taken(spot)) return spot;
    }
  }
  return wanted;
}

/** Where a new step goes when it follows `step`. */
export const spotAfter = (graph: Graph, step: Step) => freeSpot(graph, { x: step.x, y: step.y + ROW });

/** Compares what the graph is, not where it came from. */
export const sameGraph = (a: Graph, b: Graph) => comparable(a) === comparable(b);

const comparable = ({ title, example, steps, lines }: Graph) =>
  JSON.stringify([
    title,
    example,
    steps.map((s) => [s.id, s.kind, s.label, s.detail, s.x, s.y, Boolean(s.all), Boolean(s.last)]),
    lines.map((l) => [l.from, l.to, l.label]),
  ]);
