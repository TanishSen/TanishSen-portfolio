"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { MOTION_QUERY } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/** Milliseconds for one turn, the same as `.turning` in globals.css. */
const TURN = 22_000;
/** Less than this many degrees is a press, not a spin. */
const PRESS = 3;
const FASTEST = 90;
const NOTES = [
  { sign: "♪", x: "2.5rem", turn: "18deg", at: "right-[8%] top-[22%]" },
  { sign: "♫", x: "-3rem", turn: "-16deg", at: "left-[6%] top-[28%]" },
  { sign: "♩", x: "1rem", turn: "24deg", at: "left-[52%] top-[2%]" },
];

/**
 * The record in the hero. It turns by itself, a press on it or on the button stops it, and a drag
 * spins it by hand. The bars in the header move while it plays.
 */
export function Record({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const grip = useRef<{
    angle: number;
    from: number;
    turned: number;
    speed: number;
    time: number;
  } | null>(null);
  const [playing, setPlaying] = useState(true);
  const [touched, setTouched] = useState(false);
  const [seen, setSeen] = useState(true);
  /** Counts the spins. Each one lets three notes out. */
  const [spins, setSpins] = useState(0);
  const on = playing && seen;

  useEffect(() => {
    if (window.matchMedia(MOTION_QUERY).matches) setPlaying(false);
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    if (root.current) watch.observe(root.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (on) document.documentElement.dataset.record = "on";
    return () => {
      delete document.documentElement.dataset.record;
    };
  }, [on]);

  const turning = () => ring.current?.getAnimations()[0];

  /** Lets the ring slow down, or speed up, until it turns as fast as it plays. */
  function settle(speed: number) {
    const turn = turning();
    if (!turn) return;
    turn.updatePlaybackRate(speed);
    turn.play();
    const step = () => {
      if (grip.current || ring.current === null) return;
      speed += (1 - speed) * 0.045;
      const done = Math.abs(speed - 1) < 0.02;
      turn.updatePlaybackRate(done ? 1 : speed);
      if (!done) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const angleOf = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };

  function toggle() {
    setTouched(true);
    if (!playing) setSpins((n) => n + 1);
    setPlaying(!playing);
  }

  function take(e: PointerEvent) {
    if (e.button !== 0 || grip.current) return;
    const turn = turning();
    e.currentTarget.setPointerCapture(e.pointerId);
    turn?.pause();
    grip.current = {
      angle: angleOf(e),
      from: Number(turn?.currentTime ?? 0),
      turned: 0,
      speed: 0,
      time: e.timeStamp,
    };
  }

  function drag(e: PointerEvent) {
    const held = grip.current;
    if (!held) return;
    const angle = angleOf(e);
    const step = ((angle - held.angle + 540) % 360) - 180;
    const time = Math.max(1, e.timeStamp - held.time);
    held.turned += step;
    held.speed = held.speed * 0.6 + ((step / time) * TURN * 0.4) / 360;
    held.angle = angle;
    held.time = e.timeStamp;
    const turn = turning();
    if (turn) turn.currentTime = (((held.from + (held.turned / 360) * TURN) % TURN) + TURN) % TURN;
  }

  function release(e: PointerEvent) {
    const held = grip.current;
    if (!held) return;
    grip.current = null;
    if (Math.abs(held.turned) < PRESS) {
      settle(1);
      if (e.type === "pointerup") toggle();
      return;
    }
    const waited = e.timeStamp - held.time > 80;
    // An animation that repeats forever cannot run backwards past its start, so it starts far in.
    const turn = turning();
    if (turn) turn.currentTime = Number(turn.currentTime ?? 0) + TURN * 1000;
    setTouched(true);
    setPlaying(true);
    setSpins((n) => n + 1);
    settle(waited ? 0 : Math.max(-FASTEST, Math.min(FASTEST, held.speed)));
  }

  return (
    <div ref={root} className={cn("record relative aspect-square", !on && "still", touched && "played", className)}>
      <div
        onPointerDown={take}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
        className="vinyl arrive absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        <div className="absolute inset-[23%] rounded-full bg-[#273281] shadow-[0_0_0_2px_rgb(0_0_0/0.5)]">
          <div ref={ring} aria-hidden="true" className="turning absolute inset-0">
            <svg viewBox="0 0 200 200" className="size-full overflow-visible">
              <path id="label-line" d="M100 10.5a89.5 89.5 0 1 1-.01 0" fill="none" />
              <text className="fill-white text-[12.5px] font-medium tracking-normal">
                <textPath href="#label-line" textLength="556">
                  Tanish Sen, full stack and AI engineer · Side A · Canvas Meets Code · 33⅓ rpm ·
                </textPath>
              </text>
            </svg>
          </div>
          <div className="absolute inset-[13%] overflow-hidden rounded-full">{children}</div>
        </div>
      </div>

      <Tonearm />

      {spins > 0 &&
        NOTES.map(({ sign, x, turn, at }, i) => (
          <span
            key={`${spins}-${sign}`}
            aria-hidden="true"
            className={cn("text-accent pointer-events-none absolute text-4xl opacity-0 motion-reduce:hidden", at)}
            style={
              {
                "--x": x,
                "--turn": turn,
                animation: `note 1500ms ${i * 130}ms var(--ease-out)`,
              } as React.CSSProperties
            }
          >
            {sign}
          </span>
        ))}

      <button
        type="button"
        onClick={toggle}
        className="appear absolute bottom-[2%] left-[2%] grid size-11 cursor-pointer place-items-center rounded-full border border-zinc-300 bg-white text-zinc-900 transition-[background-color,scale] duration-200 hover:bg-zinc-100 active:scale-95 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
        aria-label={playing ? "Stop the record" : "Play the record"}
      >
        {playing ? <PauseIcon aria-hidden="true" className="size-4" /> : <PlayIcon aria-hidden="true" className="size-4" />}
      </button>
    </div>
  );
}

/** The arm lifts off when the record stops. */
function Tonearm() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className="needle pointer-events-none absolute inset-0 size-full overflow-visible">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M312 44 340 -6" stroke="#52525b" strokeWidth="13" />
        <path d="M312 44C330 118 333 176 312 232L290 274" stroke="#27272a" strokeWidth="8" />
        <path d="M312 44C330 118 333 176 312 232L290 274" stroke="#d4d4d8" strokeWidth="5" />
        <path d="M294 266 281 291" stroke="#e4e4e7" strokeWidth="14" strokeLinecap="butt" />
        <path d="M282.500 288 278 297" stroke="var(--accent)" strokeWidth="8" strokeLinecap="butt" />
      </g>
      <circle cx="312" cy="44" r="19" fill="#3f3f46" stroke="#71717a" />
      <circle cx="312" cy="44" r="8" fill="#a1a1aa" />
    </svg>
  );
}
