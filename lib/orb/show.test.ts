import { describe, expect, it } from "vitest";
import { stories } from "@/lib/stories";
import { agentProjects } from "@/lib/work/agent-projects";
import { allProjects } from "@/lib/work/projects";
import { answerAtOnce, answerLocally, SAY } from "./answer";
import { PARTS } from "./notes/note";
import { fits, IN_STUDIO, PROJECT_SLUGS, showPage, STORY_SLUGS } from "./show";

const opens = (question: string, page = "/", last?: string) =>
  answerAtOnce(question, last === undefined ? undefined : { question: last, answer: answerLocally(last).text }, [], page)?.show;

const flow = (slug: string) => ({ href: `/work/${slug}#flow`, play: slug });

it("knows every project and which ones the studio holds", () => {
  expect([...PROJECT_SLUGS].sort()).toEqual(allProjects.map((p) => p.slug).sort());
  expect([...STORY_SLUGS].sort()).toEqual(stories.map((s) => s.slug).sort());
  expect(IN_STUDIO).toEqual(agentProjects.map((p) => p.slug));
});

it.each(stories.map((story) => [story.slug, story] as const))("opens %s only at places that its page has", (_, story) => {
  // The ids in app/stories/[slug]/page.tsx.
  const places = ["facts", ...story.chapters.flatMap((c) => c.id ?? []), ...(story.posts.length ? ["posts"] : [])];
  const opened = PARTS.map((part) => showPage(story.slug as (typeof STORY_SLUGS)[number], part).href.split("#")[1]);
  expect([...new Set(opened.filter(Boolean))].sort()).toEqual(places.sort());
});

describe("asking to see something opens it at once", () => {
  it.each([
    ["show me BackPAC", { href: "/work/backpac" }],
    ["Hey, could you show me the back pack project?", { href: "/work/backpac" }],
    ["can you open ground work please", { href: "/work/groundwork" }],
    ["show me how BackPAC works", flow("backpac")],
    ["let me see the deep research agent in action", flow("deep-research")],
    ["play the flow of groundwork", flow("groundwork")],
    ["show me the hard part of BackPAC", { href: "/work/backpac#hard" }],
    ["open backpac in the studio", { href: "/studio?flow=backpac" }],
    ["open carsgoo in the studio", flow("carsgoo")],
    ["let me play orrery", { href: "/work/orrery" }],
    ["take me to the skills", { href: "/#skills" }],
    ["show me their experience", { href: "/#experience" }],
    ["open the studio", { href: "/studio" }],
    ["go to the contact section", { href: "/#contact" }],
    ["show me the projects", { href: "/#projects" }],
    ["show me this project", { href: "/work" }],
    ["show me the hackathon stories", { href: "/stories" }],
    ["show me everything about Tanish", { href: "/stories" }],
    ["open the cardio gram story", { href: "/stories/cardiogram" }],
    ["show me how Cardiogram works", { href: "/stories/cardiogram#how" }],
    ["show me the hard part of Cardiogram", { href: "/stories/cardiogram#hard" }],
    ["show me the hard part of InSight", { href: "/stories/insight" }],
    ["show me the safe nest story", { href: "/stories/technothon" }],
    ["open insight", { href: "/stories/insight" }],
    ["open safenest", { href: "/work/safenest" }],
    ["go back to the home page", { href: "/" }],
    ["go back", { href: "back" }],
  ])("%s", (question, show) => expect(opens(question)).toEqual(show));

  it("says something about what it opens, and not twice", () => {
    const first = answerAtOnce("show me BackPAC");
    expect(first).toMatchObject({ id: "backpac", known: true });
    expect(answerAtOnce("show me BackPAC", { question: "what is BackPAC?", answer: first!.text }, [first!.text])?.text).toBe(SAY.shown);
  });
});

describe("this one", () => {
  it("is the project on the page", () => {
    expect(opens("what is going on in this project?", "/work/groundwork")).toEqual(flow("groundwork"));
    expect(opens("show me how this works", "/work/groundwork")).toEqual(flow("groundwork"));
    expect(answerLocally("how does it work?", undefined, [], "/work/carsgoo").id).toMatch(/^carsgoo/);
    expect(answerLocally("what is this project built with?", undefined, [], "/work/dot").id).toMatch(/^dot/);
  });

  it("is what the talk was about, when the page has no project", () => {
    expect(opens("show me", "/", "what is BackPAC?")).toEqual({ href: "/work/backpac" });
    expect(opens("show me how it works", "/", "what is BackPAC?")).toEqual(flow("backpac"));
  });
});

describe("only talking", () => {
  it.each(["does the app show results?", "how does it display cards", "show me the weather", "play some music", "open the door"])(
    "%s is not a wish to see a page",
    (question) => expect(opens(question)).toBeUndefined(),
  );

  it("still opens the project a question is about", () => {
    expect(answerLocally("how does BackPAC work?").show).toEqual(flow("backpac"));
    expect(answerLocally("what are their skills?").show).toBeUndefined();
  });

  it("leaves the page alone when a move would be in the way", () => {
    const top = { href: "/work/backpac" };
    expect(fits(top, "what is BackPAC?", "/")).toBe(true);
    expect(fits(top, "what is BackPAC?", "/work/backpac")).toBe(false);
    expect(fits(top, "what is BackPAC?", "/studio")).toBe(false);
    expect(fits(top, "show me BackPAC", "/studio")).toBe(true);
  });
});
