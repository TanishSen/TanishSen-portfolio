import { fall, loop, type Curve, type Point } from "./path";
import type { Flow, FlowEdge, FlowNode, NodeKind } from "./types";

export type { Point } from "./path";

/**
 * What a card looks like, which follows from what its step does:
 * - `request` and `result` are the first and the last word, so they are large.
 * - `switch` is a router as wide as the steps it can pick. Its lines go straight down to them.
 * - `card` is a step that thinks. The tools it asks are rows in it.
 * - `gate` is a check, `person` waits for someone, and `pill` is plain code or data.
 */
export type Shape = "request" | "switch" | "card" | "gate" | "person" | "pill" | "result";

export const SHAPE_OF: Record<NodeKind, Shape> = {
  start: "request",
  agent: "card",
  router: "card",
  tool: "pill",
  data: "pill",
  check: "gate",
  human: "person",
  end: "result",
};

export interface PlacedEdge extends Curve {
  key: string;
  /** Where a line leaves a router, and its condition. That hangs under the card like a tab, or sits halfway along a line that goes back. */
  port?: Point & { label?: string; isTab?: boolean };
  /** What the example run hands over here. It is written right above the card it arrives at. */
  slip?: Point & { text: string };
}

export interface Card {
  node: FlowNode;
  shape: Shape;
  /** The middle of its top edge. */
  at: Point;
  width: number;
  height: number;
  /** Lines of large text, in a request or a result. */
  lines: number;
  /** Steps that only answer this one. They sit in the card. */
  tools: FlowNode[];
  /** Earlier steps this one can send the work back to, where no line shows it. */
  back: FlowNode[];
}

export interface Placed {
  height: number;
  /** In the order they are read. */
  cards: Card[];
  edges: PlacedEdge[];
}

export const CANVAS_WIDTH = 720;
/** The name and what the step does. */
export const HEAD_HEIGHT = 72;
/** One tool, or the step it can go back to. */
export const TOOL_HEIGHT = 38;
/** Large words: one line of them, and the name with the free space around it. */
export const WORDS = { line: 28, rest: 68 };

const HEIGHT = { switch: HEAD_HEIGHT, card: HEAD_HEIGHT, gate: 60, person: 64, pill: 48 };

/** Three cards in a row are narrower. So is a card beside the middle, because a line can pass it there. */
const WIDTH = { request: 440, result: 440, switch: 0, card: 336, gate: 336, person: 336, pill: 336, beside: 284, third: 216 };
/** From one card in a row to the next. */
const STEP = { pair: 312, third: 232 };
/** How far a router reaches out past the middle of its first and last way. */
const REACH = 108;

/** Between two rows. Lines bend in the upper part. The lower part is straight, and what is handed over is written on it. */
const GAP = { slip: 92, plain: 68 };
const BEND = 44;
const SLIP = 30;
const TAB = 25;
const EDGE = { top: 36, bottom: 40 };
/** Lines stay this far from cards they pass. */
const CLEAR = 12;
const LOOP_REACH = 52;

export const edgeKey = (e: { from: string; to: string }) => `${e.from}__${e.to}`;

const TOOL_KINDS = new Set(["tool", "data"]);

/** A step that only answers the one that asks it, so nothing comes after it. */
const isTool = (flow: Flow, node: FlowNode) => TOOL_KINDS.has(node.kind) && !flow.edges.some((e) => e.from === node.id);

type Part = Pick<Card, "node" | "tools" | "back">;

/** What the cards of a flow show, without a place for them. */
function partsOf(flow: Flow): Part[] {
  const place = new Map(flow.nodes.map((n, i) => [n.id, i]));
  const next = (node: FlowNode) => flow.nodes.filter((n) => flow.edges.some((e) => e.from === node.id && e.to === n.id));
  return flow.nodes
    .filter((node) => !isTool(flow, node))
    .map((node) => ({
      node,
      tools: next(node).filter((n) => isTool(flow, n)),
      back: next(node).filter((n) => (place.get(n.id) ?? 0) < (place.get(node.id) ?? 0)),
    }));
}

/** Only a card has room for tools under its name. */
const shapeOf = ({ node, tools, back }: Part): Shape =>
  tools.length + back.length > 0 && node.kind !== "start" && node.kind !== "end" ? "card" : SHAPE_OF[node.kind];

/** The large words of a flow: what is asked, and what comes out. */
export const wordsOf = (flow: Flow, node: FlowNode) => (node.kind === "start" ? flow.example : (node.out ?? node.detail));

/** How many lines the large words need. The free space around them has room for one more. */
const linesOf = (text: string, width: number) => Math.min(4, Math.ceil(text.length / ((width - 48) / 8.2)));

/** The edges that are drawn as lines: from one card on to a later one. */
function onward(flow: Flow, ids: string[]): FlowEdge[] {
  return flow.edges.filter((e) => ids.includes(e.from) && ids.indexOf(e.to) > ids.indexOf(e.from));
}

