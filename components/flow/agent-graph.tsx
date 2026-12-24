// Started from Agent Graph by algorizetech: https://21st.dev/@algorizetech/components/avara-agent-graph
// From there: the status badges, the light that runs along a line to the next step, the tools in the
// card, and the rail with bends on narrow screens. The shapes, what is written on the lines, colors
// and type are this site's own.
import type { Ref } from "react";
import { CANVAS_WIDTH, placeList, placeWide, wordsOf, type Card, type ListItem, type Placed, type PlacedEdge } from "@/lib/flow/layout";
import { KIND_LABEL, type Flow, type FlowNode } from "@/lib/flow/types";
import { cn } from "@/lib/utils";
import { ARROW_HEAD, CARRIED, LINE_COLOR, PACKET } from "./kind";
import { BackTo, StepFace, StepShape, StepStatus, StepWords, ToolRow, type StepState } from "./step";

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
 * Draws a flow from top to bottom. Narrow containers get a list with a rail beside it. Both are in
 * the page and CSS picks one, so it works without JavaScript and does not jump. Animations find
 * their parts by data attribute.
 */
export function AgentGraph({ flow, active, working, passed, onSelect, className, ref }: AgentGraphProps) {
  const wide = placeWide(flow);
  const list = placeList(flow);
  const look = { active, working, passed, onSelect };
  const label = `Steps in ${flow.title}`;

  return (
    <div ref={ref} className={cn("flow-map", className)}>
      <div className="flow-wide flow-canvas rounded-4xl border border-zinc-200 dark:border-zinc-800">
        <Drawing flow={flow} placed={wide} look={look} label={label} className="mx-auto" />
      </div>

      <div className="flow-tall">
        <ol aria-label={label} className="mx-auto max-w-2xl">
          {list.map((item, i) => (
            <li key={item.node.id} className={cn("relative", i > 0 && "pt-6", item.branch && "pl-12")}>
              <Rail item={item} isFirst={i === 0} passed={passed} />
              <div data-node={item.node.id} className="relative z-2">
                <ListStep flow={flow} item={item} look={look} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

interface DrawingProps {
  flow: Flow;
  placed: Placed;
  look?: Look;
  label?: string;
  className?: string;
}

/** The cards and lines of a flow at their full size. */
export function Drawing({ flow, placed, look = {}, label, className }: DrawingProps) {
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
            <WideStep flow={flow} card={card} look={look} />
          </li>
        ))}
      </ul>
      <Words edges={placed.edges} passed={look.passed} />
    </div>
  );
}

/** What a card shows while a run is on its way. The same tool can be in several cards, and a run uses the one of the step it has passed. */
function stateOf({ node, tools }: Pick<Card, "node" | "tools">, { active, working, passed }: Look) {
  const asked = tools.find((t) => t.id === active && (!passed || passed.has(node.id)));
  const isActive = active === node.id;
  const isLit = isActive || asked !== undefined;
  const state: StepState = working && isLit ? "working" : !passed ? "idle" : passed.has(node.id) ? "done" : "waiting";
  const hasAnswered = (tool: FlowNode) => Boolean(passed?.has(node.id) && passed.has(tool.id) && tool.id !== asked?.id);
  return { state, isActive, isLit, askedId: asked?.id, hasAnswered };
}

function WideStep({ flow, card, look }: { flow: Flow; card: Card; look: Look }) {
  const { node, shape, tools, back } = card;
  const { onSelect } = look;
  const { state, isActive, isLit, askedId, hasAnswered } = stateOf(card, look);
  const Face = onSelect ? "button" : "div";
  const isLarge = shape === "request" || shape === "result";
  const rows = (tools.length + back.length) * 38;
  const face = { kind: node.kind, icon: node.icon, name: node.label, text: node.does, state };
  return (
    <>
      <StepShape shape={shape} state={state} isLit={isLit} className={cn(!isLarge && shape !== "gate" && "overflow-hidden")}>
        <Face
          {...(onSelect && { type: "button" as const, "aria-pressed": isActive, onClick: () => onSelect(node) })}
          // Borders are inside the height the layout counts on.
          style={{ height: card.height - rows - (shape === "switch" || shape === "card" || shape === "person" ? 2 : 0) }}
          className={cn(
            "relative flex w-full flex-col justify-center rounded-[inherit] px-3.5 text-left",
            isLarge && "px-6",
            shape === "switch" && "items-center",
            shape === "gate" && "px-7",
            shape === "person" && "px-2.5",
            shape === "pill" && "px-5",
            onSelect && "cursor-pointer transition-transform duration-150 focus-visible:-outline-offset-2 active:scale-[0.985]",
          )}
        >
          <span className="sr-only">{KIND_LABEL[node.kind]}: </span>
          {isLarge ? (
            <StepWords icon={node.icon} name={node.label} words={<Quoted flow={flow} node={node} />} className="line-clamp-4 text-balance" />
          ) : (
            <StepFace {...face} slim={shape === "pill" && card.height === 48} />
          )}
        </Face>
        {tools.map((tool) => (
          <ToolRow key={tool.id} tool={tool} isAsked={tool.id === askedId} hasAnswered={hasAnswered(tool)} onSelect={onSelect} />
        ))}
        {back.map((to) => (
          <BackTo key={to.id} name={to.label} />
        ))}
      </StepShape>
      <span className="pointer-events-none absolute -top-3 right-5 flex">
        <StepStatus state={state} />
      </span>
    </>
  );
}

const Quoted = ({ flow, node }: { flow: Flow; node: FlowNode }) => (node.kind === "start" ? `“${flow.example}”` : wordsOf(flow, node));

/** A list has room for the whole sentence, so there is nothing to select. */
function ListStep({ flow, item, look }: { flow: Flow; item: ListItem; look: Look }) {
  const { node, shape, tools, back } = item;
  const { state, isLit, askedId, hasAnswered } = stateOf(item, look);
  if (shape === "request" || shape === "result") {
    return (
      <StepShape shape={shape} state={state} isLit={isLit} className="px-5 py-4.5">
        <span className="absolute top-3.5 right-4">
          <StepStatus state={state} />
        </span>
        <StepWords icon={node.icon} name={node.label} words={<Quoted flow={flow} node={node} />} />
        <p className="mt-2 text-sm leading-snug opacity-75">{node.detail}</p>
      </StepShape>
    );
  }
  return (
    <StepShape shape={shape} state={state} isLit={isLit} tall className={cn("overflow-hidden", shape === "gate" && "overflow-visible")}>
      <div className={cn("relative p-2.5", shape === "gate" && "px-6 py-3.5")}>
        <span className="flex items-center justify-between gap-2">
          <StepFace kind={node.kind} icon={node.icon} name={node.label} text={KIND_LABEL[node.kind]} state={state} />
          <StepStatus state={state} />
        </span>
        <p
          className={cn(
            "mt-2.5 px-0.5 text-sm leading-snug transition-colors duration-300",
            state === "waiting" ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-700 dark:text-zinc-300",
          )}
        >
          {node.detail}
        </p>
        {node.out && (
          <p className="mt-2 px-0.5 text-[0.8125rem] leading-snug text-zinc-600 dark:text-zinc-400">
            Hands on:{" "}
            <span
              className={cn(
                "font-medium transition-colors duration-300",
                state === "done" ? "text-primary dark:text-indigo-300" : state === "waiting" ? "" : "text-zinc-800 dark:text-zinc-200",
              )}
            >
              {node.out}
            </span>
          </p>
        )}
      </div>
      {tools.map((tool) => (
        <ToolRow key={tool.id} tool={tool} isAsked={tool.id === askedId} hasAnswered={hasAnswered(tool)} />
      ))}
      {back.map((to) => (
        <BackTo key={to.id} name={to.label} />
      ))}
    </StepShape>
  );
}

function Lines({ edges, height, passed }: { edges: PlacedEdge[]; height: number; passed: Look["passed"] }) {
  return (
    <svg viewBox={`0 0 ${CANVAS_WIDTH} ${height}`} className="absolute inset-0 size-full" fill="none" strokeWidth={2} aria-hidden="true">
      {edges.map(({ key, d, head }) => (
        <g key={key} data-edge={key} className={LINE_COLOR.quiet.stroke}>
          <path d={d} />
          {head && <path d={ARROW_HEAD} transform={`translate(${head.x} ${head.y}) rotate(${head.angle})`} />}
        </g>
      ))}
      {/* On top of the gray lines, because branches share the last piece. A run draws these from one step to the next. */}
      {edges.map(({ key, d }) => (
        <path
          key={key}
          data-beam={key}
          d={d}
          strokeWidth={3}
          strokeLinecap="round"
          className={cn(LINE_COLOR.lit.stroke, !passed?.has(key) && "invisible")}
        />
      ))}
      {/* What a run carries from step to step. */}
      <circle data-packet r={7.5} strokeWidth={3} className={PACKET} />
    </svg>
  );
}

const PORT = "absolute flex -translate-1/2 items-center border text-[0.8125rem] leading-none font-medium transition-[background-color,border-color,color] duration-300";

/** The ways a step can pick, on its edge, and what the run has handed over, on the line. The cards say the same to screen readers. */
function Words({ edges, passed }: { edges: PlacedEdge[]; passed: Look["passed"] }) {
  return (
    <div aria-hidden="true">
      {edges.map(({ key, port, slip }) => {
        const isPassed = passed?.has(key);
        return (
          <div key={key}>
            {port && (
              <span
                data-label={key}
                className={cn(
                  PORT,
                  !port.label ? "size-3 rounded-full" : port.isTab ? "h-6.5 rounded-b-xl border-t-0 px-3 pb-0.5" : "h-7 rounded-full px-3",
                  isPassed
                    ? "border-amber-400 bg-amber-400 text-zinc-950"
                    : "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
                )}
                style={{ left: port.x, top: port.y }}
              >
                {port.label}
              </span>
            )}
            {slip && isPassed && (
              <span
                data-slip={key}
                className={cn(
                  "absolute flex h-7 -translate-1/2 items-center rounded-lg px-2.5 text-[0.8125rem] font-medium whitespace-nowrap transition-[opacity,scale] duration-300 ease-out motion-safe:starting:scale-90 starting:opacity-0",
                  CARRIED,
                )}
                style={{ left: slip.x, top: slip.y }}
              >
                {slip.text}
              </span>
            )}
          </div>
        );
      })}
    </div>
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
  if (!item.branch) return isFirst ? null : piece(item.above, "top-0 h-6 border-l-2");
  return (
    <>
      {piece(item.above, "top-0 h-13.5 border-l-2")}
      {piece(item.below, "top-13.5 bottom-0 border-l-2")}
      {piece(item.into, "top-9 h-4.5 w-4.5 rounded-bl-xl border-b-2 border-l-2")}
    </>
  );
}
