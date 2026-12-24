import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Opening } from "@/lib/studio/open";
import type { Graph } from "@/lib/studio/types";
import type { Notice } from "./studio-context";

const NOTICE_MS = 8000;

/** One message at a time. It belongs to the graph it was said about, so the next change takes it away. */
export function useNotice(graph: Graph, opening: Opening) {
  const [said, setSaid] = useState<{ notice: Notice; on: Graph } | null>(null);
  const now = useRef(graph);
  useLayoutEffect(() => {
    now.current = graph;
  }, [graph]);
  const say = useCallback((notice: Notice | null) => setSaid(notice && { notice, on: now.current }), []);

  useEffect(() => {
    if (opening.notice) setSaid({ notice: { text: opening.notice, undo: Boolean(opening.before) }, on: opening.graph });
  }, [opening]);

  const notice = said?.on === graph ? said.notice : null;
  useEffect(() => {
    // Messages with a button and bad news stay until they are closed.
    if (!notice || notice.undo || notice.tone === "error") return;
    const timer = setTimeout(() => setSaid(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return { notice, say };
}
