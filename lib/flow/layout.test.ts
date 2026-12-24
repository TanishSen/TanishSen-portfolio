import { describe, expect, it } from "vitest";
import { allProjects } from "@/lib/work/projects";
import { CANVAS_WIDTH, edgeKey, placeList, placeWide, type Card } from "./layout";
import { pointsOn } from "./path";
import type { Flow } from "./types";

const flows = allProjects.map((p) => [p.slug, p.flow] as const);
const flowOf = (slug: string) => allProjects.find((p) => p.slug === slug)?.flow as Flow;

describe.each(flows)("the graph of %s", (_, flow) => {
  const { cards, edges, height } = placeWide(flow);
  const find = (id: string) => cards.find((c) => c.node.id === id) as Card;
  const endsOf = (key: string) => key.split("__");

  it("draws no line behind a card it does not belong to", () => {
    const crossed = edges.flatMap(({ key, d }) =>
      cards
        .filter((c) => !endsOf(key).includes(c.node.id))
        .filter((c) => pointsOn(d, 60).some((p) => Math.abs(p.x - c.at.x) < c.width / 2 + 6 && p.y > c.at.y - 6 && p.y < c.at.y + c.height + 6))
        .map((c) => `${key} behind ${c.node.id}`),
    );
    expect(crossed).toEqual([]);
  });

  it("goes from the bottom of a card to the top of the next one", () => {
    for (const { key, d, head } of edges) {
      if (head) continue;
      const [from, to] = endsOf(key).map(find);
      const line = pointsOn(d);
      expect(line[0]).toEqual({ x: from.shape === "switch" ? to.at.x : from.at.x, y: from.at.y + from.height });
      expect(line[line.length - 1]).toEqual(to.at);
    }
  });

  it("writes conditions and what is handed over where there is room", () => {
    const words = edges.flatMap(({ key, port, slip }) => [
      ...(port?.label ? [{ key, ...port, own: endsOf(key)[0], half: { x: 40, y: 12 } }] : []),
      // About 7px a letter, and the free space at both ends.
      ...(slip ? [{ key, ...slip, own: "", half: { x: slip.text.length * 3.5 + 16, y: 14 } }] : []),
    ]);
    for (const w of words) {
      for (const c of cards) {
        if (c.node.id === w.own) continue;
        const isBeside = Math.abs(w.x - c.at.x) > c.width / 2 + w.half.x;
        expect(isBeside || w.y + w.half.y <= c.at.y - 8 || w.y - w.half.y >= c.at.y + c.height + 8, `${w.key} on ${c.node.id}`).toBe(true);
      }
      for (const e of edges) {
        if (endsOf(e.key)[1] === endsOf(w.key)[1] || endsOf(e.key)[0] === endsOf(w.key)[0]) continue;
        expect(pointsOn(e.d, 60).some((p) => Math.abs(p.x - w.x) < w.half.x && Math.abs(p.y - w.y) < w.half.y), `${w.key} on ${e.key}`).toBe(false);
      }
    }
  });

  it("lets lines meet only where they share a card", () => {
    const crossed = edges.flatMap((a, i) =>
      edges.slice(i + 1).flatMap((b) => {
        if (endsOf(a.key).some((id) => endsOf(b.key).includes(id))) return [];
        const other = pointsOn(b.d, 60);
        return pointsOn(a.d, 60).some((p) => other.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 3)) ? [`${a.key} and ${b.key}`] : [];
      }),
    );
    // Lines that lead to the same card, or come from the same one, join on purpose.
    expect(crossed).toEqual([]);
  });

  it("shows every step once, and every edge", () => {
    const shown = [...new Set([...cards.map((c) => c.node.id), ...cards.flatMap((c) => c.tools.map((t) => t.id))])];
    expect(shown.sort()).toEqual(flow.nodes.map((n) => n.id).sort());
    const inCards = cards.flatMap((c) => [...c.tools, ...c.back].map((to) => edgeKey({ from: c.node.id, to: to.id })));
    expect([...edges.map((e) => e.key), ...inCards].sort()).toEqual(flow.edges.map(edgeKey).sort());
  });

  it("has a line, or a tool in the card, for every step of the example run", () => {
    const asks = cards.flatMap((c) => c.tools.map((t) => edgeKey({ from: c.node.id, to: t.id })));
    const keys = new Set([...edges.map((e) => e.key), ...asks]);
    flow.path.slice(1).forEach((to, i) => {
      const from = flow.path[i];
      expect(keys.has(edgeKey({ from, to })) || keys.has(edgeKey({ from: to, to: from })), `${from} to ${to}`).toBe(true);
    });
  });

  it("keeps the cards inside the picture and apart from each other", () => {
    for (const [i, c] of cards.entries()) {
      expect(c.at.x - c.width / 2).toBeGreaterThanOrEqual(12);
      expect(c.at.x + c.width / 2).toBeLessThanOrEqual(CANVAS_WIDTH - 12);
      expect(c.at.y + c.height).toBeLessThan(height);
      for (const other of cards.slice(i + 1)) {
        const isBeside = Math.abs(c.at.x - other.at.x) >= (c.width + other.width) / 2 + 16;
        expect(isBeside || Math.abs(c.at.y - other.at.y) >= Math.min(c.height, other.height) + 60, `${c.node.id} and ${other.node.id}`).toBe(true);
      }
    }
  });

  it("fits what a step does on one line", () => {
    for (const { does } of flow.nodes) expect(does).toMatch(/^[A-Z0-9][^.]{0,24}$/);
  });

  it("says what each step of the example run hands on, and only there", () => {
    for (const { id, kind, out } of flow.nodes) {
      const isShown = flow.path.includes(id) && kind !== "start";
      expect(Boolean(out), id).toBe(isShown);
      if (out && kind !== "end") expect(out.length, id).toBeLessThanOrEqual(26);
      if (out && kind === "end") expect(out, id).toMatch(/^.{20,80}\.$/);
    }
    const slips = edges.filter((e) => e.slip).length;
    const asked = new Set(cards.flatMap((c) => c.tools.map((t) => t.id)));
    const handed = flow.path.slice(1, -1).filter((id, i, all) => !asked.has(id) && !asked.has(all[i + 1]));
    expect(slips).toBe(handed.length);
  });
});

describe("the list for narrow screens", () => {
  it("hangs steps that others pass on the rail", () => {
    const list = placeList(flowOf("backpac"));
    expect(list.filter((i) => i.branch).map((i) => i.node.id)).toEqual(["trains", "flights", "stays", "voice"]);
    expect(list.filter((i) => i.tools.length > 0).map((i) => i.node.id)).toEqual(["trains", "flights", "stays"]);
  });

  it("leads the rail past a step with nothing after it", () => {
    const assistant = placeList(flowOf("groundwork")).find((i) => i.node.id === "assistant");
    expect(assistant).toMatchObject({ branch: true, into: ["facts__assistant"], below: ["facts__fit"] });
  });
});
