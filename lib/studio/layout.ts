import { entries, outgoing } from "./graph";
import { CARD, COLUMN, ROW, TAG } from "./grid";
import type { Graph } from "./types";

interface Item {
  id: string;
  /** Items in the rank above and in the one below that this one is connected to. */
  before: string[];
  after: string[];
  /** How hard it is to push out of the way. Long lines stay straight and cards make room for them. */
  weight: number;
}

const SWEEPS = 8;
/** Keeps two values that are 1 apart, give or take a rounding error, on the same side of a half. */
const TINY = 1e-6;

/**
 * Lays the graph out from top to bottom, one rank per step of the run. Lines that go back do not
 * count, long lines keep a free place in the ranks they cross, and the first step is at x = 0.
 */
export function tidy(graph: Graph): Graph {
  if (graph.steps.length === 0) return graph;
  const forward = withoutLoops(graph);
  const rank = ranks(graph, forward);
  const items = connect(graph, forward, rank);
  const grid = order(items, rank);
  const place = halfPlaces(places(grid, items), forward, rank);
  const first = place.get(entries(graph)[0].id) ?? 0;

  return {
    ...graph,
    steps: graph.steps.map((s) => ({
      ...s,
      x: ((place.get(s.id) ?? 0) - first) * COLUMN + 0,
      y: (rank.get(s.id) ?? 0) * ROW,
    })),
  };
}

/** True when cards lie on top of each other. */
export const isCrowded = ({ steps }: Graph) =>
  steps.some((a, i) => steps.slice(i + 1).some((b) => Math.abs(a.x - b.x) < CARD.width && Math.abs(a.y - b.y) < CARD.height + TAG));

type Pair = readonly [from: string, to: string];

/** Follows the graph from where a run begins and leaves out every line that closes a loop. */
function withoutLoops(graph: Graph): Pair[] {
  const kept: Pair[] = [];
  const open = new Set<string>();
  const done = new Set<string>();
  const visit = (id: string) => {
    const step = graph.steps.find((s) => s.id === id);
    if (!step || done.has(id)) return;
    open.add(id);
    for (const { to } of outgoing(graph, step)) {
      if (open.has(to)) continue;
      kept.push([id, to]);
      visit(to);
    }
    open.delete(id);
    done.add(id);
  };
  [...entries(graph), ...graph.steps].forEach((s) => visit(s.id));
  return kept;
}

/** The longest way to a step decides its rank. */
function ranks(graph: Graph, forward: Pair[]) {
  const rank = new Map<string, number>();
  const at = (id: string): number => {
    const known = rank.get(id);
    if (known !== undefined) return known;
    const sources = forward.filter(([, to]) => to === id).map(([from]) => at(from));
    const value = sources.length > 0 ? Math.max(...sources) + 1 : 0;
    rank.set(id, value);
    return value;
  };
  graph.steps.forEach((s) => at(s.id));
  // A step nothing leads to sits right before the step it leads to, not far away at the start.
  for (const step of graph.steps) {
    const next = forward.filter(([from]) => from === step.id).map(([, to]) => at(to));
    if (step.kind !== "start" && next.length > 0 && !forward.some(([, to]) => to === step.id)) {
      rank.set(step.id, Math.min(...next) - 1);
    }
  }
  return rank;
}

/** Adds a stand-in for a long line to every rank the line crosses. */
function connect(graph: Graph, forward: Pair[], rank: Map<string, number>) {
  const items = new Map<string, Item>(graph.steps.map((s) => [s.id, { id: s.id, before: [], after: [], weight: 1 }]));
  const link = (from: string, to: string) => {
    items.get(from)?.after.push(to);
    items.get(to)?.before.push(from);
  };
  for (const [from, to] of forward) {
    let last = from;
    for (let c = (rank.get(from) ?? 0) + 1; c < (rank.get(to) ?? 0); c++) {
      const id = `${from}>${to}>${c}`;
      items.set(id, { id, before: [], after: [], weight: 4 });
      rank.set(id, c);
      link(last, id);
      last = id;
    }
    link(last, to);
  }
  return items;
}

