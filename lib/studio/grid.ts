import type { Point } from "./types";

/** Size of a step card. The canvas, the lines and the layout all count on it. */
export const CARD = { width: 240, height: 60 } as const;

/** Room above a card for the badge a run puts on it. */
export const TAG = 24;

/** Distance between two steps beside each other. */
export const COLUMN = 288;

/** Distance between two steps that follow each other. */
export const ROW = 120;

/** Cards snap to this. The canvas shows a dot at every second step. */
export const SNAP = 12;

export const snap = ({ x, y }: Point): Point => ({ x: roundTo(x, SNAP), y: roundTo(y, SNAP) });

// "+ 0" turns -0 into 0, which would otherwise show up in exported files.
const roundTo = (n: number, unit: number) => Math.round(n / unit) * unit + 0;
