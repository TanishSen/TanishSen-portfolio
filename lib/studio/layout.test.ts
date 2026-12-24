import { describe, expect, it } from "vitest";
import { lineCurve, viewOf, viewWith } from "./geometry";
import { CARD } from "./grid";
import { tidy } from "./layout";
import { presets } from "./presets";
import { graph, nasty } from "./samples";
import type { Graph } from "./types";

function overlaps({ steps }: Graph) {
  return steps.flatMap((a, i) =>
    steps.slice(i + 1).filter((b) => Math.abs(a.x - b.x) < CARD.width && Math.abs(a.y - b.y) < CARD.height).map((b) => [a.id, b.id]),
  );
}

const at = (g: Graph, id: string) => g.steps.find((s) => s.id === id);

describe("tidy", () => {
  it.each([...presets, nasty].map((g) => [g.origin ?? "nasty", g] as const))("lays out %s without overlaps", (_, g) => {
    const done = tidy(g);
    expect(overlaps(done)).toEqual([]);
    expect(tidy(done)).toEqual(tidy(g));
  });

  it("puts a chain on one row and branches on rows of their own", () => {
    const done = tidy(graph({ a: "start", b: "router", c: "agent", d: "agent", e: "agent", f: "end" }, ["a b", "b c", "b d", "b e", "c f", "d f", "e f"]));
    expect(["a", "b", "d", "f"].map((id) => at(done, id)?.y)).toEqual([0, 0, 0, 0]);
    expect(at(done, "c")?.y).toBeLessThan(0);
    expect(at(done, "e")?.y).toBeGreaterThan(0);
  });

  it("copes with loops, loose steps and an empty page", () => {
    const done = tidy(graph({ a: "agent", b: "agent", c: "agent", d: "data" }, ["a b", "b c", "c a"]));
    expect(overlaps(done)).toEqual([]);
    expect(at(done, "a")?.x).toBeLessThan(at(done, "c")?.x ?? 0);
    expect(tidy(graph({})).steps).toEqual([]);
  });

  it("keeps a line that skips a column away from the card in between", () => {
    const done = tidy(graph({ a: "start", b: "tool", c: "end" }, ["a b", "b c", "a c"]));
    expect(at(done, "a")?.y).toBe(at(done, "c")?.y);
    expect(at(done, "b")?.y).not.toBe(at(done, "a")?.y);
    const trip = tidy(presets[1]);
    expect(at(trip, "cards")?.y).toBe(at(trip, "screen")?.y);
    expect(at(trip, "voice")?.y).not.toBe(at(trip, "screen")?.y);
  });
});

describe("lineCurve", () => {
  const home = { x: 0, y: 0 };

  it.each([
    ["right", { x: 192, y: 0 }, 0],
    ["down", { x: 0, y: 128 }, 90],
    ["up", { x: 0, y: -128 }, 270],
    ["back over the top", { x: -192, y: 0 }, 90],
    ["back from below", { x: -192, y: 128 }, 270],
  ])("points the right way when it goes %s", (_, to, angle) => {
    expect(lineCurve(home, to).angle).toBe(angle);
  });

  it("keeps two lines between the same cards apart", () => {
    const below = { x: 0, y: 128 };
    expect(lineCurve(home, below).middle.x).not.toBe(lineCurve(below, home).middle.x);
  });
});

describe("the view", () => {
  const row = [0, 192, 384, 576, 768, 960, 1152].map((x) => ({ x, y: 0 }));

  it("shows a whole graph when there is room, without making it bigger than it is", () => {
    const view = viewOf(row, 1600, 600, 0.5);
    expect(view.zoom).toBe(1);
    expect(viewWith(row[0], view, 1600, 600)).toBeNull();
    expect(viewWith(row[6], view, 1600, 600)).toBeNull();
  });

  it("starts at the beginning when the graph is too wide for a phone", () => {
    const view = viewOf(row, 358, 460, 0.86);
    expect(view.zoom).toBe(0.86);
    expect(viewWith(row[0], view, 358, 460)).toBeNull();
    const moved = viewWith(row[4], view, 358, 460);
    expect(moved && viewWith(row[4], moved, 358, 460)).toBeNull();
  });
});
