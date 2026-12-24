import { describe, expect, it } from "vitest";
import { allProjects } from "@/lib/work/projects";
import { placeTall, placeWide } from "./layout";

const flows = allProjects.map((p) => [p.slug, p.flow] as const);

/** Points along a path made of M, L, C and Q commands. */
function points(d: string) {
  const out: { x: number; y: number }[] = [];
  let at = { x: 0, y: 0 };
  for (const [, letter, rest] of d.matchAll(/([MLCQ])([^MLCQ]+)/g)) {
    const n = rest.trim().split(/[ ,]+/).map(Number);
    const p = [at, ...Array.from({ length: n.length / 2 }, (_, i) => ({ x: n[2 * i], y: n[2 * i + 1] }))];
    if (letter === "M") p.shift();
    for (let i = 0; i <= 60; i++) {
      // De Casteljau: works for a line, a quadratic and a cubic curve alike.
      let row = p;
      while (row.length > 1) row = row.slice(1).map((b, j) => ({ x: row[j].x + (b.x - row[j].x) * (i / 60), y: row[j].y + (b.y - row[j].y) * (i / 60) }));
      out.push(row[0]);
    }
    at = p[p.length - 1];
  }
  return out;
}

describe("flow layout", () => {
  it.each(flows)("draws no line of %s behind a card it does not belong to", (_, flow) => {
    const { at, edges } = placeWide(flow);
    const crossed = edges.flatMap(({ key, edge, d }) =>
      flow.nodes
        .filter((n) => n.id !== edge.from && n.id !== edge.to)
        .filter((n) => points(d).some((p) => Math.abs(p.x - at[n.id].x) < 62 && Math.abs(p.y - at[n.id].y) < 44))
        .map((n) => `${key} behind ${n.id}`),
    );
    expect(crossed).toEqual([]);
  });

  it.each(flows)("ends every line of %s at its two cards", (_, flow) => {
    for (const place of [placeWide(flow), placeTall(flow)]) {
      for (const { edge, d } of place.edges) {
        const line = points(d);
        expect(line[0]).toEqual(place.at[edge.from]);
        expect(line[line.length - 1].x).toBeCloseTo(place.at[edge.to].x);
        expect(line[line.length - 1].y).toBeCloseTo(place.at[edge.to].y);
      }
    }
  });
});
