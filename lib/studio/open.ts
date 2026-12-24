import { isCrowded, tidy } from "./layout";
import { isOwnWork, findPreset, presets } from "./presets";
import { fromHash, hasSharedGraph } from "./share";
import type { Graph } from "./types";

export interface Opening {
  graph: Graph;
  /** The visitor's own graph from last time, when another one is shown. Undo brings it back. */
  before?: Graph;
  notice?: string;
}

interface Asked {
  /** The `flow` part of the address, such as `backpac`. */
  flow: string | null;
  hash: string;
  saved: Graph | null;
}

/** Decides what the studio shows first: a shared graph, one of mine, the visitor's own, or the first of mine. */
export async function firstGraph({ flow, hash, saved }: Asked): Promise<Opening> {
  const own = saved && isOwnWork(saved) ? roomy(saved) : undefined;
  const kept = own ? " Your own graph is one undo away." : "";

  if (hasSharedGraph(hash)) {
    const shared = await fromHash(hash);
    if (shared.ok) return { graph: roomy(shared.value), before: own, notice: `This is the graph from the link.${kept}` };
    return { graph: own ?? presets[0], notice: shared.error };
  }
  if (flow !== null) {
    const preset = findPreset(flow);
    if (preset) return { graph: preset, before: own, notice: own && `This is ${preset.title}.${kept}` };
    return {
      graph: presets[0],
      before: own,
      notice: `I have no graph called “${flow.slice(0, 40)}”, so this is ${presets[0].title}.${kept}`,
    };
  }
  return own ? { graph: own, notice: "This is the graph you worked on last time." } : { graph: presets[0] };
}

const roomy = (graph: Graph) => (isCrowded(graph) ? tidy(graph) : graph);
