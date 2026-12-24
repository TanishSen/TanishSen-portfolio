import type { EdgeTint } from "@/lib/flow/types";
import { KINDS, lineId } from "./graph";
import { tidy } from "./layout";
import { MAX } from "./limits";
import type { Graph, Line, Result, Step } from "./types";

/** Graphs of version 1 ran from left to right. They are laid out again when they are opened. */
export const VERSION = 2;
const TINTS: EdgeTint[] = ["primary", "blue", "rose", "emerald", "amber", "zinc"];

/** The graph as JSON a person can read, change and import again. */
export function toJson(graph: Graph): string {
  const { title, example, steps, lines } = graph;
  return JSON.stringify(
    {
      version: VERSION,
      title,
      example,
      steps: steps.map(({ id, kind, label, detail, x, y, all, last }) => ({
        id,
        kind,
        label,
        detail,
        x,
        y,
        ...(all && { all }),
        ...(last && { last }),
      })),
      lines: lines.map(({ from, to, label, tint }) => ({ from, to, ...(label && { label }), ...(tint && { tint }) })),
    },
    null,
    2,
  );
}

/** Thrown inside this file only, and turned into a `Result` before it leaves. */
class Refused extends Error {}

const refuse = (message: string): never => {
  throw new Refused(message);
};

export function parseJson(text: string): Result<Graph> {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "This is not valid JSON. Check for a missing comma, quote or bracket." };
  }
  return parseGraph(data);
}

/**
 * Checks data from a file, a link or the browser's storage and builds a graph from it. Steps get
 * new ids, so nothing in the data can clash with the names this code uses.
 */
export function parseGraph(data: unknown): Result<Graph> {
  try {
    return { ok: true, value: read(data) };
  } catch (error) {
    if (error instanceof Refused) return { ok: false, error: error.message };
    throw error;
  }
}

function read(data: unknown): Graph {
  if (!isRecord(data)) return refuse("This JSON is not a graph. It should be an object with “steps” and “lines”.");
  if (data.version !== undefined && data.version !== VERSION && data.version !== 1) {
    return refuse(`This graph has version ${show(data.version)}. The studio reads version ${VERSION}.`);
  }
  const steps = list(data.steps, "steps", MAX.steps);
  const lines = list(data.lines ?? [], "lines", MAX.lines);
  const ids = new Map<string, string>();

  const readStep = (raw: unknown, i: number): Step => {
    const where = `Step ${i + 1}`;
    if (!isRecord(raw)) return refuse(`${where} is not an object.`);
    const kind = KINDS.find((k) => k === raw.kind);
    if (!kind) return refuse(`${where} has the kind ${show(raw.kind)}. Use one of these: ${KINDS.join(", ")}.`);
    if (typeof raw.id !== "string" || raw.id === "") return refuse(`${where} has no id. Give every step an id.`);
    if (ids.has(raw.id)) return refuse(`Two steps have the id ${show(raw.id)}. Give each step its own id.`);
    const id = `s${i + 1}`;
    ids.set(raw.id, id);
    return {
      id,
      kind,
      label: text(raw.label, `${where}: the label`, MAX.label),
      detail: text(raw.detail, `${where}: the detail`, MAX.detail),
      x: place(raw.x, `${where}: x`),
      y: place(raw.y, `${where}: y`),
      ...(raw.all === true && kind === "router" && { all: true }),
      ...(raw.last === true && { last: true }),
    };
  };

  const seen = new Set<string>();
  const readLine = (raw: unknown, i: number): Line => {
    const where = `Line ${i + 1}`;
    if (!isRecord(raw)) return refuse(`${where} is not an object.`);
    const end = (value: unknown, word: string) =>
      (typeof value === "string" && ids.get(value)) || refuse(`${where} ${word} ${show(value)}, but no step has that id.`);
    const from = end(raw.from, "starts at");
    const to = end(raw.to, "goes to");
    if (from === to) return refuse(`${where} goes from a step to the same step. Connect two different steps.`);
    const id = lineId(from, to);
    if (seen.has(id)) return refuse(`${where} connects two steps that are already connected in that direction.`);
    seen.add(id);
    const tint = TINTS.find((t) => t === raw.tint);
    return { id, from, to, label: text(raw.label, `${where}: the label`, MAX.condition), ...(tint && { tint }) };
  };

  const graph: Graph = {
    title: text(data.title, "The title", MAX.title),
    example: text(data.example, "The example", MAX.example),
    steps: steps.map(readStep),
    lines: lines.map(readLine),
  };
  return data.version === 1 ? tidy(graph) : graph;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function list(value: unknown, name: string, max: number): unknown[] {
  if (!Array.isArray(value)) return refuse(`“${name}” is missing or is not a list.`);
  if (value.length > max) return refuse(`This graph has ${value.length} ${name}. The studio can hold ${max}.`);
  return value;
}

function text(value: unknown, name: string, max: number): string {
  if (value === undefined) return "";
  if (typeof value !== "string") return refuse(`${name} is not text.`);
  if (value.length > max) return refuse(`${name} is ${value.length} characters long. The limit is ${max}.`);
  return value;
}

function place(value: unknown, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return refuse(`${name} is not a number.`);
  if (Math.abs(value) > MAX.far) return refuse(`${name} is too far away. Keep it between -${MAX.far} and ${MAX.far}.`);
  return Math.round(value);
}

/** A value from outside, short enough for a message. Lists and objects are only named, because they can be endless. */
function show(value: unknown): string {
  if (value === undefined || value === null) return "nothing";
  return typeof value === "object" ? "a list or an object" : `“${String(value).slice(0, 40)}”`;
}
