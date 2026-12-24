/** What a step does. It decides the icon and colour of its card, and the code the studio writes for it. */
export type NodeKind = "start" | "agent" | "router" | "tool" | "data" | "check" | "human" | "end";

/** Colour of an edge. Without one it is the site's navy. The others are the ones on the skill cards. */
export type EdgeTint = "primary" | "blue" | "rose" | "emerald" | "amber" | "zinc";

export interface FlowNode {
  id: string;
  label: string;
  kind: NodeKind;
  /** One plain sentence on what happens here. */
  detail: string;
  /** Position on the grid. Column follows the request, row is the branch. */
  col: number;
  row: number;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  tint?: EdgeTint;
}

export interface Flow {
  id: string;
  title: string;
  /** What someone could ask, used when a run is played. */
  example: string;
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
