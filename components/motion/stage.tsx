"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Starts the scroll scenes of the page. GSAP comes after the page works, so it never holds up the
 * first paint. Without it, and with reduced motion, every part simply stands where it belongs.
 */
export function Stage() {
  const path = usePathname();

  useEffect(() => {
    let left = false;
    let stop: (() => void) | undefined;
    // Titles are cut into lines, so the font has to be there first.
    Promise.all([import("./scenes"), document.fonts.ready])
      .then(([scenes]) => {
        if (!left) stop = scenes.play();
      })
      .catch(() => {});
    return () => {
      left = true;
      stop?.();
    };
  }, [path]);

  return null;
}
