import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { KIND_LABEL } from "@/lib/flow/types";
import { findLine, findStep, nameOf, openEnd } from "@/lib/studio/graph";
import { startStudio, studioReducer } from "@/lib/studio/history";
import { isOwnWork } from "@/lib/studio/presets";
import { validate } from "@/lib/studio/validate";
import { copyLink } from "./copy-link";
import type { StudioValue, Tab } from "./studio-context";
import { useMedia } from "./use-media";
import { useNotice } from "./use-notice";
import type { OpeningProps } from "./use-opening";
import { usePlayback } from "./use-playback";
import { useSaving } from "./use-saving";
import { useView } from "./use-view";

/** Holds the graph and everything the parts of the editor can do with it. */
export function useEditor({ opening, setAddress }: OpeningProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const view = useView(canvas);
  const isWide = useMedia("(min-width: 1024px)");
  const hasPaletteRow = useMedia("(min-width: 768px)");

  const [state, dispatch] = useReducer(studioReducer, opening, (o) => startStudio(o.graph, o.before));
  const { now: graph, picked } = state;
  const latest = useRef(state);
  useLayoutEffect(() => {
    latest.current = state;
  }, [state]);

  const player = usePlayback(graph, stage);
  const issues = useMemo(() => validate(graph), [graph]);
  const [tab, setTab] = useState<Tab>("add");
  const [panelOpen, setPanelOpen] = useState(false);
  const [spoken, setSpoken] = useState("");
  const { notice, say } = useNotice(graph, opening);

  useSaving({ graph, opening, setAddress, say });

  /** Runs changes at once, so that what follows can measure the page and read the new graph. */
  const change = useCallback((update: () => void) => {
    flushSync(update);
    return latest.current;
  }, []);

  /** An element that was removed takes the focus with it. Without this, the next Tab starts at the top of the page. */
  const keepFocus = useCallback(() => {
    if (document.activeElement === document.body) canvas.current?.focus({ preventScroll: true });
  }, []);

  const shown = useRef(opening);
  useEffect(() => {
    if (shown.current === opening) return;
    shown.current = opening;
    dispatch({ type: "open", graph: opening.graph });
    view.open(opening.graph);
  }, [opening, view]);

  // On a small screen the canvas follows the run from step to step.
  const active = player.playback?.run.active;
  useEffect(() => {
    const steps = active?.flatMap((id) => findStep(latest.current.now, id) ?? []) ?? [];
    if (steps.length === 0 || steps.every(view.sees)) return;
    const mean = (of: "x" | "y") => steps.reduce((sum, s) => sum + s[of], 0) / steps.length;
    view.bring({ x: mean("x"), y: mean("y") });
  }, [active, view]);

  const { dismiss } = player;
  const actions = useMemo(() => {
    const inspect: StudioValue["inspect"] = (next) => {
      const { now } = change(() => {
        dismiss();
        dispatch({ type: "pick", picked: next });
        setTab("step");
        setPanelOpen(true);
      });
      const step = next.type === "step" ? findStep(now, next.id) : undefined;
      // The canvas gets smaller when the form opens next to it.
      if (step && isWide) view.bring(step);
    };
    const travel = (type: "undo" | "redo", word: string) => {
      const before = latest.current.now;
      const { now } = change(() => dispatch({ type }));
      setSpoken(word);
      // Steps that did not change are the same objects, so sharing none means another graph is back.
      const isOther = !now.steps.some((s) => before.steps.includes(s));
      if (isOther || !now.steps.some(view.sees)) view.open(now);
      keepFocus();
    };

    return {
      inspect,
      show: (id) => {
        inspect({ type: "step", id });
        const step = findStep(latest.current.now, id);
        if (step) view.bring(step);
        view.reveal();
      },
      rename: (id) => {
        inspect({ type: "step", id });
        nameField.current?.focus();
        nameField.current?.select();
      },
      add: (kind, at) => {
        const before = latest.current;
        const after = before.picked?.type === "step" ? before.picked.id : openEnd(before.now)?.id;
        const { now, picked: added } = change(() => {
          dispatch({ type: "add", kind, after: at ? undefined : after, at: at ?? view.middle() });
          if (hasPaletteRow) setTab("step");
          setPanelOpen(true);
        });
        const step = added?.type === "step" ? findStep(now, added.id) : undefined;
        if (step) view.bring(step);
        setSpoken(`Added a step: ${KIND_LABEL[kind]}.`);
      },
      remove: (gone) => {
        const { now } = latest.current;
        const step = gone.type === "step" ? findStep(now, gone.id) : undefined;
        if (!step && !findLine(now, gone.id)) return;
        change(() => dispatch({ type: "remove", picked: gone }));
        setSpoken(step ? `Deleted ${nameOf(step)}.` : "Deleted the line.");
        keepFocus();
      },
      open: (next, text) => {
        const undo = isOwnWork(latest.current.now);
        change(() => dispatch({ type: "open", graph: next }));
        view.open(next);
        view.reveal();
        say({ text, undo });
      },
      undo: () => travel("undo", "Undone."),
      redo: () => travel("redo", "Done again."),
      tidy: () => {
        const { now } = change(() => dispatch({ type: "tidy" }));
        view.open(now);
        setSpoken("The steps are in order.");
      },
      share: async () => say(await copyLink(latest.current.now)),
      say,
    } satisfies Partial<StudioValue>;
  }, [change, dismiss, hasPaletteRow, isWide, keepFocus, say, view]);

  const studio: StudioValue = {
    graph,
    picked,
    issues,
    dispatch,
    nameField,
    ...actions,
    player: {
      ...player,
      play: () => {
        dispatch({ type: "pick", picked: null });
        setTab("run");
        player.play();
      },
    },
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as Element;
    const isTyping = target.closest("input, textarea, [role=listbox]") !== null;
    if (event.key === "Escape" && !event.defaultPrevented && picked?.type === "step" && target.closest("#studio-panel")) {
      canvas.current?.querySelector<HTMLElement>(`.react-flow__node[data-id="${picked.id}"]`)?.focus();
    }
    if (isTyping || !(event.metaKey || event.ctrlKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    event.preventDefault();
    if (key === "y" || event.shiftKey) actions.redo();
    else actions.undo();
  };

  return {
    studio,
    stage,
    canvas,
    view,
    notice,
    spoken,
    // The list of kinds is only in the panel when there is no row above the canvas.
    tab: hasPaletteRow && tab === "add" ? ("step" as const) : tab,
    setTab,
    panelOpen,
    setPanelOpen,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    onKeyDown,
  };
}
