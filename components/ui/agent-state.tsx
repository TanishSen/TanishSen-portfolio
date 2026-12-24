// Agent state from 000h by Cojeev, MIT licence: https://cojeev.com/ui/docs/agent-state/
// The shapes, colors and motion are the original ones. Its page-wide styles, fonts and settings are left out.
"use client";

import { motion, useInView, useReducedMotion, type Transition } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type AgentStatus = "idle" | "thinking" | "working" | "needs-input" | "complete" | "error";

/** Every shape has the same number of curves, so one can flow into the other. */
const SHAPE: Record<AgentStatus, string> = {
  idle: "M90 24C116 17 151 32 153 60C157 84 139 96 124 116C111 135 81 141 59 126C34 113 22 85 32 61C43 36 65 31 90 24Z",
  thinking: "M90 18C120 27 132 19 148 51C163 78 141 92 135 116C127 146 94 137 68 129C40 123 18 98 30 70C40 48 66 7 90 18Z",
  working: "M90 17C114 11 156 41 151 65C146 85 165 110 134 123C106 140 85 121 61 131C34 140 17 94 30 71C44 47 68 25 90 17Z",
  "needs-input": "M90 27C121 20 147 29 145 61C143 82 162 111 134 125C108 138 91 114 65 127C35 140 28 101 31 76C34 48 62 33 90 27Z",
  complete: "M90 24C118 24 145 36 150 63C155 91 134 116 112 125C87 137 63 128 47 113C29 95 25 69 40 47C53 28 66 24 90 24Z",
  error: "M90 30C113 7 131 35 147 54C167 77 135 93 139 117C142 142 105 128 83 132C55 139 18 117 28 89C37 65 60 40 90 30Z",
};

const CREAM = "#f6efe2";
const INK = "#111111";

const PINK = { base: "#f0a4cc", light: "#f1d369", deep: "#d693b7" };
const COLOR: Record<AgentStatus, typeof PINK> = {
  idle: PINK,
  working: PINK,
  thinking: { base: "#95bae8", light: "#f0a4cc", deep: "#86a6cf" },
  "needs-input": { base: "#f1d369", light: CREAM, deep: "#d6bc60" },
  complete: { base: "#a8bc75", light: "#f1d369", deep: "#96a86a" },
  error: { ...PINK, deep: "#d7473c" },
};

const SPRING: Transition = { type: "spring", stiffness: 360, damping: 32, mass: 0.85 };

interface AgentStateProps {
  status?: AgentStatus;
  className?: string;
}

/** A soft shape with a small face that shows what an agent is doing. Say the same in words next to it. */
export function AgentState({ status = "idle", className }: AgentStateProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { margin: "40px" });
  const reduced = useReducedMotion();
  const visible = usePageVisible();

  const active = !reduced && inView && visible && (status === "thinking" || status === "working");
  const contour = SHAPE[status];
  const alternate = SHAPE[status === "thinking" ? "working" : "thinking"];
  const settle: Transition = reduced ? { duration: 0 } : SPRING;
  const flow = {
    initial: false,
    d: contour,
    animate: { d: active ? [contour, alternate, contour] : contour },
    transition: active ? { duration: status === "working" ? 5 : 7, repeat: Infinity, ease: "easeInOut" } : settle,
  } as const;
  const { base, light, deep } = COLOR[status];

  return (
    <svg
      ref={ref}
      data-slot="agent-state"
      data-status={status}
      viewBox="0 0 180 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ "--agent-base": base, "--agent-light": light, "--agent-deep": deep } as CSSProperties}
      className={cn("block h-auto w-22 overflow-visible forced-color-adjust-none", className)}
    >
      <defs>
        <radialGradient id={`${id}-body`} cx=".3" cy=".2" r=".85">
          <stop stopColor="var(--agent-light)" />
          <stop offset=".5" stopColor="var(--agent-base)" />
          <stop offset="1" stopColor="var(--agent-deep)" />
        </radialGradient>
        <radialGradient id={`${id}-fold`} cx=".65" cy=".22" r=".8">
          <stop stopColor={CREAM} stopOpacity=".84" />
          <stop offset=".4" stopColor="var(--agent-light)" stopOpacity=".7" />
          <stop offset="1" stopColor="var(--agent-deep)" stopOpacity=".2" />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x1="30" y1="30" x2="138" y2="134" gradientUnits="userSpaceOnUse">
          <stop stopColor={CREAM} stopOpacity=".92" />
          <stop offset=".48" stopColor="var(--agent-light)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--agent-deep)" stopOpacity=".8" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <motion.path {...flow} />
        </clipPath>
      </defs>
      <ellipse cx="92" cy="139" rx="43" ry="5" fill="var(--agent-deep)" opacity=".12" />
      <motion.path {...flow} fill={`url(#${id}-body)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <motion.g
          initial={false}
          animate={active ? { rotate: [0, 12, -6, 0], x: [0, 5, -3, 0] } : { rotate: 0, x: 0 }}
          transition={active ? { duration: 10, repeat: Infinity, ease: "easeInOut" } : settle}
          style={{ transformOrigin: "90px 80px" }}
        >
          <path d="M15 61C51 32 81 110 128 89C165 72 142 24 105 14C163 7 181 113 125 142C74 168 20 125 15 61Z" fill={`url(#${id}-fold)`} />
          <path d="M26 48C64 18 59 134 119 110C147 99 132 71 155 47" stroke={`url(#${id}-rim)`} strokeWidth="1.2" />
          <path d="M30 44C69 19 58 139 125 111C151 99 136 69 159 43" stroke={`url(#${id}-rim)`} strokeWidth=".65" opacity=".75" />
          <path d="M35 42C74 26 64 143 131 109C154 97 141 65 162 40" stroke={`url(#${id}-rim)`} strokeWidth=".5" opacity=".5" />
          <path d="M24 92C47 78 93 148 139 118" stroke="var(--agent-deep)" strokeOpacity=".25" strokeWidth="14" />
        </motion.g>
      </g>
      <motion.path {...flow} stroke={`url(#${id}-rim)`} strokeWidth="1.2" />
      <g stroke={INK} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <Mark status={status} />
      </g>
    </svg>
  );
}

/** The face, or the sign that takes its place. */
function Mark({ status }: { status: AgentStatus }) {
  if (status === "complete") return <path d="m77 79 9 9 19-21" />;
  if (status === "error") return <path d="M90 66v16M90 91h.01" />;
  if (status === "needs-input") return <path d="M84 72a7 7 0 0 1 14 0c0 5-8 6-8 11M90 92h.01" />;
  return <path d={`M77 77v5M101 77v5${status === "idle" ? "M84 91q6 4 12 0" : "M85 91h10"}`} />;
}

/** A shape nobody can see does not need to move. */
function usePageVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(document.visibilityState !== "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}
