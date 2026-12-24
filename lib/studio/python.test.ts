import { describe, expect, it } from "vitest";
import { blank, presets } from "./presets";
import { pythonFile, toPython } from "./python";
import { graph, nasty } from "./samples";

describe("toPython", () => {
  it.each(presets.map((g) => [g.origin ?? "", g] as const))("writes %s the same way every time", async (id, preset) => {
    await expect(toPython(preset)).toMatchFileSnapshot(`fixtures/${id}.py`);
  });

  it("writes graphs that are hardly started", async () => {
    await expect(toPython(blank)).toMatchFileSnapshot("fixtures/blank.py");
    expect(toPython({ ...blank, steps: [] })).toContain("builder.add_edge(START, END)");
  });

  it("never turns a label into code", async () => {
    const code = toPython(nasty);
    await expect(code).toMatchFileSnapshot("fixtures/nasty.py");
    const outsideText = code.replace(/"""[\s\S]*?(?<!\\)"""|"(?:\\.|[^"\\\n])*"|#[^\n]*/g, "");
    expect(outsideText).not.toMatch(/import os|os\.system|touch x/);
    expect(outsideText).toMatch(/^[\x20-\x7e\n]*$/);
  });

  it("gives every step its own name", () => {
    const names = [...toPython(nasty).matchAll(/^def (\w+)/gm)].map((m) => m[1]);
    expect(new Set(names).size).toBe(names.length);
  });

  it("only remembers where it stopped when a person has to answer", () => {
    expect(toPython(graph({ a: "start", b: "end" }, ["a b"]))).not.toContain("InMemorySaver");
    expect(toPython(graph({ a: "start", b: "human", c: "end" }, ["a b", "b c"]))).toContain(
      "builder.compile(checkpointer=InMemorySaver())",
    );
  });

  it("sends the request down every line of a router that sends to all", () => {
    const lines = ["a b", "b c", "b d", "c e", "d e"];
    const kinds = { a: "start", b: "router", c: "agent", d: "agent", e: "end" } as const;
    expect(toPython(graph(kinds, lines))).toContain("add_conditional_edges");
    const all = toPython(graph(kinds, lines, { b: { all: true } }));
    expect(all).not.toContain("add_conditional_edges");
    expect(all).toContain('builder.add_node("e", e, defer=True)');
  });

  it("catches the error of a loop that never ends", () => {
    expect(toPython(graph({ a: "start", b: "agent", c: "agent" }, ["a b", "b c", "c b"]))).toContain("GraphRecursionError");
  });

  it("makes a file name from the title", () => {
    expect(pythonFile({ ...blank, title: "../../Étude No. 1!" })).toBe("etude_no_1.py");
    expect(pythonFile({ ...blank, title: "!" })).toBe("my_agent.py");
  });
});