/** Sorts each rank by where its neighbours are, back and forth, and keeps the order with the fewest crossings. */
function order(items: Map<string, Item>, rank: Map<string, number>): string[][] {
  let grid: string[][] = [];
  for (const id of items.keys()) (grid[rank.get(id) ?? 0] ??= []).push(id);
  grid = Array.from(grid, (c) => c ?? []);

  let best = grid;
  let fewest = crossings(grid, items);
  for (let sweep = 0; sweep < SWEEPS && fewest > 0; sweep++) {
    const side = sweep % 2 === 0 ? "before" : "after";
    const next = grid.map((c) => [...c]);
    const range = [...next.keys()];
    for (const c of side === "before" ? range : range.reverse()) {
      const neighbours = next[side === "before" ? c - 1 : c + 1];
      if (!neighbours) continue;
      const place = (id: string, own: number) =>
        mean((items.get(id)?.[side] ?? []).map((n) => neighbours.indexOf(n))) ?? own;
      next[c] = next[c]
        .map((id, i) => ({ id, i, at: place(id, i) }))
        .sort((a, b) => a.at - b.at || a.i - b.i)
        .map(({ id }) => id);
    }
    grid = next;
    const count = crossings(grid, items);
    if (count < fewest) [best, fewest] = [grid, count];
  }
  return best;
}

function crossings(grid: string[][], items: Map<string, Item>) {
  let count = 0;
  for (const [c, ids] of grid.entries()) {
    const pairs = ids.flatMap((id, i) => (items.get(id)?.after ?? []).map((to) => [i, grid[c + 1].indexOf(to)]));
    for (const [i, a] of pairs.entries()) {
      for (const b of pairs.slice(i + 1)) if ((a[0] - b[0]) * (a[1] - b[1]) < 0) count++;
    }
  }
  return count;
}

/** Gives every item a place close to its neighbours, with room between the items of a rank. */
function places(grid: string[][], items: Map<string, Item>) {
  const place = new Map<string, number>();
  for (const ids of grid) ids.forEach((id, i) => place.set(id, i - (ids.length - 1) / 2));

  for (let pass = 0; pass < SWEEPS; pass++) {
    const side = pass % 2 === 0 ? "before" : "after";
    for (const ids of side === "before" ? grid : [...grid].reverse()) {
      const wanted = ids.map(
        (id) => mean((items.get(id)?.[side] ?? []).map((n) => place.get(n) ?? 0)) ?? place.get(id) ?? 0,
      );
      const weights = ids.map((id) => items.get(id)?.weight ?? 1);
      spread(wanted, weights).forEach((value, i) => place.set(ids[i], value));
    }
  }
  return place;
}

/**
 * Rounds to halves, so cards line up and two branches can sit left and right of the middle.
 * Items that are 1 apart stay 1 apart wherever
 * the rounding starts, so it tries a few places and keeps the one with the straightest lines.
 */
function halfPlaces(places: Map<string, number>, forward: Pair[], rank: Map<string, number>) {
  const cards = new Set(forward.flat());
  const cost = (place: Map<string, number>) =>
    forward.reduce((sum, [from, to]) => {
      const [a, b] = [place.get(from) ?? 0, place.get(to) ?? 0];
      const [start, end] = [rank.get(from) ?? 0, rank.get(to) ?? 0];
      const behind = [...cards].filter((id) => {
        const c = rank.get(id) ?? 0;
        return c > start && c < end && Math.abs(a + ((b - a) * (c - start)) / (end - start) - (place.get(id) ?? 0)) < 0.5;
      });
      return sum + Math.abs(b - a) + behind.length * 10;
    }, 0);

  let best = places;
  let least = Infinity;
  for (let shift = 0.25; shift < 0.75; shift += 0.05) {
    const place = new Map([...places].map(([id, value]) => [id, Math.floor((value + shift) * 2 + TINY) / 2]));
    const now = cost(place);
    if (now < least - 1e-9) [best, least] = [place, now];
  }
  return best;
}

/** Moves values as little as possible so that each is at least 1 more than the one before it. */
function spread(wanted: number[], weights: number[]): number[] {
  const groups: { sum: number; weight: number; size: number }[] = [];
  wanted.forEach((value, i) => {
    groups.push({ sum: (value - i) * weights[i], weight: weights[i], size: 1 });
    for (let last = groups.length - 1; last > 0; last--) {
      const [a, b] = [groups[last - 1], groups[last]];
      if (a.sum / a.weight <= b.sum / b.weight) break;
      groups.splice(last - 1, 2, { sum: a.sum + b.sum, weight: a.weight + b.weight, size: a.size + b.size });
    }
  });
  return groups.flatMap((g) => Array<number>(g.size).fill(g.sum / g.weight)).map((value, i) => value + i);
}

const mean = (values: number[]) =>
  values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : undefined;
