import type { Flow, FlowEdge, FlowNode } from "./types";

export interface Point {
  x: number;
  y: number;
}

export interface PlacedEdge {
  key: string;
  edge: FlowEdge;
  d: string;
}

export interface Placed {
  width: number;
  height: number;
  at: Record<string, Point>;
  edges: PlacedEdge[];
  /** Nodes in the order a request can reach them. */
  order: FlowNode[];
  /** Height of the row most requests travel on. */
  main: number;
}

export const edgeKey = (e: { from: string; to: string }) => `${e.from}__${e.to}`;

export function bounds(flow: Flow) {
  return {
    cols: Math.max(...flow.nodes.map((n) => n.col)) + 1,
    rows: Math.max(...flow.nodes.map((n) => n.row)) + 1,
  };
}

const CARD = { width: 128, height: 92 };

/** Wide layout: the request travels left to right, branches sit above and below. */
export function placeWide(flow: Flow): Placed {
  const { cols, rows } = bounds(flow);
  const colW = Math.max(146, Math.min(232, (1180 - CARD.width) / Math.max(cols - 1, 1)));
  const rowH = 128;
  const loops = flow.edges.some((e) => goesBack(flow, e));
  const padTop = CARD.height / 2 + (loops && mainRow(flow) === 0 ? 58 : 10);
  const main = padTop + mainRow(flow) * rowH;
  const at = Object.fromEntries(
    flow.nodes.map((n) => [n.id, { x: CARD.width / 2 + 6 + n.col * colW, y: padTop + n.row * rowH }]),
  );
  return {
    width: CARD.width + 12 + (cols - 1) * colW,
    height: padTop + (rows - 1) * rowH + CARD.height / 2 + 10,
    at,
    edges: flow.edges.map((e) => ({ key: edgeKey(e), edge: e, d: sideCurve(at[e.from], at[e.to], colW, main) })),
    order: ordered(flow),
    main,
  };
}

/** Narrow layout: one node per line, branches become lanes on the left. */
export function placeTall(flow: Flow): Placed {
  const { rows } = bounds(flow);
  const laneW = 30;
  const rowH = 108;
  const loops = flow.edges.some((e) => goesBack(flow, e));
  const padX = loops ? 40 : 20;
  const padY = 22;
  const order = ordered(flow);
  const mainX = padX + mainRow(flow) * laneW;
  const at = Object.fromEntries(order.map((n, i) => [n.id, { x: padX + n.row * laneW, y: padY + i * rowH }]));
  return {
    width: padX + (rows - 1) * laneW + 20,
    height: padY * 2 + (order.length - 1) * rowH + 30,
    at,
    edges: flow.edges.map((e) => ({ key: edgeKey(e), edge: e, d: downCurve(at[e.from], at[e.to], mainX) })),
    order,
    main: 0,
  };
}

/** Leaves on the right of one card and enters on the left of the next. Cards hide both ends. */
function sideCurve(a: Point, b: Point, colW: number, main: number) {
  const half = CARD.width / 2;
  if (b.x <= a.x && a.y === b.y) {
    const top = a.y - CARD.height / 2 - 48;
    return `M${a.x} ${a.y}C${a.x} ${top} ${b.x} ${top} ${b.x} ${b.y}`;
  }
  if (a.y === b.y) return `M${a.x} ${a.y}L${b.x} ${b.y}`;
  if (Math.abs(b.x - a.x) < half) return `M${a.x} ${a.y}L${b.x} ${b.y}`;
  // A line that skips a column stays in the row beside the main one, so it does not run behind other cards.
  if (Math.abs(b.x - a.x) > colW * 1.5 && (a.y === main || b.y === main)) {
    const [cx, cy] = a.y === main ? [a.x, b.y] : [b.x, a.y];
    return `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}`;
  }
  const dir = Math.sign(b.x - a.x);
  const from = a.x + half * 0.8 * dir;
  const to = b.x - half * 0.8 * dir;
  const mid = (from + to) / 2;
  return `M${a.x} ${a.y}L${from} ${a.y}C${mid} ${a.y} ${mid} ${b.y} ${to} ${b.y}L${b.x} ${b.y}`;
}

function downCurve(a: Point, b: Point, mainX: number) {
  if (b.y <= a.y && a.x === b.x) return `M${a.x} ${a.y}C${a.x - 40} ${a.y - 12} ${b.x - 40} ${b.y + 12} ${b.x} ${b.y}`;
  if (a.x === b.x) return `M${a.x} ${a.y}L${b.x} ${b.y}`;
  const bend = Math.sign(b.y - a.y) * 58;
  // Joins the main lane just before the card, so it does not cover the main line on the way.
  if (b.x === mainX) {
    return `M${a.x} ${a.y}L${a.x} ${b.y - bend * 1.5}C${a.x} ${b.y - bend * 0.5} ${b.x} ${b.y - bend * 0.9} ${b.x} ${b.y}`;
  }
  return `M${a.x} ${a.y}C${a.x} ${a.y + bend * 0.9} ${b.x} ${a.y + bend * 0.5} ${b.x} ${a.y + bend * 1.5}L${b.x} ${b.y}`;
}

function goesBack(flow: Flow, e: FlowEdge) {
  const a = flow.nodes.find((n) => n.id === e.from);
  const b = flow.nodes.find((n) => n.id === e.to);
  return Boolean(a && b && b.col <= a.col && b.row === a.row);
}

const mainRow = (flow: Flow) => flow.nodes.find((n) => n.id === flow.path[0])?.row ?? 0;

const ordered = (flow: Flow) => [...flow.nodes].sort((a, b) => a.col - b.col || a.row - b.row);
