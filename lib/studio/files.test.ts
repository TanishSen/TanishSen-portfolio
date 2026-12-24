import { describe, expect, it } from "vitest";
import { sameGraph } from "./graph";
import { highlight } from "./highlight";
import { parseJson, toJson } from "./json";
import { MAX } from "./limits";
import { blank, isOwnWork, presets } from "./presets";
import { toPython } from "./python";
import { graph, nasty } from "./samples";
import { fromHash, toHash } from "./share";
import { loadGraph, saveGraph } from "./storage";
import type { Graph } from "./types";

/** Ids are new after a round trip. Everything a person sees has to be the same. */
const shown = (g: Graph) => ({
  ...g,
  origin: undefined,
  steps: g.steps.map((s) => ({ ...s, id: undefined })),
  lines: g.lines.map((l) => ({
    label: l.label,
    tint: l.tint,
    from: g.steps.findIndex((s) => s.id === l.from),
    to: g.steps.findIndex((s) => s.id === l.to),
  })),
});

const all = [...presets, blank, nasty].map((g) => [g.origin ?? "nasty", g] as const);
const error = (data: unknown) => {
  const result = parseJson(typeof data === "string" ? data : JSON.stringify(data));
  return result.ok ? null : result.error;
};
const step = { id: "a", kind: "agent", label: "A", detail: "", x: 0, y: 0 };

describe("JSON", () => {
  it.each(all)("reads %s back the way it was", (_, g) => {
    const result = parseJson(toJson(g));
    expect(result.ok && shown(result.value)).toEqual(shown(g));
  });

  it.each([
    ["{", /not valid JSON/],
    ["[]", /not a graph/],
    [{ steps: "x" }, /“steps” is missing/],
    [{ version: 9, steps: [] }, /version “9”/],
    [{ steps: [{ ...step, kind: "robot" }] }, /Step 1 has the kind “robot”/],
    [{ steps: [step, step] }, /Two steps have the id “a”/],
    [{ steps: [{ ...step, x: "1" }] }, /x is not a number/],
    [{ steps: [{ ...step, x: 1e9 }] }, /too far away/],
    [{ steps: [{ ...step, label: "x".repeat(MAX.label + 1) }] }, /limit is 40/],
    [{ steps: [step], lines: [{ from: "a", to: "b" }] }, /goes to “b”, but no step has that id/],
    [{ steps: [step], lines: [{ from: "a", to: "a" }] }, /same step/],
    [{ steps: Array.from({ length: MAX.steps + 1 }, (_, i) => ({ ...step, id: `${i}` })) }, /can hold 60/],
  ])("says what is wrong with %j", (data, message) => {
    expect(error(data)).toMatch(message);
  });

  it("does not trust ids", () => {
    const result = parseJson('{"steps":[{"id":"__proto__","kind":"end","x":0,"y":0},{"id":"constructor","kind":"start","x":0,"y":0}],"lines":[{"from":"constructor","to":"__proto__"}]}');
    expect(result.ok && result.value.lines[0]).toMatchObject({ from: "s2", to: "s1" });
  });
});

describe("a share link", () => {
  it.each(all)("holds all of %s", async (_, g) => {
    const hash = await toHash(g);
    expect(hash).toMatch(/^#g=[\w-]+$/);
    expect(hash.length).toBeLessThan(2500);
    const result = await fromHash(hash);
    expect(result.ok && shown(result.value)).toEqual(shown(g));
  });

  it.each([
    ["an object that cannot become text", [1, "", "", [["agent", "A", "", 0, 0, 0]], [[{ toString: 1, valueOf: 1 }, 0, "", 0]]]],
    ["a list that is far too deep", `[1,"","",[[${"[".repeat(50_000)}${"]".repeat(50_000)},"A","",0,0,0]],[]]`],
    ["a version that is far too deep", `[${"[".repeat(50_000)}${"]".repeat(50_000)},"","",[],[]]`],
  ])("refuses %s and does not throw", async (_, data) => {
    const text = typeof data === "string" ? data : JSON.stringify(data);
    const packed = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const hash = `#g=${Buffer.from(await new Response(packed).arrayBuffer()).toString("base64url")}`;
    expect(await fromHash(hash)).toMatchObject({ ok: false });
  });

  it("refuses links that are cut off, made up or far too big", async () => {
    const hash = await toHash(presets[0]);
    for (const bad of ["#g=", "#g=%%%", hash.slice(0, 60), `#g=${"A".repeat(30_000)}`]) {
      expect((await fromHash(bad)).ok).toBe(false);
    }
    const bomb = await toHash({ ...blank, title: "x".repeat(5_000_000) });
    expect(bomb.length).toBeLessThan(24_000);
    expect((await fromHash(bomb)).ok).toBe(false);
  });
});

describe("saving", () => {
  it("keeps a graph and ignores broken data", () => {
    const kept = new Map<string, string>();
    const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) };
    expect(loadGraph(storage)).toBeNull();
    expect(saveGraph(storage, presets[1])).toBe(true);
    expect(loadGraph(storage)?.title).toBe("BackPAC");
    for (const broken of ["", "{", '{"steps":1}']) {
      for (const key of kept.keys()) kept.set(key, broken);
      expect(loadGraph(storage)).toBeNull();
    }
  });

  it("copes with a browser that blocks storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    expect(loadGraph({ getItem: blocked })).toBeNull();
    expect(saveGraph({ setItem: blocked }, blank)).toBe(false);
  });

  it("knows a changed graph from one that was only opened", () => {
    expect([blank, ...presets].some(isOwnWork)).toBe(false);
    expect(isOwnWork({ ...presets[0], title: "Mine" })).toBe(true);
    expect(sameGraph(presets[0], { ...presets[0], origin: undefined })).toBe(true);
  });
});

describe("highlight", () => {
  it.each(all)("keeps every character of %s", (_, g) => {
    for (const [code, language] of [[toPython(g), "python"], [toJson(g), "json"]] as const) {
      expect(highlight(code, language).map((t) => t.text).join("")).toBe(code);
    }
  });

  it("does not mistake text for keywords", () => {
    const tokens = highlight(toPython(graph({ a: "start" }, [], { a: { label: 'return "import"' } })), "python");
    expect(tokens.filter((t) => t.text.includes('\\"import\\"')).every((t) => t.kind === "string")).toBe(true);
  });
});
