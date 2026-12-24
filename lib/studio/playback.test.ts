import { describe, expect, it } from "vitest";
import { choose, nextPart, shapeOf, startPlayback, tell, type Playback } from "./playback";
import { presets } from "./presets";
import { graph } from "./samples";
import { questions } from "./simulate";
import type { Graph } from "./types";

const preset = (id: string) => presets.find((g) => g.origin === id) as Graph;

function until(g: Graph, phase: Playback["phase"], from = startPlayback(g)) {
  let now = from;
  for (let i = 0; now.phase !== phase && i < 200; i++) now = nextPart(g, now);
  return now;
}

describe("playback", () => {
  it("works, moves on and ends", () => {
    const g = graph({ a: "start", b: "end" }, ["a b"]);
    const phases = ["work"];
    let now = startPlayback(g);
    while (now.phase !== "over") {
      now = nextPart(g, now);
      phases.push(now.phase);
    }
    expect(phases).toEqual(["work", "move", "work", "move", "over"]);
    expect(tell(g, now).title).toBe("Done");
  });

  it("asks at a router and goes on by itself when nobody picks", () => {
    const g = preset("backpac");
    const asked = until(g, "ask");
    expect(nextPart(g, asked).phase).toBe("move");
    expect([...nextPart(g, asked).run.answers.values()]).toEqual(["orchestrator__flights"]);
    expect([...choose(g, asked, "orchestrator", "orchestrator__stays").run.answers.values()]).toEqual(["orchestrator__stays"]);
  });

  it("waits for a person however long it takes", () => {
    const g = preset("groundwork");
    const asked = until(g, "ask");
    expect(questions(g, asked.run)[0].step.id).toBe("approval");
    expect(nextPart(g, nextPart(g, asked))).toEqual(asked);
    expect(choose(g, asked, "approval").phase).toBe("move");
  });

  it("takes no answer when nothing was asked", () => {
    const g = preset("backpac");
    const now = startPlayback(g);
    expect(choose(g, now, "orchestrator", "orchestrator__stays")).toBe(now);
  });

  it("names every step that works", () => {
    const g = preset("deep-research");
    const now = until(g, "move", nextPart(g, until(g, "move")));
    expect(tell(g, nextPart(g, now)).title).toMatch(/, .* and /);
  });

  it("copes with an empty page", () => {
    expect(startPlayback(graph({})).phase).toBe("over");
  });
});

describe("shapeOf", () => {
  it("only cares about what a run depends on", () => {
    const [g] = presets;
    expect(shapeOf({ ...g, steps: g.steps.map((s) => ({ ...s, x: 0, label: "x" })) })).toBe(shapeOf(g));
    expect(shapeOf({ ...g, lines: g.lines.slice(1) })).not.toBe(shapeOf(g));
  });
});
