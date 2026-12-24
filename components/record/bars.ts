import { MOTION_QUERY } from "@/hooks/use-reduced-motion";
import { readLevels } from "./music";

const LOWEST = 0.16;

/** Lets the music move the four bars beside my name. The function it returns sets them down again. */
export function moveBars() {
  if (window.matchMedia(MOTION_QUERY).matches) return () => {};
  const bars = [...document.querySelectorAll<HTMLElement>(".bars > span")];
  let frame = requestAnimationFrame(function move() {
    const levels = readLevels();
    bars.forEach((bar, i) => {
      bar.style.transform = `scaleY(${(LOWEST + (1 - LOWEST) * levels[i % levels.length]).toFixed(3)})`;
    });
    frame = requestAnimationFrame(move);
  });
  return () => {
    cancelAnimationFrame(frame);
    for (const bar of bars) bar.style.transform = "";
  };
}
