import type { EdgeTint, NodeKind } from "@/lib/flow/types";
import { VERSION, parseGraph } from "./json";
import type { Graph, Result } from "./types";

/** Longest link part that is read, and the most text it may unpack to. Real graphs stay far below both. */
export const LONGEST = 24_000;
const MOST = 200_000;

const PREFIX = "#g=";
const BROKEN = "This link does not hold a graph the studio can read. It may have been cut off.";

/** Short keys keep the link short. The order of the entries is part of the format, so only add at the end. */
type Packed = [
  version: number,
  title: string,
  example: string,
  steps: [kind: NodeKind, label: string, detail: string, x: number, y: number, flags: number][],
  lines: [from: number, to: number, label: string, tint: EdgeTint | 0][],
];

/** The graph as the part of a link after "#". It never reaches a server. */
export async function toHash(graph: Graph): Promise<string> {
  const index = new Map(graph.steps.map((s, i) => [s.id, i]));
  const packed: Packed = [
    VERSION,
    graph.title,
    graph.example,
    graph.steps.map((s) => [s.kind, s.label, s.detail, s.x, s.y, (s.all ? 1 : 0) + (s.last ? 2 : 0)]),
    graph.lines.map((l) => [index.get(l.from) ?? -1, index.get(l.to) ?? -1, l.label, l.tint ?? 0]),
  ];
  const bytes = Uint8Array.from(new TextEncoder().encode(JSON.stringify(packed)));
  return PREFIX + toBase64(await collect(stream(bytes).pipeThrough(new CompressionStream("deflate-raw")), Infinity));
}

export const hasSharedGraph = (hash: string) => hash.startsWith(PREFIX);

export async function fromHash(hash: string): Promise<Result<Graph>> {
  if (hash.length > LONGEST) return { ok: false, error: "This link is too long to be a graph from the studio." };
  let data: unknown;
  try {
    const packed = stream(fromBase64(hash.slice(PREFIX.length)));
    const bytes = await collect(packed.pipeThrough(new DecompressionStream("deflate-raw")), MOST);
    data = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return { ok: false, error: BROKEN };
  }
  const graph = parseGraph(unpack(data));
  return graph.ok ? graph : { ok: false, error: `${BROKEN} ${graph.error}` };
}

/** Only changes the shape. `parseGraph` checks every value. */
function unpack(data: unknown): unknown {
  if (!Array.isArray(data)) return data;
  const [version, title, example, steps, lines] = data as unknown[];
  const entry = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
  return {
    version,
    title,
    example,
    steps: Array.isArray(steps)
      ? steps.map((raw, i) => {
          const [kind, label, detail, x, y, flags] = entry(raw);
          return { id: String(i), kind, label, detail, x, y, all: flags === 1 || flags === 3, last: flags === 2 || flags === 3 };
        })
      : steps,
    lines: Array.isArray(lines)
      ? lines.map((raw) => {
          const [from, to, label, tint] = entry(raw);
          return { from: position(from), to: position(to), label, tint };
        })
      : lines,
  };
}

/** Steps are named after their place in the list. Anything but a number stays as it is and gets refused. */
const position = (value: unknown) => (typeof value === "number" ? String(value) : value);

const stream = (bytes: Uint8Array<ArrayBuffer>) => new Blob([bytes]).stream();

/** Reads a stream and stops as soon as it holds more than `most` bytes. */
async function collect(source: ReadableStream<Uint8Array>, most: number): Promise<Uint8Array<ArrayBuffer>> {
  const chunks: BlobPart[] = [];
  let size = 0;
  const reader = source.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength;
    if (size > most) {
      await reader.cancel();
      throw new Error("Too much data");
    }
    chunks.push(part.value as Uint8Array<ArrayBuffer>);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

const toBase64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const fromBase64 = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
