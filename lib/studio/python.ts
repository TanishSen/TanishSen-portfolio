import type { NodeKind } from "@/lib/flow/types";
import { KIND_HELP, conditionOf, entries, findStep, helperLines, isHelper, nameOf, picksOne, ways } from "./graph";
import { docstring, isBlank, nameGiver, pythonName, pythonString } from "./names";
import { roundLimit, runThrough, usualWay } from "./simulate";
import type { Graph, Step } from "./types";

const TODO: Record<NodeKind, string> = {
  start: "clean up the request here, before the other steps read it.",
  agent: "call your model here.",
  router: "ask a model or write a rule. This placeholder always picks the same way.",
  tool: "call your API or function here.",
  data: "read from your store here, or write to it.",
  check: "test the work here.",
  human: "show this question in your app.",
  end: "build the answer you send back.",
};

/** The graph with everything the generator needs to know about each step worked out once. */
interface Plan {
  graph: Graph;
  name: (step: Step) => string;
  router: (step: Step) => string;
  /** Steps that become nodes. The others are functions an agent calls. */
  nodes: Step[];
  helpers: Step[];
  choosers: Step[];
  people: Step[];
  /** More than one branch can run at the same time. */
  parallel: boolean;
  /** A run in which nobody picks anything reaches a result. */
  ends: boolean;
}

function plan(graph: Graph): Plan {
  const give = nameGiver();
  const steps = new Map(graph.steps.map((s) => [s.id, give(pythonName(s.label, `${s.kind}_step`))]));
  const choosers = graph.steps.filter((s) => picksOne(graph, s));
  const routers = new Map(choosers.map((s) => [s.id, give(`after_${steps.get(s.id)}`)]));
  const nodes = graph.steps.filter((s) => !isHelper(graph, s));
  return {
    graph,
    name: (step) => steps.get(step.id) ?? "",
    router: (step) => routers.get(step.id) ?? "",
    nodes,
    helpers: graph.steps.filter((s) => isHelper(graph, s)),
    choosers,
    people: nodes.filter((s) => s.kind === "human"),
    parallel: entries(graph).length > 1 || nodes.some((s) => !picksOne(graph, s) && ways(graph, s).length > 1),
    ends: graph.steps.length === 0 || runThrough(graph).outcome !== "limit",
  };
}

/** The file name for the export. It is also what the comment at the top tells people to run. */
export const pythonFile = (graph: Graph) => `${pythonName(graph.title, "my_agent")}.py`;

/** Writes the graph as one Python file that runs as it is, with a placeholder in every step. */
export function toPython(graph: Graph): string {
  const p = plan(graph);
  const parts = [
    `${header(graph)}\n\n${imports(p)}`,
    state(p),
    ...p.helpers.map((s) => helperFunction(p, s)),
    ...p.nodes.map((s) => (s.kind === "human" ? personFunction(p, s) : stepFunction(p, s))),
    ...p.choosers.map((s) => routeFunction(p, s)),
  ];
  return `${parts.join("\n\n\n")}\n\n\n${build(p)}\n\n\n${main(p)}\n`;
}

const header = (graph: Graph) => `# /// script
# requires-python = ">=3.10"
# dependencies = ["langgraph>=1.1"]
# ///
${docstring(isBlank(graph.title) ? "My agent" : graph.title).slice(0, -3)}

Drawn in the studio on tanishsen.com. Every step returns a placeholder, so this
file runs as it is. Replace the parts marked TODO with your own code.

Run it with: uv run ${pythonFile(graph)}
"""`;

function imports({ people, ends }: Plan) {
  return [
    "import operator",
    "from typing import Annotated, TypedDict",
    "",
    people.length > 0 && "from langgraph.checkpoint.memory import InMemorySaver",
    !ends && "from langgraph.errors import GraphRecursionError",
    "from langgraph.graph import END, START, StateGraph",
    people.length > 0 && "from langgraph.types import Command, interrupt",
  ]
    .filter((line) => line !== false)
    .join("\n");
}

const state = ({ choosers }: Plan) =>
  [
    "class State(TypedDict, total=False):",
    "    request: str",
    "    # What each step did. Steps that run at the same time can all add to it.",
    "    notes: Annotated[list[str], operator.add]",
    ...(choosers.length > 0
      ? [
          "    # The way each router, check or person picked, by step.",
          "    decisions: Annotated[dict[str, str], operator.or_]",
        ]
      : []),
  ].join("\n");

const describe = (step: Step) => docstring(isBlank(step.detail) ? KIND_HELP[step.kind] : step.detail, "    ");

function helperFunction({ name }: Plan, step: Step) {
  return `def ${name(step)}(query: str) -> str:
    ${describe(step)}
    # TODO: ${TODO[step.kind]}
    return ${pythonString(`${nameOf(step)}: sample answer`)}`;
}

