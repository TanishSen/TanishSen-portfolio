"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AgentState } from "@/components/ui/agent-state";
import { cn } from "@/lib/utils";
import { isVoiceOn } from "./voice-choice";

const APPEAR_MS = 3000;
const HINT_MS = 6000;
const PHONE = "(max-width: 767px)";

type Panel = typeof import("./panel");

let loading: Promise<Panel> | undefined;

function loadPanel() {
  loading ??= import("./panel").catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}

/**
 * iOS lets a page speak only after it has spoken once inside a press. If the panel is still
 * loading at that moment, this silent utterance uses the press.
 */
function unlockVoice() {
  if (!isVoiceOn() || !("speechSynthesis" in window)) return;
  const silence = new SpeechSynthesisUtterance(" ");
  silence.volume = 0;
  window.speechSynthesis.speak(silence);
}

/** The hint is for the first page of a visit. After that it would only cover the page. */
function isFirstPage() {
  try {
    if (sessionStorage.getItem("orb-hint")) return false;
    sessionStorage.setItem("orb-hint", "seen");
  } catch {
    // Storage is blocked, so the hint shows on every page.
  }
  return true;
}

const never = () => () => {};

const LOOK = { ready: "idle", loading: "thinking", failed: "error" } as const;

/** The round button in the corner that opens my assistant. */
export function Orb() {
  const button = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);
  const [hint, setHint] = useState(false);
  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");
  const [panel, setPanel] = useState<Panel | null>(null);
  const open = useSyncExternalStore(
    panel ? panel.session.subscribe : never,
    () => panel !== null && panel.session.get().phase !== "closed",
    () => false,
  );

  useEffect(() => {
    let hide: ReturnType<typeof setTimeout>;
    // On a phone the hint would lie over the buttons in the hero, so it waits for a scroll.
    const showHint = () => {
      if (window.matchMedia(PHONE).matches && window.scrollY < window.innerHeight / 2) return;
      window.removeEventListener("scroll", showHint);
      setHint(true);
      hide = setTimeout(() => setHint(false), HINT_MS);
    };
    const appear = setTimeout(() => {
      setShown(true);
      if (!isFirstPage()) return;
      window.addEventListener("scroll", showHint, { passive: true });
      showHint();
    }, APPEAR_MS);
    return () => {
      clearTimeout(appear);
      clearTimeout(hide);
      window.removeEventListener("scroll", showHint);
    };
  }, []);

  // Speech goes on after the page is left unless it is told to stop.
  useEffect(() => {
    if (!panel) return;
    window.addEventListener("pagehide", panel.session.close);
    return () => {
      window.removeEventListener("pagehide", panel.session.close);
      panel.session.close();
    };
  }, [panel]);

  const wasOpen = useRef(false);
  useEffect(() => {
    const focused = document.activeElement;
    const isOurs = !focused || focused === document.body || focused.closest("[data-orb-panel]") !== null;
    if (wasOpen.current && !open && isOurs) button.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  const prepare = () => void loadPanel().then(setPanel, () => {});

  async function press() {
    setHint(false);
    // Already loaded: open inside the press itself, so the voice may start.
    if (panel) return panel.session.open();
    unlockVoice();
    setState("loading");
    try {
      const loaded = await loadPanel();
      setPanel(loaded);
      loaded.session.open();
      setState("ready");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label="Ask about my work. Opens an assistant that speaks."
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-busy={state === "loading"}
        inert={open}
        onClick={press}
        onPointerEnter={prepare}
        onPointerDown={prepare}
        onFocus={() => {
          setShown(true);
          prepare();
        }}
        className={cn(
          "group fixed right-5 bottom-5 z-50 size-14 rounded-full font-[family-name:var(--font-geist)] transition-[opacity,translate,scale] duration-500 ease-out motion-reduce:translate-y-0 motion-reduce:transition-opacity print:hidden",
          "focus-visible:outline-primary focus-visible:translate-y-0 focus-visible:opacity-100 outline-offset-4 active:scale-95 active:duration-150 dark:focus-visible:outline-indigo-300 [@media(hover:hover)]:hover:scale-105 [@media(hover:hover)]:hover:duration-200",
          shown ? "translate-y-0" : "pointer-events-none translate-y-5",
          !shown && "opacity-0",
          open && "scale-90 opacity-0 duration-150",
        )}
      >
        {/* The shape fills two thirds of its picture, so the picture is wider than the button. */}
        <AgentState status={LOOK[state]} className="absolute top-1/2 left-1/2 w-20 max-w-none -translate-1/2" />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 rounded-full bg-zinc-100/90 px-4 py-2 text-sm font-medium whitespace-nowrap text-zinc-800 shadow-sm backdrop-blur-md transition-[opacity,translate] duration-200 ease-out dark:bg-zinc-800/90 dark:text-zinc-100",
            "group-focus-visible:translate-x-0 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:opacity-100",
            hint || state === "failed" ? "translate-x-0 opacity-100" : "translate-x-2 opacity-0 motion-reduce:translate-x-0",
          )}
        >
          {state === "failed" ? "That did not load. Press again." : "Ask about my work"}
        </span>
      </button>
      <span role="status" className="sr-only">
        {state === "failed" && "The assistant did not load. Press the button again."}
      </span>
      {panel && <panel.OrbPanel open={open} />}
    </>
  );
}
