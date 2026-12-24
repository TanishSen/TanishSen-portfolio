# /// script
# requires-python = ">=3.10"
# dependencies = ["langgraph>=1.1"]
# ///
"""BackPAC

Drawn in the studio on tanishsen.com. Every step returns a placeholder, so this
file runs as it is. Replace the parts marked TODO with your own code.

Run it with: uv run backpac.py
"""

import operator
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph


class State(TypedDict, total=False):
    request: str
    # What each step did. Steps that run at the same time can all add to it.
    notes: Annotated[list[str], operator.add]
    # The way each router, check or person picked, by step.
    decisions: Annotated[dict[str, str], operator.or_]


def trip_search(query: str) -> str:
    """The backend looks up fares and places, and returns them to the specialist that
    asked."""
    # TODO: read from your store here, or write to it.
    return "Trip search: sample answer"


def caller(state: State) -> dict:
    """The person speaks in the app, which is connected to a live room."""
    # TODO: clean up the request here, before the other steps read it.
    return {"notes": ["Caller: " + state["request"]]}


def speech_to_text(state: State) -> dict:
    """Turns the audio into text and waits until the person has finished."""
    # TODO: call your API or function here.
    return {"notes": ["Speech to text: done"]}


def orchestrator(state: State) -> dict:
    """Reads the conversation and hands the turn to one specialist, or asks a short
    question itself."""
    # TODO: ask a model or write a rule. This placeholder always picks the same way.
    way = "Flights agent"
    return {"notes": ["Orchestrator: " + way], "decisions": {"orchestrator": way}}


def trains_agent(state: State) -> dict:
    """Collects the route and the date, then searches trains."""
    # TODO: call your model here.
    found = [trip_search(state["request"])]
    return {"notes": ["Trains agent asked " + "; ".join(found)]}


def flights_agent(state: State) -> dict:
    """Searches fares and says prices as estimates."""
    # TODO: call your model here.
    found = [trip_search(state["request"])]
    return {"notes": ["Flights agent asked " + "; ".join(found)]}


def stays_agent(state: State) -> dict:
    """Collects the city and dates, then compares places to stay."""
    # TODO: call your model here.
    found = [trip_search(state["request"])]
    return {"notes": ["Stays agent asked " + "; ".join(found)]}


def card_dispatcher(state: State) -> dict:
    """Sends the results to the app as a card and passes the reply on to the voice."""
    # TODO: call your API or function here.
    return {"notes": ["Card dispatcher: done"]}


def voice(state: State) -> dict:
    """Speaks the reply into the call."""
    # TODO: call your API or function here.
    return {"notes": ["Voice: done"]}


def app_screen(state: State) -> dict:
    """The app plays the voice, writes the reply out, and attaches the card to the
    same message."""
    # TODO: build the answer you send back.
    return {"notes": ["App screen: done"]}


def after_orchestrator(state: State) -> str:
    return state["decisions"]["orchestrator"]


builder = StateGraph(State)
# defer=True makes a result wait until every other branch is done.
builder.add_node("caller", caller)
builder.add_node("speech_to_text", speech_to_text)
builder.add_node("orchestrator", orchestrator)
builder.add_node("trains_agent", trains_agent)
builder.add_node("flights_agent", flights_agent)
builder.add_node("stays_agent", stays_agent)
builder.add_node("card_dispatcher", card_dispatcher)
builder.add_node("voice", voice)
builder.add_node("app_screen", app_screen, defer=True)

builder.add_edge(START, "caller")
builder.add_edge("caller", "speech_to_text")
builder.add_edge("speech_to_text", "orchestrator")
builder.add_conditional_edges(
    "orchestrator",
    after_orchestrator,
    {
        "Flights agent": "flights_agent",
        "Trains agent": "trains_agent",
        "Stays agent": "stays_agent",
    },
)
builder.add_edge("trains_agent", "card_dispatcher")
builder.add_edge("flights_agent", "card_dispatcher")
builder.add_edge("stays_agent", "card_dispatcher")
builder.add_edge("card_dispatcher", "voice")
builder.add_edge("card_dispatcher", "app_screen")
builder.add_edge("voice", "app_screen")
builder.add_edge("app_screen", END)

graph = builder.compile()


if __name__ == "__main__":
    config = {"recursion_limit": 25}
    result = graph.invoke({"request": "Find me a flight from Delhi to Goa next Friday."}, config, version="v2")
    for note in result.value["notes"]:
        print(note)
