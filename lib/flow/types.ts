import type { StepIcon } from "./icons";

/** What a step does. It decides the shape of its card, and the code the studio writes for it. */
export type NodeKind = "start" | "agent" | "router" | "tool" | "data" | "check" | "human" | "end";

/** Colour of a line in a graph someone made in the studio. The site's own graphs have gray ones. */
export type EdgeTint = "primary" | "blue" | "rose" | "emerald" | "amber" | "zinc";

export interface FlowNode {
  id: string;
  label: string;
  kind: NodeKind;
  /** What this step is about. */
  icon: StepIcon;
  /** The same in a few words, for the card. */
  does: string;
  /** One plain sentence on what happens here. */
  detail: string;
  /** What it hands on in the example run, in a few words. For a result: what the person gets, in a sentence. */
  out?: string;
  /** How far down the step is, and how far beside the middle. Steps in one row are 1 apart. A tool only has a place of its own in the studio. */
  row: number;
  col: number;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Flow {
  id: string;
  title: string;
  /** What someone could ask, used when a run is played. */
  example: string;
  /** In the order they are read. An edge to an earlier step goes back. */
  nodes: FlowNode[];
  edges: FlowEdge[];
  /** The nodes one typical request passes, in order. */
  path: string[];
}

export const KIND_LABEL: Record<NodeKind, string> = {
  start: "Request",
  agent: "Agent",
  router: "Router",
  tool: "Tool",
  data: "Data",
  check: "Check",
  human: "Person",
  end: "Result",
};
