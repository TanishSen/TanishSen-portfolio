import { fall, loop, pointsOn, type Curve } from "@/lib/flow/path";
import { CARD, COLUMN, ROW, TAG } from "./grid";
import type { Point } from "./types";

const HALF = { x: CARD.width / 2, y: CARD.height / 2 };
/** Between two rows. Lines bend in the upper part, so they never cross the tag of the next card. */
const GAP = ROW - CARD.height;
const BEND = GAP - TAG;
/** Under this there is no room to go down, so the line goes from side to side. */
const LEAST = TAG + 18;
const REACH = 48;

/** The line between two cards. It avoids `others`, the middles of all other cards, when it can. */
export function lineWay(a: Point, b: Point, others: Point[] = []): Curve {
  const ways = b.y - a.y - CARD.height >= LEAST ? down(a, b) : beside(a, b);
  const [best] = ways
    .map((way) => ({ way, hits: hits(way.d, others) }))
    // The sort keeps the order of equals, and the simplest way comes first.
    .sort((p, q) => p.hits - q.hits);
  return best.way;
}

/** Bends right above the second card, or right below the first one, or goes down a free lane between them. */
function down(a: Point, b: Point): Curve[] {
  const start = { x: a.x, y: a.y + HALF.y };
  const end = { x: b.x, y: b.y - HALF.y };
  const last = end.y - TAG;
  if (end.y - start.y <= GAP) return [fall(start, end, start.y, last)];
  const lanes = [a.x, b.x]
    .flatMap((x) => [-1, -0.5, 0.5, 1].map((n) => x + n * COLUMN))
    .sort((p, q) => Math.abs(p - a.x) + Math.abs(p - b.x) - Math.abs(q - a.x) - Math.abs(q - b.x))
    .map((x) => {
      const middle = { x, y: (start.y + end.y) / 2 };
      const first = fall(start, middle, start.y, start.y + BEND);
      const second = fall(middle, end, last - BEND, last);
      return { d: first.d + second.d.replace(/^M[^LC]+/, ""), middle: first.middle };
    });
  return [fall(start, end, last - BEND, last), fall(start, end, start.y, start.y + BEND), ...lanes];
}

/** Up, or to a card beside this one. */
function beside(a: Point, b: Point): Curve[] {
  const side = (p: Point, way: 1 | -1) => ({ x: p.x + way * HALF.x, y: p.y });
  const loops = [loop(side(a, 1), side(b, 1), REACH), loop(side(a, -1), side(b, -1), -REACH)];
  const way = b.x > a.x ? 1 : -1;
  if (Math.abs(b.x - a.x) <= CARD.width) return loops;
  const [from, to] = [side(a, way), side(b, way === 1 ? -1 : 1)];
  const x = (from.x + to.x) / 2;
  const across: Curve = {
    d: `M${from.x} ${from.y}C${x} ${from.y} ${x} ${to.y} ${to.x} ${to.y}`,
    middle: { x, y: (from.y + to.y) / 2 },
    head: { ...to, angle: way === 1 ? 0 : 180 },
  };
  return [across, ...loops];
}

/** How many cards a line runs behind, or right along the edge of. */
function hits(d: string, cards: Point[]) {
  const points = pointsOn(d);
  return cards.filter((c) => points.some((p) => Math.abs(p.x - c.x) < HALF.x + 6 && Math.abs(p.y - c.y) < HALF.y + 6)).length;
}

export interface View {
  x: number;
  y: number;
  zoom: number;
}

/** Free space around the graph. The canvas has buttons at the top. */
const EDGE = { x: 24, top: 80, bottom: 28 };
/**
 * Where to look first. The whole graph when the names stay readable, or else its beginning, with
 * the first step in the middle.
 */
export function viewOf(points: Point[], width: number, height: number, smallest: number, bottom = EDGE.bottom): View {
  if (points.length === 0) return { x: width / 2, y: height / 2, zoom: 1 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const left = Math.min(...xs) - HALF.x;
  const top = Math.min(...ys) - HALF.y - TAG;
  const box = { width: Math.max(...xs) + HALF.x - left, height: Math.max(...ys) + HALF.y - top };
  const room = { width: width - 2 * EDGE.x, height: height - EDGE.top - bottom };
  const zoom = Math.max(smallest, Math.min(1, room.width / box.width, room.height / box.height));

  const free = { x: room.width - box.width * zoom, y: room.height - box.height * zoom };
  return {
    x: free.x >= 0 ? EDGE.x + free.x / 2 - left * zoom : width / 2 - points[0].x * zoom,
    y: EDGE.top + Math.max(0, free.y / 2) - top * zoom,
    zoom,
  };
}

/** The view moved just far enough to show a whole card, or null when it can be seen already. */
export function viewWith(point: Point, view: View, width: number, height: number, bottom = 0): View | null {
  const x = point.x * view.zoom + view.x;
  const y = point.y * view.zoom + view.y;
  const half = { x: HALF.x * view.zoom + 12, y: HALF.y * view.zoom + 12 };
  const seen = x >= half.x && x <= width - half.x && y >= half.y + TAG * view.zoom && y <= height - bottom - half.y;
  return seen ? null : { ...view, x: view.x + width / 2 - x, y: view.y + (height - bottom) / 2 - y };
}
