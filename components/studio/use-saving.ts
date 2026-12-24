import { useEffect, useRef } from "react";
import type { Opening } from "@/lib/studio/open";
import { isOwnWork } from "@/lib/studio/presets";
import { browserStorage, saveGraph } from "@/lib/studio/storage";
import type { Graph } from "@/lib/studio/types";
import type { Notice } from "./studio-context";

interface Saving {
  graph: Graph;
  opening: Opening;
  setAddress: (flow: string | null) => void;
  say: (notice: Notice) => void;
}

/** Keeps the visitor's own graph in the browser, and the address in step with the canvas. */
export function useSaving({ graph, opening, setAddress, say }: Saving) {
  const touched = useRef<Opening | null>(null);
  const warned = useRef(false);

  useEffect(() => {
    // A graph that was only opened, such as one from a link, does not replace the one that is kept.
    if (graph === opening.graph && touched.current !== opening) return;
    touched.current = opening;
    if (!isOwnWork(graph)) return setAddress(graph.origin ?? null);
    setAddress(null);
    if (saveGraph(browserStorage, graph) || warned.current) return;
    warned.current = true;
    say({ text: "This browser does not let me keep your graph. Copy a link or download the JSON to save it.", tone: "error" });
  }, [graph, opening, setAddress, say]);
}