/** From top to bottom around the middle of the canvas. A step can send work back over a line beside the card right above it. */
export function placeWide(flow: Flow): Placed {
  const all = partsOf(flow);
  const isAbove = (to: FlowNode, from: FlowNode) => to.col === from.col && to.row === from.row - 1;
  const parts = all.map((c) => ({ ...c, back: c.back.filter((to) => !isAbove(to, c.node)) }));
  const rows = Array.from({ length: Math.max(...parts.map((c) => c.node.row)) + 1 }, (_, row) => parts.filter((c) => c.node.row === row));
  const lines = onward(
    flow,
    parts.map((c) => c.node.id),
  );
  const xOf = (node: FlowNode) => CANVAS_WIDTH / 2 + node.col * (rows[node.row].length > 2 ? STEP.third : STEP.pair);

  const isInRun = (e: FlowEdge) => flow.path.some((id, i) => id === e.from && flow.path[i + 1] === e.to);
  const slipOf = (e: FlowEdge) => (isInRun(e) ? flow.nodes.find((n) => n.id === e.from)?.out : undefined);
  /** The free space above a row. */
  const gaps = rows.map((row) => (lines.some((e) => row.some((c) => c.node.id === e.to) && slipOf(e)) ? GAP.slip : GAP.plain));

  const cards: Card[] = [];
  let y = EDGE.top - gaps[0];
  rows.forEach((row, i) => {
    y += gaps[i];
    for (const part of row) {
      const { node } = part;
      const ways = (rows[node.row + 1] ?? []).filter((c) => lines.some((e) => e.from === node.id && e.to === c.node.id)).map((c) => xOf(c.node));
      const isSwitch = node.kind === "router" && row.length === 1 && ways.length > 1;
      const shape = isSwitch ? "switch" : shapeOf(part);
      const reach = Math.max(...ways.map((x) => Math.abs(x - xOf(node)))) + REACH;
      const width = isSwitch ? 2 * reach : row.length > 2 ? WIDTH.third : row.length > 1 || node.col !== 0 ? WIDTH.beside : WIDTH[shape];
      const words = shape === "request" || shape === "result" ? linesOf(wordsOf(flow, node), width) : 0;
      const height =
        shape === "request" || shape === "result"
          ? WORDS.rest + words * WORDS.line
          : // A pill has its name and what it does side by side, and there is only room for that in the middle.
            (shape === "pill" && width < WIDTH.pill ? HEIGHT.person : HEIGHT[shape]) + (part.tools.length + part.back.length) * TOOL_HEIGHT;
      cards.push({ ...part, shape, at: { x: xOf(node), y }, width, height, lines: words });
    }
    y += Math.max(...cards.filter((c) => row.some((r) => r.node === c.node)).map((c) => c.height));
  });

  const find = (id: string) => cards.find((c) => c.node.id === id) as Card;

  const forward = lines.map((e): PlacedEdge => {
    const [a, b] = [find(e.from), find(e.to)];
    const start = { x: startOf(a, b), y: a.at.y + a.height };
    const text = slipOf(e);
    return {
      key: edgeKey(e),
      ...way(start, a, b, cards, gaps[b.node.row]),
      port: e.label ? { x: start.x, y: start.y + TAB / 2, label: e.label, isTab: true } : a.shape === "switch" ? start : undefined,
      slip: text ? { x: b.at.x, y: b.at.y - SLIP, text } : undefined,
    };
  });
  const back = flow.edges
    .filter((e) => all.some((c) => c.node.id === e.from && c.back.some((to) => to.id === e.to && isAbove(to, c.node))))
    .map((e): PlacedEdge => {
      const side = (c: Card) => ({ x: c.at.x + c.width / 2, y: c.at.y + (c.height - (c.tools.length + c.back.length) * TOOL_HEIGHT) / 2 });
      const line = loop(side(find(e.from)), side(find(e.to)), LOOP_REACH);
      return { key: edgeKey(e), ...line, port: e.label ? { ...line.middle, label: e.label } : undefined };
    });

  return {
    height: y + EDGE.bottom,
    cards: parts.map((c) => find(c.node.id)),
    edges: [...forward, ...back],
  };
}

/** Lines leave from the middle of a card. Under a router they leave right above the step they go to. */
const startOf = (a: Card, b: Card) => (a.shape === "switch" && b.node.row === a.node.row + 1 ? b.at.x : a.at.x);

/** Bends right above the second card, or right below the first one if another card is in the way. */
function way(start: Point, a: Card, b: Card, cards: Card[], gap: number): Curve {
  const between = cards.filter((c) => c !== a && c !== b && c.at.y + c.height > start.y && c.at.y < b.at.y);
  const isFree = (x: number) => between.every((c) => Math.abs(c.at.x - x) >= c.width / 2 + CLEAR);
  if (between.length > 0 && !isFree(start.x)) return fall(start, b.at, start.y, start.y + BEND);
  const top = b.at.y - gap;
  return fall(start, b.at, top, top + BEND);
}

/** One step of the list for narrow screens, and the edges behind each piece of the rail beside it. */
export interface ListItem extends Part {
  shape: Shape;
  /** Other lines pass this step, so it hangs on the rail instead of standing in its way. */
  branch: boolean;
  /** The rail from the step before down to this one. */
  above: string[];
  /** The rail from this one on. */
  below: string[];
  /** The bend from the rail to a branch. */
  into: string[];
}

/** One below the other: a rail runs down the left side and branches hang on it. */
export function placeList(flow: Flow): ListItem[] {
  const parts = partsOf(flow);
  const ids = parts.map((c) => c.node.id);
  const edges = onward(flow, ids).map((e) => ({ key: edgeKey(e), from: ids.indexOf(e.from), to: ids.indexOf(e.to) }));
  const keys = (test: (e: { from: number; to: number }) => boolean) => edges.filter(test).map((e) => e.key);
  return parts.map((part, i) => ({
    ...part,
    shape: shapeOf(part),
    branch: edges.some((e) => e.from < i && e.to > i),
    above: keys((e) => e.from < i && e.to >= i),
    below: keys((e) => e.from <= i && e.to > i),
    into: keys((e) => e.to === i),
  }));
}
