import type { Point } from "./types";

/** Size of a step card. The canvas, the lines and the layout all count on it. */
export const CARD = { width: 132, height: 92 } as const;

/** Distance between two steps that follow each other. */
export const COLUMN = 192;

/** Distance between two rows. The canvas draws one music staff per row. */
export const ROW = 128;

/** Cards snap to this, so they always land on a staff or between two. */
export const SNAP = 16;

export const snap = ({ x, y }: Point): Point => ({ x: roundTo(x, SNAP), y: roundTo(y, SNAP) });

// "+ 0" turns -0 into 0, which would otherwise show up in exported files.
const roundTo = (n: number, unit: number) => Math.round(n / unit) * unit + 0;
