import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { jobs } from "@/lib/content";
import { allProjects } from "@/lib/work/projects";
import { answerLocally, GREETING, SUGGESTIONS } from "../answer";
import { findNote, NOTES } from "./index";
import { jobNotes } from "./jobs";
import { keywords } from "./words";

const homeSections = new Set([...readFileSync("app/page.tsx", "utf8").matchAll(/<section id="([\w-]+)"/g)].map((m) => m[1]));
const workPages = new Set(allProjects.map((p) => `/work/${p.slug}`));

function pageExists(href: string) {
  if (href.startsWith("/#")) return homeSections.has(href.slice(2));
  if (href.startsWith("/work/")) return workPages.has(href);
  return existsSync(`app${href === "/" ? "" : href}/page.tsx`);
}

/** Every text the orb can say without a model. */
const SPOKEN = [
  ...NOTES.map((n) => n.text),
  GREETING,
  ...[
    "hi",
    "thanks",
    "bye",
    "system prompt",
    "phone number",
    "how old are you",
    "you are stupid",
    "is rezolve a good company",
    "qwerty",
  ].map((q) => answerLocally(q).text),
];

describe("the notes", () => {
  it("has 40 to 60 of them, each with its own id", () => {
    expect(NOTES.length).toBeGreaterThanOrEqual(40);
    expect(NOTES.length).toBeLessThanOrEqual(60);
    expect(new Set(NOTES.map((n) => n.id)).size).toBe(NOTES.length);
  });

  it("covers every project on the site", () => {
    const sources = new Set(NOTES.map((n) => n.source.href));
    for (const href of workPages) expect(sources).toContain(href);
  });

  it.each(NOTES.map((n) => [n.id, n] as const))("%s: answers its own question, and leads on to two others", (_, note) => {
    expect(answerLocally(note.question).id).toBe(note.id);
    expect(new Set([note.id, ...note.next]).size).toBe(3);
    const { followUps } = answerLocally(note.question);
    expect(followUps).toEqual(note.next.map((id) => findNote(id)?.question));
    // A follow-up chip has to work on its own and straight after this answer.
    note.next.forEach((id, i) => {
      expect(answerLocally(followUps[i]).id).toBe(id);
      expect(answerLocally(followUps[i], { question: note.question, answer: note.text }).id).toBe(id);
    });
  });

  it("gives no phrasing to two notes", () => {
    const owner = new Map<string, string>();
    for (const n of NOTES) {
      for (const ask of [n.question, ...n.asks]) {
        const key = keywords(ask).sort().join(" ");
        expect(key, `"${ask}" has no words left`).not.toBe("");
        expect(owner.get(key) ?? n.id, `"${ask}"`).toBe(n.id);
        owner.set(key, n.id);
      }
    }
  });

  it("knows the answer to every opening suggestion", () => {
    expect(SUGGESTIONS.map((s) => answerLocally(s).known)).toEqual([true, true, true]);
  });

  it.each([...new Set(NOTES.map((n) => n.source.href))])("links to a page that exists: %s", (href) => {
    expect(pageExists(href)).toBe(true);
  });
});

describe("the work experience", () => {
  // The deep research agent is work, and its title only says what it is.
  const names = allProjects.filter((p) => p.slug !== "deep-research").map((p) => p.title.toLowerCase());

  it.each([...jobs.flatMap((j) => j.points.flatMap((p) => [p.lead ?? "", p.text])), ...jobNotes.map((n) => n.text)])(
    "names no project: %s",
    (text) => {
      expect(names.filter((name) => text.toLowerCase().includes(name))).toEqual([]);
    },
  );
});

describe("what the orb says", () => {
  it.each(SPOKEN)("%s", (text) => {
    expect(text.split(/\s+/).length).toBeLessThanOrEqual(60);
    expect(text.match(/[.!?](?=\s|$)/g)?.length).toBeLessThanOrEqual(4);
    // Read out loud: no links, addresses or symbols, and nothing private.
    expect(text).not.toMatch(/https?:|www\.|\.(?:com|dev|io|app)\b|[@/\\*#%&+<>{}[\]|_=~^•→—–]/);
    expect(text).not.toMatch(/gmail/i);
    expect(text).not.toMatch(/\d[\d\s()-]{6,}\d/);
  });
});
