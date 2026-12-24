import { aboutNotes } from "./about";
import { jobNotes } from "./jobs";
import type { Note } from "./note";
import { projectNotes } from "./projects";
import { siteNotes } from "./site";

export type { Note };

/** Everything the orb knows. Facts come from lib/content.ts, lib/work and the page itself. */
export const NOTES: Note[] = [...aboutNotes, ...jobNotes, ...siteNotes, ...projectNotes];

const byId = new Map(NOTES.map((n) => [n.id, n]));

export const findNote = (id: string) => byId.get(id);
