import { CARD } from "./grid";
import type { Point } from "./types";

export interface Curve {
  d: string;
  /** Where the condition is written. */
  middle: Point;
  end: Point;
  /** Which way the line points when it arrives, in degrees. 0 is to the right. */
  angle: 0 | 90 | 180 | 270;
}

const HALF = { x: CARD.width / 2, y: CARD.height / 2 };
/** Space between the arrow and the card. */
const GAP = 5;
/** Lines that go up and lines that go down between the same two cards stay apart. */
const LANE = 14;

/**
 * The line between two cards. It leaves on the right and arrives on the left when there is room,
 * goes straight up or down between cards above each other, and goes around when it leads back.
 */
export function lineCurve(a: Point, b: Point): Curve {
  const dx = b.x - a.x;
  const dy = b.y - a.y;

  if (dx > CARD.width) {
    const start = { x: a.x + HALF.x, y: a.y };
    const end = { x: b.x - HALF.x - GAP, y: b.y };
    const bend = Math.max(24, (end.x - start.x) / 2);
    return curve(start, { x: start.x + bend, y: a.y }, { x: end.x - bend, y: b.y }, end, 0);
  }

  if (dx < -CARD.width) {
    const side = dy > 0 ? 1 : -1;
    const far = (side > 0 ? Math.max(a.y, b.y) : Math.min(a.y, b.y)) + side * (HALF.y + 60);
    const start = { x: a.x, y: a.y + side * HALF.y };
    const end = { x: b.x, y: b.y + side * (HALF.y + GAP) };
    return curve(start, { x: a.x, y: far }, { x: b.x, y: far }, end, side > 0 ? 270 : 90);
  }

  const down = dy >= 0;
  const side = down ? 1 : -1;
  const start = { x: a.x + side * LANE, y: a.y + side * HALF.y };
  const end = { x: b.x + side * LANE, y: b.y - side * (HALF.y + GAP) };
  const bend = (end.y - start.y) / 2;
  return curve(start, { x: start.x, y: start.y + bend }, { x: end.x, y: end.y - bend }, end, down ? 90 : 270);
}

function curve(a: Point, c1: Point, c2: Point, b: Point, angle: Curve["angle"]): Curve {
  const mid = (p: number, q: number, r: number, s: number) => (p + 3 * q + 3 * r + s) / 8;
  return {
    d: `M${a.x} ${a.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`,
    middle: { x: mid(a.x, c1.x, c2.x, b.x), y: mid(a.y, c1.y, c2.y, b.y) },
    end: b,
    angle,
  };
}

export interface View {
  x: number;
  y: number;
  zoom: number;
}

/** Free space around the graph. The canvas has buttons at the top. */
const EDGE = { x: 24, top: 56, bottom: 28 };
/** Room for lines that go around the cards. */
const AROUND = 44;

/**
 * Where to look first. The whole graph when the names stay readable, or else its beginning, so
 * the visitor reads from left to right like sheet music.
 */
export function viewOf(points: Point[], width: number, height: number, smallest: number): View {
  if (points.length === 0) return { x: width / 2, y: height / 2, zoom: 1 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const left = Math.min(...xs) - HALF.x;
  const top = Math.min(...ys) - HALF.y - AROUND;
  const box = { width: Math.max(...xs) + HALF.x - left, height: Math.max(...ys) + HALF.y - top };
  const room = { width: width - 2 * EDGE.x, height: height - EDGE.top - EDGE.bottom };
  const zoom = Math.max(smallest, Math.min(1, room.width / box.width, room.height / box.height));

  const start = (free: number, from: number) => from + Math.max(0, free / 2);
  return {
    x: start(room.width - box.width * zoom, EDGE.x) - left * zoom,
    y: start(room.height - box.height * zoom, EDGE.top) - top * zoom,
    zoom,
  };
}

/** The view moved just far enough to show a whole card, or null when it can be seen already. */
export function viewWith(point: Point, view: View, width: number, height: number): View | null {
  const x = point.x * view.zoom + view.x;
  const y = point.y * view.zoom + view.y;
  const half = { x: HALF.x * view.zoom + 12, y: HALF.y * view.zoom + 12 };
  const seen = x >= half.x && x <= width - half.x && y >= half.y && y <= height - half.y;
  return seen ? null : { ...view, x: view.x + width / 2 - x, y: view.y + height / 2 - y };
}
