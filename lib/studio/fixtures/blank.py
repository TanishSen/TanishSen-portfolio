# /// script
# requires-python = ">=3.10"
# dependencies = ["langgraph>=1.1"]
# ///
"""My agent

Drawn in the studio on tanishsen.com. Every step returns a placeholder, so this
file runs as it is. Replace the parts marked TODO with your own code.

Run it with: uv run my_agent.py
"""

import operator
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict, total=False):
    request: str
    # What each step did. Steps that run at the same time can all add to it.
    notes: Annotated[list[str], operator.add]


def request_step(state: State) -> dict:
    """What someone asks. A run begins here."""
    # TODO: clean up the request here, before the other steps read it.
    return {"notes": ["Request: " + state["request"]]}


builder = StateGraph(State)
builder.add_node("request_step", request_step)

builder.add_edge(START, "request_step")
builder.add_edge("request_step", END)

graph = builder.compile()


if __name__ == "__main__":
    config = {"recursion_limit": 25}
    result = graph.invoke({"request": "What can you do for me?"}, config, version="v2")
    for note in result.value["notes"]:
        print(note)
