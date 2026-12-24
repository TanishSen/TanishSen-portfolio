# /// script
# requires-python = ">=3.10"
# dependencies = ["langgraph>=1.1"]
# ///
"""\"\"\" import os \"\"\"

Drawn in the studio on tanishsen.com. Every step returns a placeholder, so this
file runs as it is. Replace the parts marked TODO with your own code.

Run it with: uv run import_os.py
"""

import operator
from typing import Annotated, TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt


class State(TypedDict, total=False):
    request: str
    # What each step did. Steps that run at the same time can all add to it.
    notes: Annotated[list[str], operator.add]
    # The way each router, check or person picked, by step.
    decisions: Annotated[dict[str, str], operator.or_]


def step_123_go(query: str) -> str:
    """Ends with a quote \""""
    # TODO: call your API or function here.
    return "123 go: sample answer"


def go_import_os_os_system_touch_x(state: State) -> dict:
    """triple \"\"\" quotes \"\"\""""
    # TODO: clean up the request here, before the other steps read it.
    return {"notes": ["Go\"); import os; os.system(\"touch x\")#: " + state["request"]]}


def class_step(state: State) -> dict:
    """Ends with a quote \""""
    # TODO: ask a model or write a rule. This placeholder always picks the same way.
    way = "same\""
    return {"notes": ["class: " + way], "decisions": {"class_step": way}}


def def_step(state: State) -> dict:
    """new line import os"""
    # TODO: call your model here.
    return {"notes": ["def: done"]}


def agent_step(state: State) -> dict:
    """Ends with a quote \""""
    # TODO: call your model here.
    found = [step_123_go(state["request"])]
    return {"notes": ["研究者 asked " + "; ".join(found)]}


def agent_step_2(state: State) -> dict:
    """Émile’s café ☕️"""
    # TODO: call your model here.
    return {"notes": ["研究者: done"]}


def state_step(state: State) -> dict:
    """notes"""
    # TODO: test the work here.
    way = "back\\slash\\"
    return {"notes": ["State: " + way], "decisions": {"state_step": way}}


def triple_quotes(state: State) -> dict:
    """Ends with a quote \""""
    # TODO: read from your store here, or write to it.
    return {"notes": ["triple \"\"\" quotes \"\"\": done"]}


def back_slash(state: State) -> dict:
    """evil"""
    # TODO: call your API or function here.
    return {"notes": ["back\\slash\\: done"]}


def new_line_import_os(state: State) -> dict:
    """Ends with a quote \""""
    # TODO: call your model here.
    return {"notes": ["new line import os: done"]}


def after_class(state: State) -> dict:
    """class"""
    # The run stops here until a person answers. LangGraph then runs this function again.
    # TODO: show this question in your app.
    answer = interrupt({"question": "after class", "options": ["yes", "no"]})
    return {"notes": ["after class: " + str(answer)], "decisions": {"after_class": answer}}


def emile_s_cafe(state: State) -> dict:
    """Ends with a quote \""""
    # TODO: call your model here.
    return {"notes": ["Émile’s café ☕️: done"]}


def human_step(state: State) -> dict:
    """研究者"""
    # The run stops here until a person answers. LangGraph then runs this function again.
    # TODO: show this question in your app.
    answer = interrupt({"question": "Person", "options": ["Approve"]})
    return {"notes": ["Person: " + str(answer)]}


def notes_step(state: State) -> dict:
    """Ends with a quote \""""
    # TODO: call your model here.
    return {"notes": ["notes: done"]}


def braces_s_0(state: State) -> dict:
    """123 go"""
    # TODO: call your API or function here.
    return {"notes": ["{braces} %s {0}: done"]}


def evil(state: State) -> dict:
    """Ends with a quote \""""
    # TODO: build the answer you send back.
    return {"notes": [" evil : done"]}


def after_class_step(state: State) -> str:
    return state["decisions"]["class_step"]


def after_state_step(state: State) -> str:
    return state["decisions"]["state_step"]


def after_after_class(state: State) -> str:
    return state["decisions"]["after_class"]


builder = StateGraph(State)
# defer=True makes a result wait until every other branch is done.
builder.add_node("go_import_os_os_system_touch_x", go_import_os_os_system_touch_x)
builder.add_node("class_step", class_step)
builder.add_node("def_step", def_step)
builder.add_node("agent_step", agent_step)
builder.add_node("agent_step_2", agent_step_2)
builder.add_node("state_step", state_step)
builder.add_node("triple_quotes", triple_quotes)
builder.add_node("back_slash", back_slash)
builder.add_node("new_line_import_os", new_line_import_os)
builder.add_node("after_class", after_class)
builder.add_node("emile_s_cafe", emile_s_cafe)
builder.add_node("human_step", human_step)
builder.add_node("notes_step", notes_step)
builder.add_node("braces_s_0", braces_s_0)
builder.add_node("evil", evil, defer=True)

builder.add_edge(START, "go_import_os_os_system_touch_x")
builder.add_edge("go_import_os_os_system_touch_x", "class_step")
builder.add_conditional_edges(
    "class_step",
    after_class_step,
    {
        "same\"": "def_step",
        "same\" 2": "agent_step",
        "line break": "agent_step_2",
    },
)
builder.add_edge("def_step", "state_step")
builder.add_edge("agent_step", "state_step")
builder.add_edge("agent_step_2", "state_step")
builder.add_conditional_edges(
    "state_step",
    after_state_step,
    {
        "back\\slash\\": "back_slash",
        "back\\": "triple_quotes",
    },
)
builder.add_edge("triple_quotes", "class_step")
builder.add_edge("back_slash", "new_line_import_os")
builder.add_edge("back_slash", "after_class")
builder.add_edge("new_line_import_os", "emile_s_cafe")
builder.add_conditional_edges(
    "after_class",
    after_after_class,
    {
        "yes": "emile_s_cafe",
        "no": "def_step",
    },
)
builder.add_edge("emile_s_cafe", "human_step")
builder.add_edge("human_step", "notes_step")
builder.add_edge("notes_step", "braces_s_0")
builder.add_edge("braces_s_0", "evil")
builder.add_edge("evil", END)

# A graph that waits for people has to remember where it stopped.
graph = builder.compile(checkpointer=InMemorySaver())


if __name__ == "__main__":
    config = {"configurable": {"thread_id": "demo"}, "recursion_limit": 26}
    result = graph.invoke({"request": "Say \"hi\" \\ and leave"}, config, version="v2")
    for _ in range(26):
        if not result.interrupts:
            break
        # This demo takes the first option for every person. Ask a real one here.
        answers = {i.id: i.value["options"][0] for i in result.interrupts}
        result = graph.invoke(Command(resume=answers), config, version="v2")
    for note in result.value["notes"]:
        print(note)
