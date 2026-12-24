import { useReactFlow } from "@xyflow/react";
import type { KeyboardEvent, RefObject } from "react";
import { findStep } from "@/lib/studio/graph";
import { SNAP } from "@/lib/studio/grid";
import { useStudio } from "./studio-context";
import type { StudioView } from "./use-view";

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** The id of the step an element on the canvas belongs to. */
export const stepOf = (element: EventTarget | null) =>
  element instanceof Element ? element.closest<HTMLElement>(".react-flow__node")?.dataset.id : undefined;

/** Keys for the canvas. They act on the card that has the focus, or else on what is picked. */
export function useCanvasKeys(box: RefObject<HTMLElement | null>, view: StudioView) {
  const { graph, picked, dispatch, inspect, rename, remove } = useStudio();
  const { getViewport, setViewport } = useReactFlow();

  return (event: KeyboardEvent) => {
    const target = event.target as Element;
    const focused = stepOf(target);
    if (event.defaultPrevented || (!focused && target.closest("button, input, a"))) return;
    const step = findStep(graph, focused ?? (picked?.type === "step" ? picked.id : undefined));
    const mod = event.metaKey || event.ctrlKey;
    const arrow = ARROWS[event.key];

    if (arrow && !mod && !event.altKey) {
      event.preventDefault();
      const [dx, dy] = arrow.map((n) => n * SNAP * (event.shiftKey ? 4 : 1));
      if (step) {
        const to = { x: step.x + dx, y: step.y + dy };
        dispatch({ type: "move", id: step.id, to });
        view.bring(to);
      } else {
        const now = getViewport();
        void setViewport({ ...now, x: now.x - dx * 3, y: now.y - dy * 3 });
      }
    } else if (event.key === "Enter" && step) {
      event.preventDefault();
      rename(step.id);
    } else if (event.key === " " && focused) {
      event.preventDefault();
      if (picked?.id === focused) dispatch({ type: "pick", picked: null });
      else inspect({ type: "step", id: focused });
    } else if (event.key === "Delete" || event.key === "Backspace") {
      const gone = step ? ({ type: "step", id: step.id } as const) : picked;
      if (!gone) return;
      event.preventDefault();
      remove(gone);
    } else if (event.key.toLowerCase() === "d" && mod && step) {
      event.preventDefault();
      dispatch({ type: "duplicate", id: step.id });
    } else if (event.key === "Escape" && picked) {
      dispatch({ type: "pick", picked: null });
      if (!focused) box.current?.focus({ preventScroll: true });
    }
  };
}
