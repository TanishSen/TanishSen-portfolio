"use client";

import { useEffect, useRef } from "react";
import { MOTION_QUERY } from "@/hooks/use-reduced-motion";

const COUNT = 120;

/** How tall a bar is at rest, from 0 to 1. */
const rest = (i: number) => 0.1 + 0.2 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37));

/**
 * Amber bars along the end of the page. A wave runs through them once when they come into view, and
 * they rise under the pointer. When nothing touches them, nothing runs.
 */
export function Waveform() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia(MOTION_QUERY).matches) return;
    const bars = Array.from(el.children) as HTMLElement[];
    const height = bars.map((_, i) => rest(i));
    /** Where the wave is, in bars, and how strong it is. */
    let at = -20;
    let force = 0;
    let push = 0;
    let sweep: number | null = null;
    let frame = 0;

    const draw = (now: number) => {
      if (sweep !== null) {
        const t = (now - sweep) / 1800;
        at = -12 + t * (COUNT + 24);
        push = t < 1 ? 1 : 0;
        if (t >= 1) sweep = null;
      }
      force += (push - force) * 0.12;
      let moving = force > 0.004 || push > 0;
      bars.forEach((bar, i) => {
        const near = Math.exp(-((i - at) ** 2) / 60);
        const goal = rest(i) + force * near * (0.45 + 0.35 * Math.sin(i * 1.7 + now / 130));
        const next = height[i] + (goal - height[i]) * 0.22;
        if (Math.abs(next - height[i]) > 0.001) moving = true;
        height[i] = next;
        bar.style.transform = `scaleY(${next.toFixed(3)})`;
      });
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      frame ||= requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      sweep = null;
      at = ((e.clientX - box.left) / box.width) * COUNT;
      push = 1;
      wake();
    };
    const leave = () => {
      push = 0;
      wake();
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        sweep = performance.now();
        wake();
      },
      { threshold: 0.6 },
    );

    watch.observe(el);
    // The whole section moves them, not just the bars.
    const area = el.parentElement ?? el;
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="mt-16 flex h-32 items-end gap-[3px] px-1 md:mt-24 md:h-48 md:gap-1">
      {Array.from({ length: COUNT }, (_, i) => (
        <span
          key={i}
          className="bg-accent h-full flex-1 origin-bottom rounded-t-sm max-md:[&:nth-child(n+61)]:hidden"
          style={{ transform: `scaleY(${rest(i).toFixed(3)})` }}
        />
      ))}
    </div>
  );
}
