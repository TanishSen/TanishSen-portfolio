"use client";

import { useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import { edgeKey } from "@/lib/flow/layout";
import type { Flow } from "@/lib/flow/types";
import { gsap, MOTION_OK, MOTION_REDUCED, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { RunState } from "./use-run";

/** Seconds between one column of cards and the next while a graph is drawn. */
const BEAT = 0.16;
/** The graph never waits longer than this for the visitor to scroll on. */
const LONGEST_WAIT = 1.2;

export interface RunControls {
  /** Plays one request through the flow. */
  play: () => void;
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
 * Moves the parts of a `FlowMap`. It holds everything that needs GSAP, so `useRun` can load it late.
 * A note follows each edge on the path and the node it reaches becomes active. With reduced motion
 * the nodes light up in turn and nothing travels.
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
    timeline.current?.kill();
    timeline.current = null;
    const train = root.current?.querySelectorAll("[data-note]");
    if (train) gsap.set(train, { autoAlpha: 0 });
  };

  const play = contextSafe(() => {
    finishDrawing();
    timeline.current?.kill();
    const map = visibleMap(root.current);
    if (!map) return;
    const still = window.matchMedia(MOTION_REDUCED).matches;
    const train = map.querySelector<SVGGElement>("[data-note]");
    let step = 0;

    const tl = gsap.timeline({
      // A run waits while its graph is off screen, so nobody misses the middle of it.
      scrollTrigger: { trigger: map, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
      onComplete: () => onState({ step, playing: false }),
    });
    tl.call(() => onState({ step: 0, playing: true }), undefined, 0);
    tl.to({}, { duration: 0.35 });

    flow.path.slice(1).forEach((id, i) => {
      const from = flow.path[i];
      const forward = map.querySelector<SVGPathElement>(`[data-edge="${edgeKey({ from, to: id })}"]`);
      const back = forward ? null : map.querySelector<SVGPathElement>(`[data-edge="${edgeKey({ from: id, to: from })}"]`);
      const track = forward ?? back;
      if (track && train && !still) {
        const [start, end] = forward ? [0, 1] : [1, 0];
        const seconds = gsap.utils.clamp(0.45, 1.1, track.getTotalLength() / 340);
        tl.set(train, { autoAlpha: 1 });
        tl.to(train, {
          duration: seconds,
          ease: "power2.inOut",
          motionPath: { path: track, align: track, alignOrigin: [0.5, 0.5], start, end },
        });
      }
      tl.call(() => {
        step = i + 1;
        onState({ step, playing: true });
      });
      tl.to({}, { duration: still ? 0.9 : 0.55 });
    });
    if (train) tl.to(train, { autoAlpha: 0, duration: 0.2 });
    timeline.current = tl;
  });

  useImperativeHandle(ref, () => ({ play, stop, finishDrawing }));

  return null;
}

/** The staff is ruled first, then cards land on it column by column and each one sends out its edges. */
function drawGraph(map: HTMLElement, flow: Flow) {
  const column = new Map(flow.nodes.map((n) => [n.id, n.col]));
  const startOf = (id = "") => 0.15 + (column.get(id) ?? 0) * BEAT;
  const tl = gsap.timeline({ paused: true });

  const staff = map.querySelectorAll("[data-staff]");
  // The narrow layout has lanes and no staff.
  if (staff.length) tl.from(staff, { scaleX: 0, transformOrigin: "left", duration: 0.9, ease: "power3.out", stagger: 0.04 }, 0);

  map.querySelectorAll<HTMLElement>("[data-node]").forEach((card) => {
    const at = startOf(card.dataset.node);
    tl.from(card, { opacity: 0, duration: 0.25, ease: "power2.out", clearProps: "opacity" }, at);
    tl.from(card, { y: -16, duration: 0.55, ease: "back.out(1.7)", clearProps: "transform" }, at);
  });
  const edges = map.querySelectorAll<SVGPathElement>("[data-edge]");
  edges.forEach((edge) => {
    const [from] = (edge.dataset.edge ?? "").split("__");
    tl.from(edge, { drawSVG: "0%", duration: 0.45, ease: "power2.inOut" }, startOf(from) + 0.15);
  });
  if (staff.length) tl.set(staff, { clearProps: "transform,transformOrigin" });
  return tl.set(edges, { clearProps: "strokeDasharray,strokeDashoffset" });
}

/** Of the wide and the tall map, the one CSS is showing. */
function visibleMap(root: HTMLElement | null) {
  const maps = root?.querySelectorAll<HTMLElement>(".flow-wide, .flow-tall") ?? [];
  return [...maps].find((m) => m.offsetParent !== null) ?? null;
}
