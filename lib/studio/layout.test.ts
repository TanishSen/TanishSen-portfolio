import { describe, expect, it } from "vitest";
import { pointsOn } from "@/lib/flow/path";
import { lineWay, viewOf, viewWith } from "./geometry";
import { CARD, COLUMN, ROW } from "./grid";
import { isCrowded, tidy } from "./layout";
import { presets } from "./presets";
import { graph, nasty } from "./samples";
import type { Graph, Point } from "./types";

const crosses = (d: string, card: Point) =>
  pointsOn(d, 60).some((p) => Math.abs(p.x - card.x) < CARD.width / 2 && Math.abs(p.y - card.y) < CARD.height / 2);

const at = (g: Graph, id: string) => g.steps.find((s) => s.id === id);

const way = (g: Graph, from: string, to: string) =>
  lineWay(at(g, from) as Point, at(g, to) as Point, g.steps.filter((s) => s.id !== from && s.id !== to));

describe("tidy", () => {
  it.each([...presets, nasty].map((g) => [g.origin ?? "nasty", g] as const))("lays out %s without overlaps", (_, g) => {
    const done = tidy(g);
    expect(isCrowded(done)).toBe(false);
    expect(tidy(done)).toEqual(tidy(g));
  });

  it("puts a chain below one another and branches beside each other", () => {
    const done = tidy(graph({ a: "start", b: "router", c: "agent", d: "agent", e: "agent", f: "end" }, ["a b", "b c", "b d", "b e", "c f", "d f", "e f"]));
    expect(["a", "b", "d", "f"].map((id) => at(done, id)?.x)).toEqual([0, 0, 0, 0]);
    expect(["a", "b", "d", "f"].map((id) => at(done, id)?.y)).toEqual([0, ROW, 2 * ROW, 3 * ROW]);
    expect(["c", "e"].map((id) => at(done, id)?.x)).toEqual([-COLUMN, COLUMN]);
  });

  it("puts two branches left and right of the middle", () => {
    const done = tidy(graph({ a: "start", b: "agent", c: "agent", d: "end" }, ["a b", "a c", "b d", "c d"]));
    expect(["a", "b", "c", "d"].map((id) => at(done, id)?.x)).toEqual([0, -COLUMN / 2, COLUMN / 2, 0]);
  });

  it("copes with loops, loose steps and an empty page", () => {
    const done = tidy(graph({ a: "agent", b: "agent", c: "agent", d: "data" }, ["a b", "b c", "c a"]));
    expect(isCrowded(done)).toBe(false);
    expect(at(done, "a")?.y).toBeLessThan(at(done, "c")?.y ?? 0);
    expect(tidy(graph({})).steps).toEqual([]);
  });

  it("keeps a line that skips a row away from the card in between", () => {
    const done = tidy(graph({ a: "start", b: "tool", c: "end" }, ["a b", "b c", "a c"]));
    expect(crosses(way(done, "a", "c").d, at(done, "b") as Point)).toBe(false);
    const trip = tidy(presets[1]);
    expect(crosses(way(trip, "cards", "screen").d, at(trip, "voice") as Point)).toBe(false);
  });
});

describe("lineWay", () => {
  const home = { x: 0, y: 0 };
  const half = CARD.height / 2;

  it.each([
    ["down", { x: 0, y: ROW }],
    ["down and to the right", { x: COLUMN, y: ROW }],
    ["far down and to the left", { x: -COLUMN, y: 3 * ROW }],
  ])("leaves at the bottom and arrives at the top when it goes %s", (_, to) => {
    const line = lineWay(home, to);
    const points = pointsOn(line.d);
    expect(points[0]).toEqual({ x: 0, y: half });
    expect(points[points.length - 1]).toEqual({ x: to.x, y: to.y - half });
    expect(line.head).toBeUndefined();
  });

  it.each([
    ["up", { x: 0, y: -ROW }, 180],
    ["to the right", { x: COLUMN, y: 0 }, 0],
    ["to the left", { x: -COLUMN, y: 0 }, 180],
  ])("has an arrow head when it goes %s", (_, to, angle) => {
    expect(lineWay(home, to).head?.angle).toBe(angle);
  });

  it("keeps two lines between the same cards apart", () => {
    const below = { x: 0, y: ROW };
    expect(Math.abs(lineWay(home, below).middle.x - lineWay(below, home).middle.x)).toBeGreaterThan(CARD.width / 2);
  });

  it("goes around cards that are in the way", () => {
    const far = { x: 0, y: 3 * ROW };
    const others = [1, 2].map((row) => ({ x: 0, y: row * ROW }));
    expect(others.some((c) => crosses(lineWay(home, far).d, c))).toBe(true);
    expect(others.some((c) => crosses(lineWay(home, far, others).d, c))).toBe(false);
    const up = lineWay(home, { x: 0, y: -ROW }, [{ x: COLUMN - 60, y: -ROW / 2 }]);
    expect(up.middle.x).toBeLessThan(0);
  });

  it("writes the conditions of branches in different places", () => {
    const spots = [-1, 0, 1, 2].map((column) => lineWay(home, { x: column * COLUMN, y: ROW }).middle);
    expect(new Set(spots.map((p) => `${p.x},${p.y}`)).size).toBe(4);
  });

  it.each(presets.map((g) => [g.origin, g] as const))("draws no line of %s behind a card", (_, g) => {
    for (const l of g.lines) {
      const [a, b] = [at(g, l.from), at(g, l.to)] as [Point, Point];
      const others = g.steps.filter((s) => s.id !== l.from && s.id !== l.to);
      const { d } = lineWay(a, b, others);
      expect(others.filter((c) => crosses(d, c)).map((c) => c.id), l.id).toEqual([]);
    }
  });
});

describe("the view", () => {
  const chain = [0, 1, 2, 3, 4, 5, 6].map((n) => ({ x: 0, y: n * ROW }));

  it("shows a whole graph when there is room, without making it bigger than it is", () => {
    const view = viewOf(chain, 800, 1200, 0.5);
    expect(view.zoom).toBe(1);
    expect(viewWith(chain[0], view, 800, 1200)).toBeNull();
    expect(viewWith(chain[6], view, 800, 1200)).toBeNull();
  });

  it("starts at the beginning when the graph is too long", () => {
    const view = viewOf(chain, 358, 460, 0.86);
    expect(view.zoom).toBe(0.86);
    expect(viewWith(chain[0], view, 358, 460)).toBeNull();
    const moved = viewWith(chain[4], view, 358, 460);
    expect(moved && viewWith(chain[4], moved, 358, 460)).toBeNull();
  });

  it("has the first step in the middle of a phone when the branches are too wide", () => {
    const branches = [-1, 0, 1].map((n) => ({ x: n * COLUMN, y: ROW }));
    const view = viewOf([{ x: 0, y: 0 }, ...branches], 358, 460, 0.86);
    expect(view.x).toBe(179);
  });
});
