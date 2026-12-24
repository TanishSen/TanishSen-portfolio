import { parseJson, toJson } from "./json";
import type { Graph } from "./types";

const KEY = "tanishsen.studio.graph";

/** The browser's own storage. Even asking for it throws in some privacy settings, so it is asked late. */
export const browserStorage: Pick<Storage, "getItem" | "setItem"> = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

/** The graph this browser kept, or null when there is none or it can no longer be read. */
export function loadGraph(storage: Pick<Storage, "getItem">): Graph | null {
  try {
    const text = storage.getItem(KEY);
    const graph = text === null ? null : parseJson(text);
    return graph?.ok ? graph.value : null;
  } catch {
    return null;
  }
}

/** Returns false when the browser does not let the page keep anything. */
export function saveGraph(storage: Pick<Storage, "setItem">, graph: Graph): boolean {
  try {
    storage.setItem(KEY, toJson(graph));
    return true;
  } catch {
    return false;
  }
}
