// Adapted from Agent Graph by algorizetech: https://21st.dev/@algorizetech/components/avara-agent-graph
// From there: the status badges, the light that runs along a line to the next step, the tools in the
// card, and the rail with bends on narrow screens. The canvas and the cards follow Flowchart by
// shehryarali8709: https://21st.dev/@shehryarali8709/components/flowchart
// Colors, type and icons are this site's own.
import type { Ref } from "react";
import { STEP_ICON } from "@/lib/flow/icons";
import { CANVAS_WIDTH, placeList, placeWide, type Card, type ListItem, type Placed, type PlacedEdge } from "@/lib/flow/layout";
import { KIND_LABEL, type Flow, type FlowNode } from "@/lib/flow/types";
import { cn } from "@/lib/utils";
import { ARROW_HEAD, LINE_COLOR } from "./kind";
import { BackTo, StepFace, StepHead, StepStatus, stepCard, type StepState } from "./step";

interface AgentGraphProps {
  flow: Flow;
  /** The node that is selected or that the run has reached. */
  active?: string | null;
  /** The run is on its way, so the active node is at work. */
  working?: boolean;
  /** Nodes and edges a run has passed. Without it, everything is drawn in full. */
  passed?: ReadonlySet<string> | null;
  onSelect?: (node: FlowNode) => void;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

type Look = Pick<AgentGraphProps, "active" | "working" | "passed" | "onSelect">;

/**
 * Draws a flow from top to bottom on a dotted canvas. Narrow containers get a list with a rail
 * beside it. Both are in the page and CSS picks one, so it works without JavaScript and does not
 * jump. Animations find their parts by data attribute.
 */
export function AgentGraph({ flow, active, working, passed, onSelect, className, ref }: AgentGraphProps) {
  const wide = placeWide(flow);
  const list = placeList(flow);
  const look = { active, working, passed, onSelect };
  const label = `Steps in ${flow.title}`;

  return (
    <div ref={ref} className={cn("flow-map", className)}>
      <div className="flow-wide flow-canvas rounded-3xl border border-zinc-200 dark:border-zinc-800">
        <Drawing placed={wide} look={look} label={label} className="mx-auto" />
      </div>

      <div className="flow-tall">
        <ol aria-label={label} className="mx-auto max-w-2xl">
          {list.map((item, i) => (
            <li key={item.node.id} className={cn("relative", i > 0 && "pt-5", item.branch && "pl-12")}>
              <Rail item={item} isFirst={i === 0} passed={passed} />
              <div data-node={item.node.id} className="relative z-2">
                <ListStep item={item} look={look} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

interface DrawingProps {
  placed: Placed;
  look?: Look;
  label?: string;
  className?: string;
}

/** The cards and lines of a flow at their full size. */
export function Drawing({ placed, look = {}, label, className }: DrawingProps) {
  return (
    <div className={cn("relative", className)} style={{ width: CANVAS_WIDTH, height: placed.height }}>
      <Lines edges={placed.edges} height={placed.height} passed={look.passed} />
      <ul aria-label={label}>
        {placed.cards.map((card) => (
          <li
            key={card.node.id}
            data-node={card.node.id}
            className="absolute"
            style={{ left: card.at.x - card.width / 2, top: card.at.y, width: card.width }}
          >
            <WideStep card={card} look={look} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What a card shows while a run is on its way. The same tool can be in several cards, and a run uses the one of the step it has passed. */
function stateOf({ node, tools }: Pick<Card, "node" | "tools">, { active, working, passed }: Look) {
  const asked = tools.find((t) => t.id === active && (!passed || passed.has(node.id)));
  const isActive = active === node.id;
  const isLit = isActive || asked !== undefined;
  const state: StepState = working && isLit ? "working" : !passed ? "idle" : passed.has(node.id) ? "done" : "waiting";
  return { state, isActive, isLit, askedId: asked?.id };
}

function WideStep({ card, look }: { card: Card; look: Look }) {
  const { node, tools, back } = card;
  const { onSelect } = look;
  const { state, isActive, isLit, askedId } = stateOf(card, look);
  const Face = onSelect ? "button" : "div";
  return (
    <>
      <StepHead kind={node.kind} state={state} />
      <div className={stepCard(isLit)}>
        <Face
          {...(onSelect && { type: "button" as const, "aria-pressed": isActive, onClick: () => onSelect(node) })}
          className={cn(
            "flex h-14.5 w-full flex-col justify-center rounded-2xl px-2.5 text-left",
            onSelect && "cursor-pointer transition-[background-color,scale] duration-150 active:scale-[0.98] [@media(hover:hover)]:hover:bg-zinc-50 dark:[@media(hover:hover)]:hover:bg-zinc-800/50",
          )}
        >
          <StepFace kind={node.kind} icon={node.icon} name={node.label} text={node.does} state={state} />
        </Face>
        {tools.length + back.length > 0 && (
          <div className="flex h-9 gap-1.5 px-2.5">
            <Extras tools={tools} back={back} askedId={askedId} onSelect={onSelect} />
          </div>
        )}
      </div>
    </>
  );
}

/** A list has room for the whole sentence, so there is nothing to select. */
function ListStep({ item, look }: { item: ListItem; look: Look }) {
  const { node, tools, back } = item;
  const { state, isLit, askedId } = stateOf(item, look);
  return (
    <div className={cn(stepCard(isLit), "p-2.5")}>
      <StepFace kind={node.kind} icon={node.icon} name={node.label} text={KIND_LABEL[node.kind]} state={state}>
        <StepStatus state={state} />
      </StepFace>
      <p className={cn("mt-2.5 px-0.5 text-sm leading-snug transition-colors duration-300", state === "waiting" ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-700 dark:text-zinc-300")}>
        {node.detail}
      </p>
      {tools.length + back.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <Extras tools={tools} back={back} askedId={askedId} />
        </div>
      )}
    </div>
  );
}

interface ExtrasProps {
  tools: FlowNode[];
  back: FlowNode[];
  askedId?: string;
  onSelect?: (node: FlowNode) => void;
}

/** The second row of a card: the tools it asks and the step it can send the work back to. */
function Extras({ tools, back, askedId, onSelect }: ExtrasProps) {
  const Chip = onSelect ? "button" : "span";
  return (
    <>
      {tools.map((tool) => {
        const Icon = STEP_ICON[tool.icon];
        const isAsked = tool.id === askedId;
        return (
          <Chip
            key={tool.id}
            {...(onSelect && { type: "button" as const, "aria-pressed": isAsked, onClick: () => onSelect(tool) })}
            className={cn(
              "flex h-6.5 min-w-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2 text-xs font-medium text-zinc-700 transition-[border-color,color] duration-200 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300",
              onSelect && "cursor-pointer [@media(hover:hover)]:hover:border-zinc-400 dark:[@media(hover:hover)]:hover:border-zinc-600",
              isAsked && "border-primary text-primary dark:border-indigo-400 dark:text-indigo-300",
            )}
          >
            <Icon aria-hidden="true" className="size-3.5 flex-none" strokeWidth={1.75} />
            <span className="truncate">{tool.label}</span>
          </Chip>
        );
      })}
      {back.map((to) => (
        <BackTo key={to.id} name={to.label} />
      ))}
    </>
  );
}

function Lines({ edges, height, passed }: { edges: PlacedEdge[]; height: number; passed: Look["passed"] }) {
  return (
    <>
      <svg viewBox={`0 0 ${CANVAS_WIDTH} ${height}`} className="absolute inset-0 size-full" fill="none" strokeWidth={1.5} aria-hidden="true">
        {edges.map(({ key, d, head }) => (
          <g key={key} data-edge={key} className={LINE_COLOR.quiet.stroke}>
            <path d={d} />
            {head && <path d={ARROW_HEAD} transform={`translate(${head.x} ${head.y}) rotate(${head.angle})`} />}
          </g>
        ))}
        {/* On top of the gray lines, because branches share the first piece. A run draws these from one step to the next. */}
        {edges.map(({ key, d }) => (
          <path key={key} data-beam={key} d={d} strokeLinecap="round" className={cn(LINE_COLOR.lit.stroke, !passed?.has(key) && "invisible")} />
        ))}
      </svg>
      {edges.map(
        ({ key, label, middle }) =>
          label && (
            <span
              key={key}
              aria-hidden="true"
              data-label={key}
              className="absolute flex h-6 -translate-1/2 items-center rounded-full border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
              style={{ left: middle.x, top: middle.y }}
            >
              {label}
            </span>
          ),
      )}
    </>
  );
}

/** The piece of the rail beside one step of the list, with the bend to a branch. */
function Rail({ item, isFirst, passed }: { item: ListItem; isFirst: boolean; passed: Look["passed"] }) {
  const piece = (keys: string[], className: string) => {
    if (keys.length === 0) return null;
    const isLit = keys.some((key) => passed?.has(key));
    return (
      <span
        data-rail
        aria-hidden="true"
        className={cn("absolute left-7.5 border-0 transition-colors duration-300", LINE_COLOR[isLit ? "lit" : "quiet"].border, isLit && "z-1", className)}
      />
    );
  };
  if (!item.branch) return isFirst ? null : piece(item.above, "top-0 h-5 border-l-[1.5px]");
  return (
    <>
      {piece(item.above, "top-0 h-12.5 border-l-[1.5px]")}
      {piece(item.below, "top-12.5 bottom-0 border-l-[1.5px]")}
      {piece(item.into, "top-8 h-4.5 w-4.5 rounded-bl-xl border-b-[1.5px] border-l-[1.5px]")}
    </>
  );
}
