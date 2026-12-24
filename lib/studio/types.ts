import type { EdgeTint, NodeKind } from "@/lib/flow/types";

export interface Point {
  x: number;
  y: number;
}

/** One card on the canvas. `x` and `y` are the middle of the card. */
export interface Step extends Point {
  id: string;
  kind: NodeKind;
  label: string;
  /** What happens here, in plain words. It becomes the docstring in the Python export. */
  detail: string;
  /** Routers only: send the request down every line at once instead of picking one. */
  all?: boolean;
  /** Steps with no next step: the run may end here, so it is not a mistake. */
  last?: boolean;
}

export interface Line {
  id: string;
  from: string;
  to: string;
  /** The condition, on lines that leave a router, a check or a person. */
  label: string;
  tint?: EdgeTint;
}

export interface Graph {
  title: string;
  /** What someone could ask. A run starts with it. */
  example: string;
  steps: Step[];
  lines: Line[];
  /** The preset this graph was opened from. */
  origin?: string;
}

export type Picked = { type: "step"; id: string } | { type: "line"; id: string };

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
