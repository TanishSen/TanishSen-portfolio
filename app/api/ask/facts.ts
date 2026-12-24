import { achievements, approach, jobs, skills } from "@/lib/content";
import { fromNote } from "@/lib/orb/answer";
import { findNote, NOTES, type Note } from "@/lib/orb/notes";
import type { Answer } from "@/lib/orb/types";
import { alsoUsed, coursework, crafts, design, milestones, mobile, repositories } from "@/lib/profile";
import { stories } from "@/lib/stories";
import type { Person } from "@/lib/stories/types";
import { allProjects } from "@/lib/work/projects";

/** Everything the model may say about me, by id: the notes, and the longer texts of the pages. All of it is public on this site. */
interface Fact {
  text: string;
  /** Where an answer built on this fact points, and what it leads on to. */
  leadsTo: Pick<Answer, "source" | "followUps">;
}

const leadsTo = (note: Note | undefined): Fact["leadsTo"] => {
  const { source, followUps } = fromNote(note ?? NOTES[0]);
  return { source, followUps };
};

const pages: [string, Fact][] = [
  ...allProjects.map((project): [string, Fact] => {
    const { slug, title, summary, year, role, status, stack, problem, how, hard } = project;
    const text = [
      `${title} (${year}). ${role}. ${summary}`,
      status,
      `Built with ${stack.join(", ")}.`,
      `The problem: ${problem}`,
      `How it works: ${how.join(" ")}`,
      `What was hard: ${hard.join(" ")}`,
    ];
    return [
      `page-${slug}`,
      { text: text.filter(Boolean).join("\n"), leadsTo: leadsTo(NOTES.find((n) => n.source.href === `/work/${slug}`)) },
    ];
  }),
  ...stories.map((story): [string, Fact] => {
    const { slug, title, tagline, summary, when, where, team, part, thanks = [], posts, chapters } = story;
    const people = (list: Person[]) => list.map(({ name, did }) => (did ? `${name}, ${did}` : name)).join("; ");
    const text = [
      `${title} (${when}, ${where}). ${tagline}. ${summary}`,
      `The team: ${people(team)}.`,
      ...(part ? [`My part: ${part}`] : []),
      ...(thanks.length ? [`Thanks to: ${people(thanks)}.`] : []),
      ...posts.map(({ by, who, quote }) => `${by} (${who.toLowerCase()}) wrote about it on LinkedIn: ${quote}`),
      ...chapters.map((c) => `${c.title}: ${[...c.text, ...(c.parts?.list.map((p) => `${p.name}, ${p.text}.`) ?? [])].join(" ")}`),
    ];
    return [`page-${slug}`, { text: text.join("\n"), leadsTo: leadsTo(NOTES.find((n) => n.source.href === `/stories/${slug}`)) }];
  }),
  [
    "page-stories",
    {
      text: [...crafts.map((c) => `${c.name}: ${c.text}`), ...milestones.map((m) => `${m.when}: ${m.what}.`)].join("\n"),
      leadsTo: leadsTo(findNote("stories")),
    },
  ],
  [
    "page-experience",
    {
      text: jobs
        .map(
          ({ period, role, kind, company, place, points }) =>
            `${company}, ${role} (${kind}${place ? `, ${place}` : ""}), ${period}: ${points.map((p) => (p.lead ? `${p.lead}: ${p.text}` : p.text)).join(" ")}`,
        )
        .join("\n"),
      leadsTo: leadsTo(findNote("now")),
    },
  ],
  [
    "page-skills",
    {
      text: Object.entries(skills)
        .map(([group, names]) => `${group}: ${names.join(", ")}.`)
        .join("\n"),
      leadsTo: leadsTo(findNote("skills")),
    },
  ],
  [
    "page-more-skills",
    { text: `Also used in projects: ${alsoUsed.join(", ")}.\nStudied: ${coursework.join(", ")}.`, leadsTo: leadsTo(findNote("skills")) },
  ],
  ["page-design", { text: design.join("\n"), leadsTo: leadsTo(findNote("design")) }],
  ["page-mobile", { text: mobile.join("\n"), leadsTo: leadsTo(findNote("mobile")) }],
  [
    "page-more-code",
    { text: repositories.map(({ name, about }) => `${name}: ${about}`).join("\n"), leadsTo: leadsTo(findNote("more-code")) },
  ],
  [
    "page-achievements",
    { text: achievements.map((a) => `${a.title}. ${a.detail}`).join("\n"), leadsTo: leadsTo(findNote("achievements")) },
  ],
  ["page-approach", { text: approach.map((a) => `${a.title}: ${a.text}`).join("\n"), leadsTo: leadsTo(findNote("shift")) }],
];

export const FACTS: ReadonlyMap<string, Fact> = new Map([
  ...NOTES.map((note): [string, Fact] => [note.id, { text: note.text, leadsTo: leadsTo(note) }]),
  ...pages,
]);

const list = (entries: Iterable<[string, string]>) => [...entries].map(([id, text]) => `<fact id="${id}">${text}</fact>`).join("\n");

/** The same text on every request, so the model's cache can hold it. */
export const FACT_SHEET = `<notes>
${list(NOTES.map((note) => [note.id, `${note.question} ${note.text}`]))}
</notes>

<pages>
${list(pages.map(([id, fact]) => [id, fact.text]))}
</pages>`;
