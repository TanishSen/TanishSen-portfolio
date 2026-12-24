import { describe, expect, it } from "vitest";
import { firstGraph } from "./open";
import { agentProjects } from "@/lib/work/projects";
import { blank, isOwnWork, presets } from "./presets";
import { toHash } from "./share";
import { validate } from "./validate";

const own = { ...blank, title: "Mine" };
const nothing = { flow: null, hash: "", saved: null };

describe("firstGraph", () => {
  it("shows my first graph to a new visitor", async () => {
    expect(await firstGraph(nothing)).toEqual({ graph: presets[0] });
  });

  it("opens the graph the address asks for and keeps the visitor's own", async () => {
    expect((await firstGraph({ ...nothing, flow: "backpac" })).graph.title).toBe("BackPAC");
    expect(await firstGraph({ ...nothing, flow: "groundwork", saved: own })).toMatchObject({
      graph: { title: "Groundwork" },
      before: { title: "Mine" },
      notice: expect.stringContaining("one undo away"),
    });
  });

  it.each(agentProjects.map((p) => p.slug))("opens the flow of %s, which its page links to", async (slug) => {
    const { graph, notice } = await firstGraph({ ...nothing, flow: slug });
    expect(graph.origin).toBe(slug);
    expect(notice).toBeUndefined();
    expect(isOwnWork(graph)).toBe(false);
    expect(validate(graph)).toEqual([]);
  });

  it("falls back to the first graph for a name it does not know", async () => {
    const { graph, notice } = await firstGraph({ ...nothing, flow: "<b>nope</b>".repeat(20) });
    expect(graph).toBe(presets[0]);
    expect(notice).toContain("I have no graph called");
    expect(notice?.length).toBeLessThan(140);
  });

  it("goes on with the visitor's own graph", async () => {
    expect((await firstGraph({ ...nothing, saved: own })).graph).toBe(own);
    expect((await firstGraph({ ...nothing, saved: presets[1] })).graph).toBe(presets[0]);
  });

  it("opens a shared graph, and says so when the link is broken", async () => {
    const hash = await toHash({ ...own, title: "Shared" });
    expect(await firstGraph({ flow: "backpac", hash, saved: own })).toMatchObject({ graph: { title: "Shared" }, before: own });
    expect(await firstGraph({ flow: null, hash: hash.slice(0, 30), saved: own })).toMatchObject({
      graph: own,
      notice: expect.stringContaining("cut off"),
    });
  });
});
