import { useEffect, type RefObject } from "react";

/** Below this height there is no room for the big orb. */
const COMPACT_BELOW = 600;
/** Below this one, as over an open keyboard, the small print is cut to one line. */
const TIGHT_BELOW = 480;

/**
 * Keeps the panel inside the part of the screen that can be seen. A phone's keyboard covers the
 * bottom of the page without resizing it, and only visualViewport knows about that.
 * `aside` makes it small so the page can be seen.
 */
export function useRoom(panel: RefObject<HTMLElement | null>, aside: boolean) {
  useEffect(() => {
    const element = panel.current;
    const view = window.visualViewport;
    if (!element || !view) return;

    const fit = () => {
      // Zoomed in by hand, not by a keyboard. Leave the panel where it is.
      if (view.scale > 1.01) return;
      const covered = Math.max(0, window.innerHeight - view.height - view.offsetTop);
      element.style.setProperty("--room", `${view.height}px`);
      element.style.setProperty("--covered", `${covered}px`);
      element.toggleAttribute("data-compact", aside || view.height < COMPACT_BELOW);
      element.toggleAttribute("data-tight", aside || view.height < TIGHT_BELOW);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, [panel, aside]);
}
