import { describe, expect, it } from "vitest";
import { allProjects } from "./projects";

describe.each(allProjects.map((p) => [p.slug, p] as const))("%s", (_, project) => {
  const { flow } = project;
  const ids = flow.nodes.map((n) => n.id);

  it("has unique steps on their own place in the grid", () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(flow.nodes.map((n) => `${n.col},${n.row}`)).size).toBe(ids.length);
  });

  it("only connects steps that exist", () => {
    for (const e of flow.edges) expect(ids).toEqual(expect.arrayContaining([e.from, e.to]));
  });

  it("plays a path that follows its edges", () => {
    flow.path.slice(1).forEach((to, i) => {
      const from = flow.path[i];
      const joined = flow.edges.some((e) => (e.from === from && e.to === to) || (e.from === to && e.to === from));
      expect(joined, `${from} to ${to}`).toBe(true);
    });
  });
});

it("gives every project its own address", () => {
  expect(new Set(allProjects.map((p) => p.slug)).size).toBe(allProjects.length);
});