function stepFunction(p: Plan, step: Step) {
  const { graph, name, choosers } = p;
  const label = nameOf(step);
  const lines = [`def ${name(step)}(state: State) -> dict:`, `    ${describe(step)}`, `    # TODO: ${TODO[step.kind]}`];

  const calls = helperLines(graph, step).flatMap((l) => findStep(graph, l.to) ?? []);
  if (calls.length > 0) {
    lines.push(`    found = [${calls.map((s) => `${name(s)}(state["request"])`).join(", ")}]`);
    lines.push(`    return {"notes": [${pythonString(`${label} asked `)} + "; ".join(found)]}`);
  } else if (choosers.includes(step)) {
    lines.push(`    way = ${pythonString(options(p, step)[0].condition)}`);
    lines.push(`    return {"notes": [${pythonString(`${label}: `)} + way], "decisions": {"${name(step)}": way}}`);
  } else if (step.kind === "start") {
    lines.push(`    return {"notes": [${pythonString(`${label}: `)} + state["request"]]}`);
  } else {
    lines.push(`    return {"notes": [${pythonString(`${label}: done`)}]}`);
  }
  return lines.join("\n");
}

function personFunction(p: Plan, step: Step) {
  const picks = p.choosers.includes(step);
  const choices = picks ? options(p, step).map((o) => pythonString(o.condition)) : ['"Approve"'];
  return `def ${p.name(step)}(state: State) -> dict:
    ${describe(step)}
    # The run stops here until a person answers. LangGraph then runs this function again.
    # TODO: ${TODO.human}
    answer = interrupt({"question": ${pythonString(nameOf(step))}, "options": [${choices.join(", ")}]})
    return {"notes": [${pythonString(`${nameOf(step)}: `)} + str(answer)]${picks ? `, "decisions": {"${p.name(step)}": answer}` : ""}}`;
}

const routeFunction = ({ name, router }: Plan, step: Step) => `def ${router(step)}(state: State) -> str:
    return state["decisions"]["${name(step)}"]`;

/** The ways out of a step with a different condition for each, the usual way first. */
function options({ graph }: Plan, step: Step) {
  const usual = usualWay(graph, step);
  const give = nameGiver(" ");
  return [...ways(graph, step)]
    .sort((a, b) => Number(b === usual) - Number(a === usual))
    .flatMap((line) => {
      const to = findStep(graph, line.to);
      const condition = conditionOf(graph, line);
      return to ? [{ condition: give(isBlank(condition) ? "next" : condition), to }] : [];
    });
}

function build(p: Plan) {
  const { graph, name, router, nodes, choosers, people, parallel } = p;
  const lines = ["builder = StateGraph(State)"];
  if (parallel && nodes.some((s) => s.kind === "end")) {
    lines.push("# defer=True makes a result wait until every other branch is done.");
  }
  for (const s of nodes) {
    lines.push(`builder.add_node("${name(s)}", ${name(s)}${parallel && s.kind === "end" ? ", defer=True" : ""})`);
  }
  lines.push("");
  if (nodes.length === 0) lines.push("# Nothing is drawn yet, so a run ends where it begins.", "builder.add_edge(START, END)");
  for (const s of entries(graph)) lines.push(`builder.add_edge(START, "${name(s)}")`);
  for (const s of nodes) {
    const next = ways(graph, s).flatMap((l) => findStep(graph, l.to) ?? []);
    if (choosers.includes(s)) {
      const map = options(p, s).map((o) => `        ${pythonString(o.condition)}: "${name(o.to)}",`);
      lines.push("builder.add_conditional_edges(", `    "${name(s)}",`, `    ${router(s)},`, "    {", ...map, "    },", ")");
    } else if (next.length > 0) {
      next.forEach((to) => lines.push(`builder.add_edge("${name(s)}", "${name(to)}")`));
    } else {
      lines.push(`builder.add_edge("${name(s)}", END)`);
    }
  }
  lines.push("");
  if (people.length > 0) {
    lines.push("# A graph that waits for people has to remember where it stopped.");
    lines.push("graph = builder.compile(checkpointer=InMemorySaver())");
  } else {
    lines.push("graph = builder.compile()");
  }
  return lines.join("\n");
}

function main({ graph, people, ends }: Plan) {
  const request = pythonString(isBlank(graph.example) ? "Hello" : graph.example);
  const limit = roundLimit(graph);
  const run = [
    people.length > 0
      ? `config = {"configurable": {"thread_id": "demo"}, "recursion_limit": ${limit}}`
      : `config = {"recursion_limit": ${limit}}`,
    `result = graph.invoke({"request": ${request}}, config, version="v2")`,
    ...(people.length > 0
      ? [
          `for _ in range(${limit}):`,
          "    if not result.interrupts:",
          "        break",
          "    # This demo takes the first option for every person. Ask a real one here.",
          '    answers = {i.id: i.value["options"][0] for i in result.interrupts}',
          '    result = graph.invoke(Command(resume=answers), config, version="v2")',
          ...(ends ? [] : ["else:", `    print("Stopped after ${limit} answers. This graph has a loop that never ends.")`]),
        ]
      : []),
    'for note in result.value["notes"]:',
    "    print(note)",
  ];
  const body = ends
    ? run
    : [
        "try:",
        ...run.map((line) => `    ${line}`),
        "except GraphRecursionError:",
        `    print("Stopped after ${limit} rounds. This graph has a loop that never ends.")`,
      ];
  return ['if __name__ == "__main__":', ...body.map((line) => `    ${line}`)].join("\n");
}
