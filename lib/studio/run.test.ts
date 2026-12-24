import { describe, expect, it } from "vitest";
import { presets } from "./presets";
import { graph, nasty } from "./samples";
import { advance, answer, begin, leaving, questions, roundLimit, runThrough, usualWay, type Run } from "./simulate";
import type { Graph } from "./types";
import { validate } from "./validate";

const preset = (id: string) => presets.find((g) => g.origin === id) as Graph;
const kinds = (g: Graph) => validate(g).map((i) => i.id);

/** Goes on until something has to be answered or the run is over. */
function untilAsked(g: Graph, run: Run) {
  let next = run;
  while (!next.outcome && questions(g, next).length === 0) next = advance(g, next);
  return next;
}

describe("a run", () => {
  it("takes the same path as the flow on the project page", () => {
    const run = runThrough(preset("backpac"));
    expect(run.log.filter((l) => !l.text.startsWith("Goes on")).map((l) => l.name)).toEqual([
      "Caller", "Speech to text", "Orchestrator", "Flights agent", "Trip search", "Card dispatcher", "Voice", "App screen",
    ]);
    expect(run.outcome).toBe("result");
  });

  it("sends the planner's work to all researchers at once and writes once", () => {
    const g = preset("deep-research");
    const run = advance(g, advance(g, begin(g)));
    expect(run.active).toEqual(expect.arrayContaining(["researcher-a", "researcher-b", "researcher-c"]));
    expect(advance(g, run).active).toEqual(["writer"]);
  });

  it("follows the way the visitor picks", () => {
    const g = preset("backpac");
    const asked = untilAsked(g, begin(g));
    expect(questions(g, asked)[0].ways).toHaveLength(3);
    const picked = answer(g, asked, "orchestrator", "orchestrator__stays");
    expect(leaving(g, picked).map((l) => l.to)).toEqual(["stays"]);
    expect(answer(g, picked, "orchestrator", "orchestrator__trains")).toBe(picked);
  });

  it("waits for a person even when there is only one way on", () => {
    const g = preset("groundwork");
    const asked = untilAsked(g, begin(g));
    expect(questions(g, asked)).toMatchObject([{ step: { id: "approval" }, ways: [] }]);
    expect(advance(g, answer(g, asked, "approval")).active).toEqual(["checks"]);
  });

  it("can go around a loop and still finish", () => {
    const g = preset("groundwork");
    let run = answer(g, untilAsked(g, begin(g)), "approval");
    run = answer(g, untilAsked(g, run), "checks", "checks__approval");
    expect(advance(g, run).active).toEqual(["approval"]);
  });

  it("stops a loop that never ends", () => {
    const g = graph({ a: "start", b: "agent", c: "agent" }, ["a b", "b c", "c b"]);
    const run = runThrough(g);
    expect(run.outcome).toBe("limit");
    expect(run.round).toBe(roundLimit(g));
  });

  it("says when it stops without a result", () => {
    expect(runThrough(graph({ a: "start", b: "agent" }, ["a b"])).outcome).toBe("stuck");
    expect(runThrough(graph({})).outcome).toBe("stuck");
  });

  it("picks the way that ends when nobody answers", () => {
    const g = graph({ a: "start", b: "check", c: "agent", d: "end" }, ["a b", "b c again", "c b", "b d"]);
    expect(usualWay(g, g.steps[1])?.to).toBe("d");
    expect(runThrough(nasty).outcome).toBe("result");
  });
});

describe("validate", () => {
  it("has nothing to say about my own graphs", () => {
    expect(presets.flatMap(validate)).toEqual([]);
  });

  it.each([
    ["an empty page", graph({}), ["empty"]],
    ["no request", graph({ a: "agent", b: "end" }, ["a b"]), ["no-start:a"]],
    ["no result", graph({ a: "start", b: "agent" }, ["a b"]), ["no-end", "dead-end:b"]],
    ["a step nothing leads to", graph({ a: "start", b: "end", c: "agent" }, ["a b", "c b"]), ["unreachable:c"]],
    ["a router with one way", graph({ a: "start", b: "router", c: "end" }, ["a b", "b c"]), ["one-way:b"]],
    ["a line after a result", graph({ a: "start", b: "end" }, ["a b", "b a"]), ["after-end:b"]],
    ["a loop with no way out", graph({ a: "start", b: "agent", c: "agent", d: "end" }, ["a b", "b c", "c b"]), ["unreachable:d", "endless:b"]],
    ["a loop nobody can leave", graph({ a: "start", b: "agent", c: "agent", d: "end" }, ["a b", "b c", "c b", "c d"]), ["no-choice:c"]],
    ["a loop with a check", graph({ a: "start", b: "agent", c: "check", d: "end" }, ["a b", "b c", "c b", "c d"]), []],
  ])("sees %s", (_, g, expected) => {
    expect(kinds(g)).toEqual(expected);
  });

  it("accepts a tool that answers its agent, and a step where a run may end", () => {
    expect(kinds(graph({ a: "start", b: "agent", t: "tool", c: "end" }, ["a b", "b t", "b c"]))).toEqual([]);
    expect(kinds(graph({ a: "start", b: "agent", c: "end" }, ["a b", "a c"], { b: { last: true } }))).toEqual([]);
  });
});
