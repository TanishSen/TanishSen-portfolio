import { fall, loop, type Curve, type Point } from "./path";
import type { Flow, FlowEdge, FlowNode } from "./types";

export type { Point } from "./path";

export interface PlacedEdge extends Curve {
  key: string;
  label?: string;
}

export interface Card {
  node: FlowNode;
  /** The middle of its top edge. */
  at: Point;
  width: number;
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
export const CARD_HEIGHT = 60;
/** A second row in the card, for its tools and the step it can go back to. */
export const EXTRA_HEIGHT = 36;

/** Three cards in a row are narrower. So is a card beside the middle, because a line can pass it there. */
const WIDTH = { middle: 288, beside: 256, third: 212 };
/** From one card in a row to the next. */
const STEP = { pair: 304, third: 232 };
/** Between two rows. Lines bend in the upper part, so they never cross the tag of the next card. */
const ROW_GAP = 90;
const BEND = 58;
const EDGE = { top: 60, bottom: 40 };
/** Lines stay this far from cards they pass. */
const CLEAR = 12;
const LOOP_REACH = 52;

export const edgeKey = (e: { from: string; to: string }) => `${e.from}__${e.to}`;

export const heightOf = ({ tools, back }: Pick<Card, "tools" | "back">) => CARD_HEIGHT + (tools.length + back.length > 0 ? EXTRA_HEIGHT : 0);

const TOOL_KINDS = new Set(["tool", "data"]);

/** A step that only answers the one that asks it, so nothing comes after it. */
const isTool = (flow: Flow, node: FlowNode) => TOOL_KINDS.has(node.kind) && !flow.edges.some((e) => e.from === node.id);

/** What the cards of a flow show, without a place for them. */
function cardsOf(flow: Flow): Omit<Card, "at" | "width">[] {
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

/** The edges that are drawn as lines: from one card on to a later one. */
function onward(flow: Flow, ids: string[]): FlowEdge[] {
  return flow.edges.filter((e) => ids.includes(e.from) && ids.indexOf(e.to) > ids.indexOf(e.from));
}

/** From top to bottom around the middle of the canvas. A step can send work back over a line beside the card right above it. */
export function placeWide(flow: Flow): Placed {
  const all = cardsOf(flow);
  const isAbove = (to: FlowNode, from: FlowNode) => to.col === from.col && to.row === from.row - 1;
  const parts = all.map((c) => ({ ...c, back: c.back.filter((to) => !isAbove(to, c.node)) }));
  const rows = Array.from({ length: Math.max(...parts.map((c) => c.node.row)) + 1 }, (_, row) => parts.filter((c) => c.node.row === row));

  const cards: Card[] = [];
  let y = EDGE.top;
  for (const row of rows) {
    const isThird = row.length > 2;
    const step = isThird ? STEP.third : STEP.pair;
    for (const c of row) {
      const width = isThird ? WIDTH.third : c.node.col === 0 ? WIDTH.middle : WIDTH.beside;
      cards.push({ ...c, width, at: { x: CANVAS_WIDTH / 2 + c.node.col * step, y } });
    }
    y += Math.max(...row.map(heightOf)) + ROW_GAP;
  }

  const find = (id: string) => cards.find((c) => c.node.id === id) as Card;
  const forward = onward(flow, cards.map((c) => c.node.id)).map((e) => ({ key: edgeKey(e), label: e.label, ...way(find(e.from), find(e.to), cards) }));
  const back = flow.edges
    .filter((e) => all.some((c) => c.node.id === e.from && c.back.some((to) => to.id === e.to && isAbove(to, c.node))))
    .map((e) => {
      const side = (c: Card) => ({ x: c.at.x + c.width / 2, y: c.at.y + CARD_HEIGHT / 2 });
      return { key: edgeKey(e), label: e.label, ...loop(side(find(e.from)), side(find(e.to)), LOOP_REACH) };
    });

  return {
    height: y - ROW_GAP + EDGE.bottom,
    cards: parts.map((c) => find(c.node.id)),
    edges: [...forward, ...back],
  };
}

/** Bends right above the second card, or right below the first one if another card is in the way. */
function way(a: Card, b: Card, cards: Card[]): Curve {
  const start = { x: a.at.x, y: a.at.y + heightOf(a) };
  const between = cards.filter((c) => c !== a && c !== b && c.at.y + heightOf(c) > start.y && c.at.y < b.at.y);
  const isFree = (x: number) => between.every((c) => Math.abs(c.at.x - x) >= c.width / 2 + CLEAR);
  if (between.length > 0 && !isFree(start.x)) return fall(start, b.at, start.y, start.y + BEND);
  const top = b.at.y - ROW_GAP;
  return fall(start, b.at, top, top + BEND);
}

/** One step of the list for narrow screens, and the edges behind each piece of the rail beside it. */
export interface ListItem extends Omit<Card, "at" | "width"> {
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
  const cards = cardsOf(flow);
  const ids = cards.map((c) => c.node.id);
  const edges = onward(flow, ids).map((e) => ({ key: edgeKey(e), from: ids.indexOf(e.from), to: ids.indexOf(e.to) }));
  const keys = (test: (e: { from: number; to: number }) => boolean) => edges.filter(test).map((e) => e.key);
  return cards.map((card, i) => ({
    ...card,
    branch: edges.some((e) => e.from < i && e.to > i),
    above: keys((e) => e.from < i && e.to >= i),
    below: keys((e) => e.from <= i && e.to > i),
    into: keys((e) => e.to === i),
  }));
}
