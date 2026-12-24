import { jobs, skills } from "./content";
import { allProjects } from "./work/projects";

export interface Use {
  label: string;
  href: string;
}

/** A tool that cannot be used without the skill, for skills that no project lists by name. */
const SHOWN_BY: Record<string, string[]> = {
  Python: ["FastAPI"],
  Java: ["Java 17"],
  Dart: ["Flutter"],
  SQL: ["PostgreSQL"],
  Drizzle: ["Drizzle ORM"],
};

/** What this website is made with. */
const THIS_SITE = ["TypeScript", "React", "Next.js", "Tailwind CSS", "shadcn/ui", "Framer Motion", "Vitest", "GitHub Actions", "Vercel"];

/** Where I used a skill, read from the lists of my jobs and projects. Empty when none of them names it. */
export function usesOf(skill: string): Use[] {
  const names = [skill, ...(SHOWN_BY[skill] ?? [])];
  const has = (list: string[]) => list.some((tag) => names.includes(tag));
  return [
    ...jobs.filter((job) => has(job.tags)).map((job) => ({ label: job.company, href: "#experience" })),
    ...allProjects.filter((p) => has(p.stack)).map((p) => ({ label: p.title, href: `/work/${p.slug}` })),
    ...(THIS_SITE.includes(skill)
      ? [
          {
            label: "This website",
            href: "https://github.com/TanishSen/TanishSen-portfolio",
          },
        ]
      : []),
  ];
}

export const skillGroups = Object.entries(skills).map(([name, list]) => ({
  name,
  skills: list.map((skill) => ({ name: skill, uses: usesOf(skill) })),
}));
