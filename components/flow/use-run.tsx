"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { edgeKey } from "@/lib/flow/layout";
import type { Flow } from "@/lib/flow/types";
import type { RunControls } from "./run-engine";

export interface RunState {
  /** Index in `flow.path`, or -1 before the first run. */
  step: number;
  playing: boolean;
}

type Engine = typeof import("./run-engine").RunEngine;

const IDLE: RunState = { step: -1, playing: false };

let loading: Promise<Engine> | undefined;

function loadEngine() {
  loading ??= import("./run-engine").then(
    (m) => m.RunEngine,
    (error: unknown) => {
      loading = undefined;
      throw error;
    },
  );
  return loading;
}

/**
 * Plays one request through a flow. GSAP is only needed for that, so it loads when `load` or `play`
 * asks for it. Render `engine` anywhere in the component. It draws nothing itself.
 */
export function useRun(flow: Flow, root: RefObject<HTMLElement | null>, { drawIn = false } = {}) {
  const [state, setState] = useState(IDLE);
  const [Engine, setEngine] = useState<Engine | null>(null);
  const controls = useRef<RunControls>(null);
  /** Play was pressed before the engine was there: the step to start from. */
  const wanted = useRef<number | null>(null);

  const load = useCallback(() => {
    loadEngine().then(
      (engine) => setEngine(() => engine),
      () => {
        // The connection dropped. The graph stays as it is, and the next press tries again.
        wanted.current = null;
        setState(IDLE);
      },
    );
  }, []);

  useEffect(() => {
    const from = wanted.current;
    if (!Engine || from === null) return;
    wanted.current = null;
    controls.current?.play(from);
  }, [Engine]);

  /** Starts again, or goes on from a step. */
  const play = (from = 0) => {
    if (controls.current) return controls.current.play(from);
    wanted.current = from;
    setState((s) => ({ ...s, playing: true }));
    load();
  };

  /** Holds the run at a step, with everything it has passed so far. */
  const seek = (step: number) => {
    wanted.current = null;
    controls.current?.stop();
    setState({ step, playing: false });
  };

  /** Takes the marks of a run off the graph. */
  const stop = () => seek(IDLE.step);

  const finishDrawing = () => controls.current?.finishDrawing();

  const engine = Engine && <Engine ref={controls} flow={flow} root={root} drawIn={drawIn} onState={setState} />;
  return { ...state, play, seek, stop, load, finishDrawing, engine };
}

/** The nodes and edges a run has passed after `step` stops. */
export function passedSoFar(path: string[], step: number): ReadonlySet<string> | null {
  if (step < 0) return null;
  const seen = new Set<string>();
  path.slice(0, step + 1).forEach((id, i) => {
    seen.add(id);
    if (i > 0) {
      seen.add(edgeKey({ from: path[i - 1], to: id }));
      seen.add(edgeKey({ from: id, to: path[i - 1] }));
    }
  });
  return seen;
}
