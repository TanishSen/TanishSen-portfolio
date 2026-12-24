export interface Point {
  x: number;
  y: number;
}

export interface Curve {
  d: string;
  /** Halfway along the bend. A condition fits here. */
  middle: Point;
  /** An arrow head, on lines that do not simply go down. The angle is in degrees, and 0 points to the right. */
  head?: Point & { angle: 0 | 180 };
}

/**
 * A line that leaves `a` downwards and arrives at `b` from above. It bends between the heights
 * `from` and `to`, and runs straight before and after.
 */
export function fall(a: Point, b: Point, from = a.y, to = b.y): Curve {
  const y = (from + to) / 2;
  const before = from === a.y ? "" : `L${a.x} ${from}`;
  const after = to === b.y ? "" : `L${b.x} ${b.y}`;
  const bend = a.x === b.x ? `L${b.x} ${to}` : `C${a.x} ${y} ${b.x} ${y} ${b.x} ${to}`;
  return { d: `M${a.x} ${a.y}${before}${bend}${after}`, middle: { x: (a.x + b.x) / 2, y } };
}

/** A line from the side of one card to the same side of another. `reach` is how far out it goes: to the right, or to the left below zero. */
export function loop(a: Point, b: Point, reach: number): Curve {
  // A curve only gets three quarters of the way to its handles.
  const x = (reach > 0 ? Math.max(a.x, b.x) : Math.min(a.x, b.x)) + reach / 0.75;
  return {
    d: `M${a.x} ${a.y}C${x} ${a.y} ${x} ${b.y} ${b.x} ${b.y}`,
    middle: { x: (a.x + b.x) / 8 + 0.75 * x, y: (a.y + b.y) / 2 },
    head: { ...b, angle: reach > 0 ? 180 : 0 },
  };
}

/** Points along a path made of M, L and C. */
export function pointsOn(d: string, steps = 24): Point[] {
  const out: Point[] = [];
  for (const [, letter, rest] of d.matchAll(/([MLC])([^MLC]+)/g)) {
    const n = rest.trim().split(/ +/).map(Number);
    const to = Array.from({ length: n.length / 2 }, (_, i) => ({ x: n[2 * i], y: n[2 * i + 1] }));
    if (letter === "M") {
      out.push(to[0]);
      continue;
    }
    const corners = [out[out.length - 1], ...to];
    for (let i = 1; i <= steps; i++) out.push(between(corners, i / steps));
  }
  return out;
}

/** De Casteljau's way to a point on a curve. With two corners it is a straight line. */
function between(corners: Point[], t: number): Point {
  if (corners.length === 1) return corners[0];
  return between(
    corners.slice(1).map((b, i) => ({ x: corners[i].x + (b.x - corners[i].x) * t, y: corners[i].y + (b.y - corners[i].y) * t })),
    t,
  );
}
