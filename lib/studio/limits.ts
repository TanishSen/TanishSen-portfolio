/** Limits for what a visitor can draw, import or open from a link. */
export const MAX = {
  steps: 60,
  lines: 200,
  label: 40,
  detail: 280,
  condition: 40,
  title: 60,
  example: 200,
  /** Distance from the middle of the canvas. */
  far: 20_000,
} as const;
