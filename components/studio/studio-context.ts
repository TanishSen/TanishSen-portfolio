import { createContext, use, type Dispatch, type RefObject } from "react";
import type { NodeKind } from "@/lib/flow/types";
import type { Action } from "@/lib/studio/history";
import type { Playback } from "@/lib/studio/playback";
import type { Graph, Picked, Point } from "@/lib/studio/types";
import type { Issue } from "@/lib/studio/validate";

export type Tab = "add" | "step" | "graph" | "run";

export interface Notice {
  text: string;
  tone?: "error";
  /** Adds a button that brings the graph from before back. */
  undo?: boolean;
}

export interface StudioValue {
  graph: Graph;
  picked: Picked | null;
  issues: Issue[];
  dispatch: Dispatch<Action>;
  /** Adds a step after the picked one, or at a place on the canvas. */
  add: (kind: NodeKind, at?: Point) => void;
  /** Picks something and opens its form. */
  inspect: (picked: Picked) => void;
  /** Picks a step, opens its form and moves the canvas to it. */
  show: (stepId: string) => void;
  /** Opens the form of a step with the cursor in its name. */
  rename: (stepId: string) => void;
  remove: (picked: Picked) => void;
  /** Replaces the graph. It can be undone. */
  open: (graph: Graph, notice: string) => void;
  undo: () => void;
  redo: () => void;
  share: () => void;
  tidy: () => void;
  say: (notice: Notice | null) => void;
  player: {
    playback: Playback | null;
    play: () => void;
    stop: () => void;
    pick: (stepId: string, lineId?: string) => void;
    auto: boolean;
    setAuto: (auto: boolean) => void;
    hold: (held: boolean) => void;
  };
  nameField: RefObject<HTMLInputElement | null>;
}

export const StudioContext = createContext<StudioValue | null>(null);

export function useStudio() {
  const value = use(StudioContext);
  if (!value) throw new Error("useStudio is only for parts of the studio");
  return value;
}
