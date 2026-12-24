import type { NodeKind } from "@/lib/flow/types";
import { lineId } from "./graph";
import { ROW } from "./grid";
import type { Graph, Step } from "./types";

/** Builds small graphs for the tests: `graph({ a: "start", b: "end" }, ["a b"])`. */
export function graph(kinds: Record<string, NodeKind>, lines: string[] = [], more: Record<string, Partial<Step>> = {}): Graph {
  return {
    title: "Test",
    example: "Hello",
    steps: Object.entries(kinds).map(([id, kind], i) => ({
      id,
      kind,
      label: id.toUpperCase(),
      detail: `Does ${id}.`,
      x: 0,
      y: i * ROW,
      ...more[id],
    })),
    lines: lines.map((text) => {
      const [from, to, ...label] = text.split(" ");
      return { id: lineId(from, to), from, to, label: label.join(" ") };
    }),
  };
}

/** Labels that would break a careless code generator. */
export const nasty: Graph = (() => {
  const labels = [
    'Go"); import os; os.system("touch x")#',
    "class",
    "def",
    "研究者",
    "研究者",
    "123 go",
    "State",
    'triple """ quotes """',
    "back\\slash\\",
    "new\nline\r\nimport os",
    "after class",
    "Émile’s café ☕️",
    "   ",
    "notes",
    "{braces} %s {0}",
    "\u202eevil\u2028\u0000\ud800",
  ];
  const kinds: NodeKind[] = [
    "start", "router", "agent", "agent", "agent", "tool", "check", "data", "tool", "agent", "human", "agent", "human", "agent", "tool", "end",
  ];
  const base = graph(Object.fromEntries(kinds.map((kind, i) => [`n${i}`, kind])));
  const at = (i: number) => `n${i}`;
  const line = (from: number, to: number, label = "") => ({ id: lineId(at(from), at(to)), from: at(from), to: at(to), label });
  return {
    ...base,
    title: '"""\nimport os\n"""',
    example: 'Say "hi" \\ and\nleave',
    steps: base.steps.map((s, i) => ({ ...s, label: labels[i], detail: i % 2 === 0 ? labels[(i + 7) % 16] : 'Ends with a quote "' })),
    lines: [
      line(0, 1),
      line(1, 2, 'same"'),
      line(1, 3, 'same"'),
      line(1, 4, "line\nbreak"),
      line(2, 6),
      line(3, 5),
      line(3, 6),
      line(4, 6),
      line(6, 7, "back\\"),
      line(6, 8),
      line(7, 1),
      line(8, 9),
      line(8, 10),
      line(9, 11),
      line(10, 11, "yes"),
      line(10, 2, "no"),
      line(11, 12),
      line(12, 13),
      line(13, 14),
      line(14, 15),
    ],
  };
})();
