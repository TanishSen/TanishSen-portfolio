import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { firstGraph, type Opening } from "@/lib/studio/open";
import { hasSharedGraph } from "@/lib/studio/share";
import { browserStorage, loadGraph } from "@/lib/studio/storage";

export interface OpeningProps {
  opening: Opening;
  setAddress: (flow: string | null) => void;
}

/**
 * The graph the address asks for. It opens a new one when a link inside the site or a pasted share
 * link changes the address, but not when the editor itself does.
 */
export function useOpening() {
  const flow = useSearchParams().get("flow");
  const [opening, setOpening] = useState<Opening | null>(null);
  const handled = useRef<string | null | undefined>(undefined);
  const turn = useRef(0);

  const open = useCallback(async (name: string | null) => {
    const mine = ++turn.current;
    const next = await firstGraph({ flow: name, hash: window.location.hash, saved: loadGraph(browserStorage) });
    if (mine === turn.current) setOpening(next);
  }, []);

  useEffect(() => {
    if (handled.current === flow) return;
    const isFirst = handled.current === undefined;
    handled.current = flow;
    if (isFirst || flow !== null) void open(flow);
  }, [flow, open]);

  useEffect(() => {
    const onHash = () => {
      if (hasSharedGraph(window.location.hash)) void open(null);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [open]);

  /** Makes the address fit what is on the canvas, so a reload shows the same graph. */
  const setAddress = useCallback((name: string | null) => {
    if (handled.current === name && !hasSharedGraph(window.location.hash)) return;
    handled.current = name;
    window.history.replaceState(null, "", name === null ? window.location.pathname : `?flow=${encodeURIComponent(name)}`);
  }, []);

  return { opening, setAddress };
}
