import type { NodeKind } from "@/lib/flow/types";
import { conditionOf, finishRanks, entries, findStep, helperLines, nameOf, picksOne, ways } from "./graph";
import type { Graph, Line, Step } from "./types";

export interface LogEntry {
  round: number;
  kind: NodeKind;
  name: string;
  text: string;
}

/** How a run ended: with a result, at a step with nothing after it, or because it went on too long. */
export type Outcome = "result" | "stuck" | "limit";

export interface Run {
  /** A run moves in rounds, like LangGraph: every step of a round works at the same time. */
  round: number;
  active: string[];
  /** Results that wait until every other branch is done. */
  held: string[];
  /** The line each router, check or person picked in this round. */
  answers: ReadonlyMap<string, string>;
  /** Steps and lines the run has passed. */
  passed: ReadonlySet<string>;
  log: LogEntry[];
  outcome: Outcome | null;
}

export interface Question {
  step: Step;
  /** The ways to pick from. Empty when a person only has to approve. */
  ways: Line[];
}

/** Stored as the answer when a person approves and there is nothing to pick. */
export const APPROVED = "approved";

/**
 * Rounds before a run is stopped. A run that never repeats a step always fits, so only a loop
 * can reach it. The exported Python uses the same number.
 */
export const roundLimit = (graph: Graph) => Math.max(25, graph.steps.length + 10);

export const begin = (graph: Graph): Run =>
  enter(graph, { round: 0, active: [], held: [], answers: new Map(), passed: new Set(), log: [], outcome: null }, entries(graph));

/** What a run still has to ask before this round is over. */
export function questions(graph: Graph, run: Run): Question[] {
  if (run.outcome) return [];
  return activeSteps(graph, run)
    .filter((step) => !run.answers.has(step.id))
    .flatMap((step) => {
      if (picksOne(graph, step)) return [{ step, ways: ways(graph, step) }];
      return step.kind === "human" ? [{ step, ways: [] }] : [];
    });
}

/** Answers a question with a line, or approves when there is nothing to pick. */
export function answer(graph: Graph, run: Run, stepId: string, lineId: string = APPROVED): Run {
  const step = findStep(graph, stepId);
  const line = graph.lines.find((l) => l.id === lineId);
  if (!step || run.answers.has(stepId)) return run;
  const text = line ? `Goes on with “${conditionOf(graph, line)}”.` : "Approved.";
  return {
    ...run,
    answers: new Map(run.answers).set(stepId, lineId),
    log: [...run.log, { round: run.round, kind: step.kind, name: nameOf(step), text }],
  };
}

/** The lines the request leaves on when this round is over. */
export const leaving = (graph: Graph, run: Run): Line[] =>
  run.outcome
    ? []
    : activeSteps(graph, run).flatMap((step) =>
        picksOne(graph, step) ? ways(graph, step).filter((l) => l.id === run.answers.get(step.id)) : ways(graph, step),
      );

/** Tools and data that the agents of this round ask while they work. */
export const asking = (graph: Graph, run: Run): Line[] =>
  run.outcome ? [] : activeSteps(graph, run).flatMap((step) => helperLines(graph, step));

/** Ends this round and begins the next one. */
export function advance(graph: Graph, run: Run): Run {
  if (run.outcome) return run;
  const lines = leaving(graph, run);
  const passed = new Set([...run.passed, ...lines.map((l) => l.id)]);
  const targets = [...new Set([...run.held, ...lines.map((l) => l.to)])]
    .map((id) => findStep(graph, id))
    .filter((s): s is Step => s !== undefined);
  const results = targets.filter((s) => s.kind === "end");
  const others = targets.filter((s) => s.kind !== "end");

  if (targets.length === 0) {
    const finished = activeSteps(graph, run).some((s) => s.kind === "end" || s.last);
    return { ...run, active: [], passed, outcome: finished ? "result" : "stuck" };
  }
  if (run.round >= roundLimit(graph)) return { ...run, active: [], passed, outcome: "limit" };
  return enter(graph, { ...run, passed, held: others.length > 0 ? results.map((s) => s.id) : [] }, others.length > 0 ? others : results);
}

function enter(graph: Graph, run: Run, steps: Step[]): Run {
  const round = run.round + 1;
  if (steps.length === 0) return { ...run, active: [], outcome: "stuck" };
  const helpers = steps.flatMap((s) => helperLines(graph, s));
  return {
    ...run,
    round,
    active: steps.map((s) => s.id),
    answers: new Map(),
    passed: new Set([...run.passed, ...steps.map((s) => s.id), ...helpers.flatMap((l) => [l.id, l.to])]),
    log: [
      ...run.log,
      ...steps.flatMap((s) => [
        { round, kind: s.kind, name: nameOf(s), text: s.detail },
        ...helperLines(graph, s).map((l) => {
          const helper = findStep(graph, l.to) as Step;
          return { round, kind: helper.kind, name: nameOf(helper), text: `Answers “${nameOf(s)}”. ${helper.detail}` };
        }),
      ]),
    ],
  };
}

/** The way a run takes when nobody picks: the one that ends soonest. The first line wins a tie. */
export function usualWay(graph: Graph, step: Step): Line | undefined {
  const ranks = finishRanks(graph);
  const far = (line: Line) => ranks.get(line.to) ?? Infinity;
  return ways(graph, step).reduce<Line | undefined>((best, l) => (!best || far(l) < far(best) ? l : best), undefined);
}

/** A whole run in which nobody picks anything and every person approves. */
export function runThrough(graph: Graph): Run {
  let run = begin(graph);
  while (!run.outcome) {
    for (const { step, ways } of questions(graph, run)) {
      run = answer(graph, run, step.id, ways.length > 0 ? usualWay(graph, step)?.id : undefined);
    }
    run = advance(graph, run);
  }
  return run;
}

const activeSteps = (graph: Graph, run: Run) =>
  run.active.map((id) => findStep(graph, id)).filter((s): s is Step => s !== undefined);
