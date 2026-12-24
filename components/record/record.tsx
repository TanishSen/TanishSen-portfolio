"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { moveBars } from "./bars";
import { fetchMusic, prepareMusic, putAway, restMusic, setNear, wakeMusic } from "./music";
import { createTurntable, type Turntable } from "./turntable";

/** The needle needs this long to come down (`.needle` in globals.css), and the music starts when it does. */
const LANDING_MS = 620;
/** After this long without music the caption says why. */
const LATE_MS = 1600;
/** By then the record has run out and the music has faded. */
const RUN_OUT_MS = 1200;

const NOTES = [
  { sign: "♪", x: "2.5rem", turn: "18deg", at: "right-[8%] top-[22%]" },
  { sign: "♫", x: "-3rem", turn: "-16deg", at: "left-[6%] top-[28%]" },
  { sign: "♩", x: "1rem", turn: "24deg", at: "left-[52%] top-[2%]" },
];

const CAPTION = {
  off: ["Press the record", "to play music"],
  on: ["Playing Side A", "Press to pause"],
  late: ["The music", "is loading"],
  failed: ["The music did not load", "Press to try again"],
};

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

const angleOf = (e: PointerEvent) => {
  const box = e.currentTarget.getBoundingClientRect();
  return (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI;
};

/**
 * The record in the hero, and the only switch for its music. A press starts and stops both. A drag turns the
 * record by hand, and the music follows the hand. It plays on down the page, and ends when the page is left.
 */
export function Record({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const table = useRef<Turntable | null>(null);
  /** Counts the starts and stops. What an older one still wants to do is dropped. */
  const press = useRef(0);
  /** The click at the end of a spin is not a press. */
  const spun = useRef(false);
  const [state, setState] = useState<keyof typeof CAPTION>("off");
  /** Counts the starts. Each one lets three notes out. */
  const [starts, setStarts] = useState(0);
  const on = state === "on" || state === "late";

  useEffect(() => {
    const made = createTurntable(ring.current!);
    const count = press;
    table.current = made;
    const watch = new IntersectionObserver(([entry]) => {
      made.setSeen(entry.isIntersecting);
      setNear(entry.isIntersecting);
    });
    watch.observe(root.current!);
    return () => {
      count.current++;
      watch.disconnect();
      made.remove();
      putAway();
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    document.documentElement.dataset.record = "on";
    const setDown = moveBars();

    // Nobody listens to a page in the background. The needle goes back on when the visitor comes back.
    async function onVisibility() {
      const mine = ++press.current;
      if (document.hidden) {
        table.current?.setNeedle(false);
        await wait(RUN_OUT_MS);
        if (mine === press.current) restMusic();
        return;
      }
      const awake = await Promise.race([wakeMusic(), wait(RUN_OUT_MS)]);
      if (mine !== press.current) return;
      // It may still be loading, so this waits for it like a press does.
      if (!awake) void stop();
      else if (!(await play(mine))) void stop("failed");
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      delete document.documentElement.dataset.record;
      setDown();
    };
  }, [on]);

  async function start() {
    const mine = ++press.current;
    setState("on");
    setStarts((n) => n + 1);
    table.current?.start();
    if (!(await play(mine, LANDING_MS))) void stop("failed");
  }

  /** Puts the needle on as soon as there is music, and says when that takes long. False when it did not load. */
  async function play(mine: number, landing = 0) {
    const late = setTimeout(() => mine === press.current && setState("late"), LATE_MS);
    try {
      await Promise.all([prepareMusic(), wait(landing)]);
      if (mine !== press.current) return true;
      setState("on");
      table.current?.setNeedle(true);
      return true;
    } catch {
      return mine !== press.current;
    } finally {
      clearTimeout(late);
    }
  }

  async function stop(next: "off" | "failed" = "off") {
    const mine = ++press.current;
    setState(next);
    table.current?.stop();
    await wait(RUN_OUT_MS);
    if (mine === press.current) restMusic();
  }

  const reach = () => void fetchMusic().catch(() => {});

  function take(e: PointerEvent) {
    reach();
    spun.current = false;
    if (e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    table.current?.take(angleOf(e), e.timeStamp);
  }

  function release(e: PointerEvent) {
    if (!table.current?.release(e.timeStamp)) return;
    spun.current = true;
    if (e.type === "pointerup" && !on) void start();
  }

  return (
    <div ref={root} data-on={on || undefined} className={cn("record relative aspect-square", className)}>
      <button
        type="button"
        aria-label={on ? "Pause the music" : "Play music"}
        onClick={() => {
          if (!spun.current) void (on ? stop() : start());
          spun.current = false;
        }}
        onPointerEnter={reach}
        onFocus={reach}
        onPointerDown={take}
        onPointerMove={(e) => table.current?.drag(angleOf(e), e.timeStamp)}
        onPointerUp={release}
        onPointerCancel={release}
        className="vinyl arrive absolute inset-0 block cursor-pointer touch-pan-y outline-offset-4 transition-[scale] duration-200 ease-out select-none [-webkit-touch-callout:none] active:scale-[0.99]"
      >
        <span className="absolute inset-[23%] rounded-full bg-[#273281] shadow-[0_0_0_2px_rgb(0_0_0/0.5)]">
          <span ref={ring} aria-hidden="true" className="absolute inset-0">
            <svg viewBox="0 0 200 200" className="size-full overflow-visible">
              <path id="label-line" d="M100 10.5a89.5 89.5 0 1 1-.01 0" fill="none" />
              <text className="fill-white text-[12.5px] font-medium tracking-normal">
                <textPath href="#label-line" textLength="556">
                  Tanish Sen, full stack and AI engineer · Side A · Canvas Meets Code · 33⅓ rpm ·
                </textPath>
              </text>
            </svg>
          </span>
          <span className="absolute inset-[13%] overflow-hidden rounded-full">{children}</span>
        </span>
      </button>

      <Tonearm />

      {starts > 0 &&
        NOTES.map(({ sign, x, turn, at }, i) => (
          <span
            key={`${starts}-${sign}`}
            aria-hidden="true"
            className={cn("text-accent pointer-events-none absolute text-4xl opacity-0 motion-reduce:hidden", at)}
            style={{ "--x": x, "--turn": turn, animation: `note 1500ms ${LANDING_MS + i * 130}ms var(--ease-out)` } as CSSProperties}
          >
            {sign}
          </span>
        ))}

      <p
        role="status"
        className="appear pointer-events-none absolute bottom-[2%] left-[2%] text-sm leading-snug text-zinc-600 max-lg:-left-12 max-sm:left-[calc(2.5rem-22vw)] dark:text-zinc-400 [@media(scripting:none)]:hidden"
      >
        {/* The button already says the rest to a screen reader. */}
        <span aria-hidden={state !== "failed"}>
          {CAPTION[state][0]}
          <br />
          {CAPTION[state][1]}
        </span>
      </p>
    </div>
  );
}

/** The arm comes down when the record plays, and lifts off when it stops. */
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
