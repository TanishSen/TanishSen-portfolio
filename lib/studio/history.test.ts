import { describe, expect, it } from "vitest";
import { openEnd, withKind } from "./graph";
import { startStudio, studioReducer, type Action, type Studio } from "./history";
import { MAX } from "./limits";
import { blank, presets } from "./presets";
import { graph } from "./samples";

const run = (state: Studio, ...actions: Action[]) => actions.reduce(studioReducer, state);
const start = () => startStudio(graph({ a: "start", b: "agent", c: "end" }, ["a b", "b c"]));

describe("studioReducer", () => {
  it("adds a step after the picked one, connects it and picks it", () => {
    const { now, picked } = run(start(), { type: "add", kind: "tool", after: "b" });
    const added = now.steps.at(-1);
    expect(added).toMatchObject({ kind: "tool", label: "Tool" });
    expect(now.lines.at(-1)).toMatchObject({ from: "b", to: added?.id });
    expect(picked).toEqual({ type: "step", id: added?.id });
  });

  it("numbers a second step of the same kind, so the two can be told apart", () => {
    const { now } = run(start(), ...(["tool", "tool", "tool"] as const).map((kind) => ({ type: "add" as const, kind })));
    expect(now.steps.slice(-3).map((s) => s.label)).toEqual(["Tool", "Tool 2", "Tool 3"]);
    expect(withKind(now.steps.at(-1)!, "data").label).toBe("Data 3");
  });

  it("does not put a new step on top of another card", () => {
    const { now } = run(start(), { type: "add", kind: "tool", after: "a" }, { type: "add", kind: "data", after: "a" });
    const spots = now.steps.map((s) => `${s.x},${s.y}`);
    expect(new Set(spots).size).toBe(spots.length);
  });

  it("never connects anything after a result", () => {
    const { now } = run(start(), { type: "add", kind: "tool", after: "c" }, { type: "connect", from: "c", to: "a" });
    expect(now.lines).toHaveLength(2);
  });

  it("ignores a line to the same step and a second line between two steps", () => {
    const { now } = run(start(), { type: "connect", from: "b", to: "b" }, { type: "connect", from: "a", to: "b" });
    expect(now).toEqual(start().now);
  });

  it("removes a step together with its lines, and brings both back", () => {
    const removed = run(start(), { type: "pick", picked: { type: "step", id: "b" } }, { type: "remove", picked: { type: "step", id: "b" } });
    expect(removed.now.lines).toEqual([]);
    expect(removed.picked).toBeNull();
    expect(run(removed, { type: "undo" }).now).toEqual(start().now);
  });

  it("undoes a drag or a typed word in one go", () => {
    const edited = run(
      start(),
      { type: "move", id: "a", to: { x: 10, y: 0 } },
      { type: "move", id: "a", to: { x: 90, y: 30 } },
      { type: "settle" },
      { type: "edit", id: "a", patch: { label: "H" } },
      { type: "edit", id: "a", patch: { label: "Hi" } },
    );
    expect(edited.past).toHaveLength(2);
    const back = run(edited, { type: "undo" });
    expect(back.now.steps[0]).toMatchObject({ label: "A", x: 96, y: 32 });
    expect(run(back, { type: "redo" }).now.steps[0].label).toBe("Hi");
  });

  it("forgets what was undone once something new happens", () => {
    const state = run(start(), { type: "tidy" }, { type: "undo" }, { type: "duplicate", id: "b" });
    expect(state.future).toEqual([]);
    expect(state.now.steps.at(-1)).toMatchObject({ kind: "agent", label: "B" });
  });

  it("can undo opening another graph", () => {
    const opened = run(start(), { type: "edit", id: "a", patch: { label: "Mine" } }, { type: "open", graph: presets[0] });
    expect(opened.now.title).toBe(presets[0].title);
    expect(run(opened, { type: "undo" }).now.steps[0].label).toBe("Mine");
  });

  it("stops at the limit", () => {
    let state = start();
    for (let i = 0; i < MAX.steps + 5; i++) state = run(state, { type: "add", kind: "agent" });
    expect(state.now.steps).toHaveLength(MAX.steps);
  });
});

describe("openEnd", () => {
  it("finds the step that needs a next one", () => {
    expect(openEnd(blank)?.id).toBe("s1");
    expect(presets.map(openEnd)).toEqual([undefined, undefined, undefined]);
    expect(openEnd(graph({ a: "start", b: "agent", c: "agent" }, ["a b", "a c"]))).toBeUndefined();
  });
});

describe("withKind", () => {
  it("changes words nobody has edited, and keeps the others", () => {
    const [step] = blank.steps;
    expect(withKind({ ...step, label: "Mine" }, "tool")).toEqual({
      kind: "tool",
      detail: "Code that does one thing, such as a search.",
    });
    expect(withKind({ ...step, kind: "router", all: true }, "agent").all).toBe(false);
  });
});
