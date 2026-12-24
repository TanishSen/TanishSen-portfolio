# /// script
# requires-python = ">=3.10"
# dependencies = ["langgraph>=1.1"]
# ///
"""Groundwork

Drawn in the studio on tanishsen.com. Every step returns a placeholder, so this
file runs as it is. Replace the parts marked TODO with your own code.

Run it with: uv run groundwork.py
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


def company_search(state: State) -> dict:
    """A search starts a background job that lists matching businesses and removes
    duplicates."""
    # TODO: clean up the request here, before the other steps read it.
    return {"notes": ["Company search: " + state["request"]]}


def website_reader(state: State) -> dict:
    """Plain code reads a few pages of each company's own site and notes the page
    behind each fact."""
    # TODO: call your API or function here.
    return {"notes": ["Website reader: done"]}


def fact_store(state: State) -> dict:
    """Keeps every fact with its source, how it was found and how sure it is."""
    # TODO: read from your store here, or write to it.
    return {"notes": ["Fact store: done"]}


def assistant(state: State) -> dict:
    """Answers questions from the stored records and numbers its sources."""
    # TODO: call your model here.
    return {"notes": ["Assistant: done"]}


def fit_score(state: State) -> dict:
    """Rules, not an AI model, turn the facts into a score, with a reason for each
    part."""
    # TODO: test the work here.
    return {"notes": ["Fit score: done"]}


def draft_writer(state: State) -> dict:
    """Claude writes from the stored facts and the team's own offer. A fixed template
    takes over if a draft fails its checks."""
    # TODO: call your model here.
    return {"notes": ["Draft writer: done"]}


def manager_approval(state: State) -> dict:
    """A manager approves the exact text. Any edit sends it back to draft."""
    # The run stops here until a person answers. LangGraph then runs this function again.
    # TODO: show this question in your app.
    answer = interrupt({"question": "Manager approval", "options": ["Approve"]})
    return {"notes": ["Manager approval: " + str(answer)]}


def send_checks(state: State) -> dict:
    """Looks at the daily limit and the do-not-contact list just before sending."""
    # TODO: test the work here.
    way = "Email sent"
    return {"notes": ["Send checks: " + way], "decisions": {"send_checks": way}}


def email_sent(state: State) -> dict:
    """The email goes out through the team's own mailbox."""
    # TODO: build the answer you send back.
    return {"notes": ["Email sent: done"]}


def after_send_checks(state: State) -> str:
    return state["decisions"]["send_checks"]


builder = StateGraph(State)
# defer=True makes a result wait until every other branch is done.
builder.add_node("company_search", company_search)
builder.add_node("website_reader", website_reader)
builder.add_node("fact_store", fact_store)
builder.add_node("assistant", assistant)
builder.add_node("fit_score", fit_score)
builder.add_node("draft_writer", draft_writer)
builder.add_node("manager_approval", manager_approval)
builder.add_node("send_checks", send_checks)
builder.add_node("email_sent", email_sent, defer=True)

builder.add_edge(START, "company_search")
builder.add_edge("company_search", "website_reader")
builder.add_edge("website_reader", "fact_store")
builder.add_edge("fact_store", "fit_score")
builder.add_edge("fact_store", "assistant")
builder.add_edge("assistant", END)
builder.add_edge("fit_score", "draft_writer")
builder.add_edge("draft_writer", "manager_approval")
builder.add_edge("manager_approval", "send_checks")
builder.add_conditional_edges(
    "send_checks",
    after_send_checks,
    {
        "Email sent": "email_sent",
        "blocked": "manager_approval",
    },
)
builder.add_edge("email_sent", END)

# A graph that waits for people has to remember where it stopped.
graph = builder.compile(checkpointer=InMemorySaver())


if __name__ == "__main__":
    config = {"configurable": {"thread_id": "demo"}, "recursion_limit": 25}
    result = graph.invoke({"request": "Marketing agencies in Kolkata that offer SEO"}, config, version="v2")
    for _ in range(25):
        if not result.interrupts:
            break
        # This demo takes the first option for every person. Ask a real one here.
        answers = {i.id: i.value["options"][0] for i in result.interrupts}
        result = graph.invoke(Command(resume=answers), config, version="v2")
    for note in result.value["notes"]:
        print(note)
