import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { MOTION_REDUCED, gsap, useGSAP } from "@/lib/gsap";
import { choose, nextPart, shapeOf, startPlayback, type Playback } from "@/lib/studio/playback";
import { asking, leaving, questions } from "@/lib/studio/simulate";
import type { Graph, Line } from "@/lib/studio/types";

/** Seconds before a router picks a way by itself. */
const PATIENCE = 5;

/**
 * Plays a run on the stage: the canvas and the strip under it. The lines and the countdown are
 * found by data attribute, like in FlowPlayer.
 */
export function usePlayback(graph: Graph, stage: RefObject<HTMLElement | null>) {
  const [kept, setKept] = useState<{ playback: Playback; shape: string } | null>(null);
  const [auto, setAuto] = useState(true);
  const shape = useMemo(() => shapeOf(graph), [graph]);
  // A run stops when its steps or lines change. Moving and renaming cards is fine.
  const playback = kept?.shape === shape ? kept.playback : null;

  const latest = useRef(graph);
  useEffect(() => {
    latest.current = graph;
  }, [graph]);

  const timeline = useRef<gsap.core.Timeline | null>(null);
  const waits = useRef({ offScreen: false, held: false });
  const wait = useCallback((patch: Partial<typeof waits.current>) => {
    Object.assign(waits.current, patch);
    timeline.current?.paused(waits.current.offScreen || waits.current.held);
  }, []);

  // A run waits while the stage is off screen, so nobody misses the middle of it.
  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => wait({ offScreen: !entry.isIntersecting }));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [stage, wait]);

  useGSAP(
    () => {
      timeline.current = null;
      if (!playback || playback.phase === "over") return;
      const { run, phase } = playback;
      const now = latest.current;
      if (phase === "ask" && !(auto && questions(now, run).some((q) => q.step.kind !== "human"))) return;

      const still = window.matchMedia(MOTION_REDUCED).matches;
      const tl = gsap.timeline({
        paused: waits.current.offScreen || waits.current.held,
        onComplete: () => setKept((k) => k && { ...k, playback: nextPart(latest.current, k.playback) }),
      });
      if (phase === "ask") {
        tl.to({}, { duration: PATIENCE });
        if (!still) tl.fromTo("[data-countdown]", { scaleX: 1 }, { scaleX: 0, duration: PATIENCE, ease: "none" }, 0);
      } else if (phase === "work") {
        tl.to({}, { duration: still ? 1.1 : 0.7 });
        if (!still) asking(now, run).forEach((line) => draw(tl, stage.current, line, 0.15));
      } else {
        tl.to({}, { duration: 0.15 });
        if (!still) leaving(now, run).forEach((line) => draw(tl, stage.current, line, 0));
      }
      timeline.current = tl;
    },
    { scope: stage, dependencies: [playback, auto], revertOnUpdate: true },
  );

  const play = useCallback(() => {
    waits.current.held = false;
    setKept({ playback: startPlayback(latest.current), shape: shapeOf(latest.current) });
  }, []);
  const stop = useCallback(() => setKept(null), []);
  /** Takes the marks of a finished run off the cards. */
  const dismiss = useCallback(() => setKept((k) => (k?.playback.phase === "over" ? null : k)), []);
  const pick = useCallback((stepId: string, lineId?: string) => {
    waits.current.held = false;
    setKept((k) => k && { ...k, playback: choose(latest.current, k.playback, stepId, lineId) });
  }, []);
  const hold = useCallback((held: boolean) => wait({ held }), [wait]);

  return { playback, play, stop, dismiss, pick, auto, setAuto, hold };
}

/** Draws a line in navy, from the step the request leaves to the one it goes to. */
function draw(tl: gsap.core.Timeline, stage: HTMLElement | null, line: Line, at: number) {
  const beam = stage?.querySelector<SVGPathElement>(`[data-beam="${line.id}"]`);
  if (!beam) return;
  const duration = gsap.utils.clamp(0.3, 0.7, beam.getTotalLength() / 260);
  tl.set(beam, { visibility: "visible" }, at).fromTo(beam, { drawSVG: "0%" }, { drawSVG: "100%", duration, ease: "power2.inOut" }, at);
}
