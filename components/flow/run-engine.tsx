"use client";

import { useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import { edgeKey } from "@/lib/flow/layout";
import type { Flow } from "@/lib/flow/types";
import { gsap, MOTION_OK, MOTION_REDUCED, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { carry } from "./carry";
import type { RunState } from "./use-run";

/** Seconds between one card and the next while a graph is drawn. */
const BEAT = 0.08;
/** Seconds a step works before the request moves on. */
const WORK = 0.8;
const WORK_STILL = 1;
/** The graph never waits longer than this for the visitor to scroll on. */
const LONGEST_WAIT = 1.2;

export interface RunControls {
  /** Plays one request through the flow, from a step of its path on. */
  play: (from: number) => void;
  stop: () => void;
  /** Skips to the finished graph if it is still being drawn. */
  finishDrawing: () => void;
}

interface RunEngineProps {
  flow: Flow;
  root: RefObject<HTMLElement | null>;
  /** Read once. Draws the graph the first time it scrolls into view. */
  drawIn: boolean;
  onState: (state: RunState) => void;
  ref: Ref<RunControls>;
}

/**
 * Moves the parts of an `AgentGraph`. It holds everything that needs GSAP, so `useRun` can load it
 * late. A packet runs along each line on the path, and the step it reaches starts to work. In the
 * list, and with reduced motion, the steps light up in turn and nothing travels.
 */
export function RunEngine({ flow, root, drawIn, onState, ref }: RunEngineProps) {
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const drawing = useRef<gsap.core.Timeline | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const map = drawIn ? visibleMap(root.current) : null;
      // A graph that is on the screen already stays as it is.
      if (!map || map.getBoundingClientRect().top < window.innerHeight) return;

      gsap.matchMedia().add(MOTION_OK, (context) => {
        const play = () => drawing.current?.play();
        // Added to this context and not through contextSafe from useGSAP, which would nest the two in each other.
        const hide = () =>
          context.add(() => {
            drawing.current = drawGraph(map, flow);
            gsap.delayedCall(LONGEST_WAIT, play);
          });
        ScrollTrigger.create({ trigger: map, start: "top bottom", once: true, onEnter: hide });
        ScrollTrigger.create({ trigger: map, start: "top 78%", once: true, onEnter: play });
      });
    },
    { scope: root },
  );

  const finishDrawing = () => {
    drawing.current?.progress(1);
  };

  const stop = () => {
    timeline.current?.revert();
    timeline.current = null;
  };

  const play = contextSafe((from: number) => {
    finishDrawing();
    stop();
    const map = visibleMap(root.current);
    if (!map) return;
    const still = window.matchMedia(MOTION_REDUCED).matches;
    const packet = still ? null : map.querySelector<SVGCircleElement>("[data-packet]");
    const work = still ? WORK_STILL : WORK;
    let step = from;

    const tl = gsap.timeline({
      // A run waits while its graph is off screen, so nobody misses the middle of it.
      scrollTrigger: { trigger: map, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
      onComplete: () => onState({ step, playing: false }),
    });
    tl.call(() => onState({ step: from, playing: true }), undefined, 0);
    tl.to({}, { duration: work });

    flow.path.forEach((id, next) => {
      if (next <= from) return;
      const i = next - 1;
      const key = edgeKey({ from: flow.path[i], to: id });
      const beam = still ? null : map.querySelector<SVGPathElement>(`[data-beam="${key}"]`);
      if (beam) carry(tl, beam, packet);
      tl.call(() => {
        step = next;
        onState({ step, playing: true });
      });
      tl.to({}, { duration: work });
    });
    timeline.current = tl;
  });

  useImperativeHandle(ref, () => ({ play, stop, finishDrawing }));

  return null;
}

/** Cards land in the order a request can reach them, and each one sends out its lines. */
function drawGraph(map: HTMLElement, flow: Flow) {
  const place = new Map(flow.nodes.map((n, i) => [n.id, i]));
  const startOf = (id = "") => (place.get(id) ?? 0) * BEAT;
  const tl = gsap.timeline({ paused: true });

  map.querySelectorAll<HTMLElement>("[data-node]").forEach((card) => {
    const at = startOf(card.dataset.node);
    tl.from(card, { opacity: 0, duration: 0.25, ease: "power2.out", clearProps: "opacity" }, at);
    tl.from(card, { y: -10, duration: 0.4, ease: "power3.out", clearProps: "transform" }, at);
  });
  const edges = map.querySelectorAll<SVGPathElement>("[data-edge]");
  edges.forEach((edge) => {
    const [from] = (edge.dataset.edge ?? "").split("__");
    tl.from(edge, { drawSVG: "0%", duration: 0.45, ease: "power2.inOut" }, startOf(from) + 0.15);
  });
  const labels = map.querySelectorAll<HTMLElement>("[data-label]");
  labels.forEach((label) => {
    const [from] = (label.dataset.label ?? "").split("__");
    tl.from(label, { opacity: 0, duration: 0.25, clearProps: "opacity" }, startOf(from) + 0.4);
  });
  const rails = map.querySelectorAll("[data-rail]");
  if (rails.length) tl.from(rails, { opacity: 0, duration: 0.3, stagger: BEAT / 2, clearProps: "opacity" }, 0.2);
  return edges.length ? tl.set(edges, { clearProps: "strokeDasharray,strokeDashoffset" }) : tl;
}

/** Of the wide and the tall map, the one CSS is showing. */
function visibleMap(root: HTMLElement | null) {
  const maps = root?.querySelectorAll<HTMLElement>(".flow-wide, .flow-tall") ?? [];
  return [...maps].find((m) => m.offsetParent !== null) ?? null;
}
