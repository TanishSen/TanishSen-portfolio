import { nameOf, findStep } from "./graph";
import { advance, answer, begin, questions, usualWay, type Run } from "./simulate";
import type { Graph } from "./types";

/**
 * What the canvas shows of a run: steps work, then the run asks if it has to, then the notes move on.
 * The canvas decides how long each part takes.
 */
export interface Playback {
  run: Run;
  phase: "work" | "ask" | "move" | "over";
}

export const startPlayback = (graph: Graph): Playback => show(begin(graph), "work");

const show = (run: Run, phase: Playback["phase"]): Playback => ({ run, phase: run.outcome ? "over" : phase });

/** Goes on when the time for a part is up. Nobody picked, so a router takes the usual way. People are waited for. */
export function nextPart(graph: Graph, { run, phase }: Playback): Playback {
  if (phase === "work") return askOrMove(graph, run);
  if (phase === "move") return show(advance(graph, run), "work");
  if (phase === "ask") {
    const answered = questions(graph, run)
      .filter((q) => q.step.kind !== "human")
      .reduce((next, { step }) => answer(graph, next, step.id, usualWay(graph, step)?.id), run);
    return askOrMove(graph, answered);
  }
  return { run, phase };
}

/** The visitor picked a line, or approved. */
export function choose(graph: Graph, playback: Playback, stepId: string, lineId?: string): Playback {
  if (playback.phase !== "ask") return playback;
  return askOrMove(graph, answer(graph, playback.run, stepId, lineId));
}

const askOrMove = (graph: Graph, run: Run) => show(run, questions(graph, run).length > 0 ? "ask" : "move");

/** Changes when a run that is on its way no longer fits the graph. Names and places may change. */
export const shapeOf = ({ steps, lines }: Graph) =>
  JSON.stringify([steps.map((s) => [s.id, s.kind, s.all, s.last]), lines.map((l) => l.id)]);

/** Where the run is, for the line under the canvas and for screen readers. */
export function tell(graph: Graph, { run }: Playback): { title: string; text: string } {
  if (run.outcome) return OUTCOME[run.outcome];
  const steps = run.active.map((id) => findStep(graph, id)).filter((s) => s !== undefined);
  const title = new Intl.ListFormat("en").format(steps.map(nameOf));
  return { title, text: steps.length === 1 ? steps[0].detail : "These steps work at the same time." };
}

const OUTCOME = {
  result: { title: "Done", text: "The request went all the way through." },
  stuck: { title: "Stopped", text: "Nothing comes after this step, so there is no result." },
  limit: { title: "Stopped", text: "This run goes around in a loop, so I ended it." },
} as const;
