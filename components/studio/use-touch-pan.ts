import { useReactFlow } from "@xyflow/react";
import { useEffect, type RefObject } from "react";
import type { Point } from "@/lib/studio/types";
import { SMALLEST } from "./use-view";

const BIGGEST = 2;

/**
 * Moves the canvas by touch and leaves the page free to scroll: a finger that goes up or down
 * scrolls the page, one that goes sideways moves the canvas, and two fingers zoom. The library
 * can only do all or nothing here. The styles set `touch-action` to match.
 */
export function useTouchPan(canvas: RefObject<HTMLElement | null>, enabled: boolean) {
  const { getViewport, setViewport } = useReactFlow();

  useEffect(() => {
    const box = canvas.current;
    if (!box || !enabled) return;
    const fingers = new Map<number, Point>();
    let moved = false;

    const at = (e: PointerEvent): Point => {
      const { left, top } = box.getBoundingClientRect();
      return { x: e.clientX - left, y: e.clientY - top };
    };
    const down = (e: PointerEvent) => {
      const onBoard = e.target instanceof Element && !e.target.closest(".react-flow__node.selected, .nopan");
      if (e.pointerType !== "touch" || !onBoard) return;
      if (fingers.size === 0) moved = false;
      if (fingers.size < 2) fingers.set(e.pointerId, at(e));
    };
    const move = (e: PointerEvent) => {
      const before = fingers.get(e.pointerId);
      if (!before) return;
      const now = at(e);
      if (!moved && Math.hypot(now.x - before.x, now.y - before.y) < 6) return;
      moved = true;
      const view = getViewport();
      const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
      fingers.set(e.pointerId, now);
      if (!other) {
        void setViewport({ ...view, x: view.x + now.x - before.x, y: view.y + now.y - before.y });
        return;
      }
      const grown = Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(before.x - other.x, before.y - other.y));
      const zoom = Math.min(BIGGEST, Math.max(SMALLEST, view.zoom * grown));
      const old = { x: (before.x + other.x) / 2, y: (before.y + other.y) / 2 };
      const middle = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
      const scale = zoom / view.zoom;
      void setViewport({ x: middle.x - (old.x - view.x) * scale, y: middle.y - (old.y - view.y) * scale, zoom });
    };
    const up = (e: PointerEvent) => void fingers.delete(e.pointerId);
    // A finger that moved the canvas did not mean to press the card under it.
    const click = (e: MouseEvent) => {
      if (!moved) return;
      moved = false;
      e.stopPropagation();
      e.preventDefault();
    };

    box.addEventListener("pointerdown", down);
    box.addEventListener("click", click, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("click", click, true);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [canvas, enabled, getViewport, setViewport]);
}
