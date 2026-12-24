import { useReactFlow } from "@xyflow/react";
import { useMemo, type RefObject } from "react";
import { MOTION_REDUCED } from "@/lib/gsap";
import { viewOf, viewWith } from "@/lib/studio/geometry";
import type { Graph, Point } from "@/lib/studio/types";

/** At this size the names on the cards are 12px. A graph that is wider starts at its beginning. */
export const READABLE = 0.86;
export const SMALLEST = 0.3;

/** The steps to add float over the bottom of the canvas. */
const DOCK = 104;
const hasDock = () => window.matchMedia("(min-width: 768px)").matches;

const isStill = () => window.matchMedia(MOTION_REDUCED).matches;
const glide = () => (isStill() ? 0 : 300);

/** Moves the camera. It measures the canvas itself, because the library hears about a new size too late. */
export function useView(canvas: RefObject<HTMLElement | null>) {
  const flow = useReactFlow();
  return useMemo(() => {
    const size = () => {
      const box = canvas.current;
      return [box?.clientWidth ?? 0, box?.clientHeight ?? 0] as const;
    };
    return {
      /** Shows a graph that was just opened. */
      open: (graph: Graph) => void flow.setViewport(viewOf(graph.steps, ...size(), READABLE, hasDock() ? DOCK : undefined)),
      /** Shows everything, however small. */
      fit: (graph: Graph) => void flow.setViewport(viewOf(graph.steps, ...size(), SMALLEST, hasDock() ? DOCK : undefined), { duration: glide() }),
      /** Moves to a card, unless it can be seen already. */
      bring: (point: Point) => {
        const view = viewWith(point, flow.getViewport(), ...size(), hasDock() ? DOCK : 0);
        if (view) void flow.setViewport(view, { duration: glide() });
      },
      sees: (point: Point) => viewWith(point, flow.getViewport(), ...size(), hasDock() ? DOCK : 0) === null,
      middle: (): Point => {
        const { x, y, zoom } = flow.getViewport();
        const [width, height] = size();
        return { x: (width / 2 - x) / zoom, y: (height / 2 - y) / zoom };
      },
      /** Scrolls the page to the canvas, if it is not on the screen already. */
      reveal: () => canvas.current?.scrollIntoView({ block: "nearest", behavior: isStill() ? "instant" : "smooth" }),
      zoomIn: () => void flow.zoomIn({ duration: isStill() ? 0 : 200 }),
      zoomOut: () => void flow.zoomOut({ duration: isStill() ? 0 : 200 }),
    };
  }, [canvas, flow]);
}

export type StudioView = ReturnType<typeof useView>;
