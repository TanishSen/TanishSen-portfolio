import { describe, expect, it } from "vitest";
import { allProjects } from "@/lib/work/projects";
import { CANVAS_WIDTH, edgeKey, heightOf, placeList, placeWide, type Card } from "./layout";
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
        .filter((c) => pointsOn(d, 60).some((p) => Math.abs(p.x - c.at.x) < c.width / 2 + 6 && p.y > c.at.y - 6 && p.y < c.at.y + heightOf(c) + 6))
        .map((c) => `${key} behind ${c.node.id}`),
    );
    expect(crossed).toEqual([]);
  });

  it("goes from the bottom of a card to the top of the next one", () => {
    for (const { key, d, head } of edges) {
      if (head) continue;
      const [from, to] = endsOf(key).map(find);
      const line = pointsOn(d);
      expect(line[0]).toEqual({ x: from.at.x, y: from.at.y + heightOf(from) });
      expect(line[line.length - 1]).toEqual(to.at);
    }
  });

  it("keeps conditions off the cards and their tags", () => {
    for (const { key, label, middle } of edges) {
      if (!label) continue;
      for (const c of cards) {
        const isBeside = Math.abs(middle.x - c.at.x) > c.width / 2 + 16;
        expect(isBeside || middle.y + 12 <= c.at.y - 30 || middle.y - 12 >= c.at.y + heightOf(c), `${key} on ${c.node.id}`).toBe(true);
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
      expect(c.at.y + heightOf(c)).toBeLessThan(height);
      for (const other of cards.slice(i + 1)) {
        const isBeside = Math.abs(c.at.x - other.at.x) >= (c.width + other.width) / 2 + 16;
        expect(isBeside || Math.abs(c.at.y - other.at.y) > 100, `${c.node.id} and ${other.node.id}`).toBe(true);
      }
    }
  });

  it("fits what a step does on one line", () => {
    for (const { does } of flow.nodes) expect(does).toMatch(/^[A-Z0-9][^.]{0,24}$/);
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
