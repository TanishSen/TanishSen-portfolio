# /// script
# requires-python = ">=3.10"
# dependencies = ["langgraph>=1.1"]
# ///
"""Deep research agent

Drawn in the studio on tanishsen.com. Every step returns a placeholder, so this
file runs as it is. Replace the parts marked TODO with your own code.

Run it with: uv run deep_research_agent.py
"""

import operator
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict, total=False):
    request: str
    # What each step did. Steps that run at the same time can all add to it.
    notes: Annotated[list[str], operator.add]


def question(state: State) -> dict:
    """Someone asks a question that needs more than one source."""
    # TODO: clean up the request here, before the other steps read it.
    return {"notes": ["Question: " + state["request"]]}


def planner(state: State) -> dict:
    """Splits the question into parts that can be researched side by side."""
    # TODO: ask a model or write a rule. This placeholder always picks the same way.
    return {"notes": ["Planner: done"]}


def researcher(state: State) -> dict:
    """Reads sources for the first part and keeps each source with its note."""
    # TODO: call your model here.
    return {"notes": ["Researcher: done"]}


def researcher_2(state: State) -> dict:
    """Reads sources for the second part at the same time."""
    # TODO: call your model here.
    return {"notes": ["Researcher: done"]}


def researcher_3(state: State) -> dict:
    """Reads sources for the third part at the same time."""
    # TODO: call your model here.
    return {"notes": ["Researcher: done"]}


def writer(state: State) -> dict:
    """Writes the report from the collected notes, with a citation for each claim."""
    # TODO: call your model here.
    return {"notes": ["Writer: done"]}


def citation_check(state: State) -> dict:
    """Compares each cited claim with the source it points to."""
    # TODO: test the work here.
    return {"notes": ["Citation check: done"]}


def cited_report(state: State) -> dict:
    """The reader gets a report whose claims link to their sources."""
    # TODO: build the answer you send back.
    return {"notes": ["Cited report: done"]}


builder = StateGraph(State)
# defer=True makes a result wait until every other branch is done.
builder.add_node("question", question)
builder.add_node("planner", planner)
builder.add_node("researcher", researcher)
builder.add_node("researcher_2", researcher_2)
builder.add_node("researcher_3", researcher_3)
builder.add_node("writer", writer)
builder.add_node("citation_check", citation_check)
builder.add_node("cited_report", cited_report, defer=True)

builder.add_edge(START, "question")
builder.add_edge("question", "planner")
builder.add_edge("planner", "researcher_2")
builder.add_edge("planner", "researcher")
builder.add_edge("planner", "researcher_3")
builder.add_edge("researcher", "writer")
builder.add_edge("researcher_2", "writer")
builder.add_edge("researcher_3", "writer")
builder.add_edge("writer", "citation_check")
builder.add_edge("citation_check", "cited_report")
builder.add_edge("cited_report", END)

graph = builder.compile()


if __name__ == "__main__":
    config = {"recursion_limit": 25}
    result = graph.invoke({"request": "How far along are solid-state batteries?"}, config, version="v2")
    for note in result.value["notes"]:
        print(note)
