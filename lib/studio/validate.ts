import { canChoose, entries, finishRanks, helperLines, isHelper, nameOf, ways } from "./graph";
import type { Graph, Step } from "./types";

export interface Issue {
  id: string;
  /** The step to look at. */
  stepId?: string;
  text: string;
}

/** What could go wrong in a run, in plain words. It never stops anyone from running or exporting. */
export function validate(graph: Graph): Issue[] {
  if (graph.steps.length === 0) {
    return [{ id: "empty", text: "The page is empty. Add a request step to begin." }];
  }
  const issues: Issue[] = [];
  const add = (id: string, text: string, step?: Step) =>
    issues.push({ id: step ? `${id}:${step.id}` : id, text, stepId: step?.id });

  const [first] = entries(graph);
  if (first.kind !== "start") {
    add("no-start", `There is no request step, so a run begins at “${nameOf(first)}”. Add a request before it.`, first);
  }
  if (!graph.steps.some((s) => s.kind === "end")) {
    add("no-end", "There is no result step, so nobody gets an answer. Add one at the end.");
  }

  const reached = reach(graph, entries(graph));
  for (const step of graph.steps) {
    const next = ways(graph, step);
    if (!reached.has(step.id)) {
      add("unreachable", `Nothing leads to “${nameOf(step)}”, so a run never gets there. Connect a step to it.`, step);
    }
    if (step.kind === "end") {
      if (graph.lines.some((l) => l.from === step.id)) {
        add("after-end", `“${nameOf(step)}” is a result, so the lines that leave it are never used.`, step);
      }
    } else if (next.length === 0 && !step.last && !isHelper(graph, step)) {
      add("dead-end", `“${nameOf(step)}” has no next step, so a run stops there without a result.`, step);
    } else if (next.length === 1 && step.kind === "router") {
      add("one-way", `“${nameOf(step)}” is a router with one way out, so it has nothing to decide. Add a second way.`, step);
    }
  }
  loops(graph, reached).forEach(({ id, text, step }) => add(id, text, step));
  return issues;
}

/** `from` and every step after it, as far as it is in `within`. */
function reach(graph: Graph, from: Step[], within = graph.steps) {
  const seen = new Set<string>();
  const queue = [...from];
  for (let step = queue.pop(); step; step = queue.pop()) {
    if (seen.has(step.id)) continue;
    seen.add(step.id);
    queue.push(...nextOf(graph, step, within));
  }
  return seen;
}

/** Loops that never stop: no line leaves them, or a step in them always takes the way back too. */
function loops(graph: Graph, reached: Set<string>) {
  const ranks = finishRanks(graph);
  const endless = graph.steps.filter((s) => reached.has(s.id) && !ranks.has(s.id) && !isHelper(graph, s));
  const after = new Map(endless.map((s) => [s.id, reach(graph, nextOf(graph, s, endless), endless)]));
  const together = (a: Step, b: Step) => after.get(a.id)?.has(b.id) && after.get(b.id)?.has(a.id);

  const told = new Set<string>();
  return endless.flatMap((step) => {
    const loop = endless.filter((s) => together(step, s));
    if (loop.length === 0 || told.has(step.id)) return [];
    loop.forEach((s) => told.add(s.id));
    const takesAll = (s: Step) => !canChoose(s) || s.all;
    const fork = loop.find((s) => takesAll(s) && ways(graph, s).some((l) => !loop.some((m) => m.id === l.to)));
    if (!fork) {
      return { id: "endless", step, text: `${names(loop)} form a loop with no way out. Connect one of them to a step outside it.` };
    }
    const fix = canChoose(fork) ? `Let “${nameOf(fork)}” pick one way` : `Make “${nameOf(fork)}” a router or a check`;
    return {
      id: "no-choice",
      step: fork,
      text: `${names(loop)} always lead back to each other, so the loop never stops. ${fix}, so a run can leave.`,
    };
  });
}

const nextOf = (graph: Graph, step: Step, within = graph.steps) =>
  [...ways(graph, step), ...helperLines(graph, step)].flatMap((l) => within.find((s) => s.id === l.to) ?? []);

function names(steps: Step[]) {
  const quoted = steps.map((s) => `“${nameOf(s)}”`);
  const last = quoted.length > 3 ? `${quoted.length - 2} more steps` : quoted.at(-1);
  return `${quoted.slice(0, quoted.length > 3 ? 2 : -1).join(", ")} and ${last}`;
}
