import { EMAIL, GITHUB_URL, LINKEDIN_URL, NAME, ROLE, WEBSITE_URL } from "@/lib/constants";
import { achievements, jobs } from "@/lib/content";
import { stories } from "@/lib/stories";
import { allProjects } from "@/lib/work/projects";
import type { Project } from "@/lib/work/types";

export const dynamic = "force-static";

/** The site as plain text, for AI assistants that look for this file. Built from the same content as the pages. */
export function GET() {
  const list = (items: Project[]) => items.map((p) => `- [${p.title}](${WEBSITE_URL}/work/${p.slug}): ${p.summary}`).join("\n");

  const text = `# ${NAME}

> ${NAME} is a full stack and AI engineer who builds AI agents and the apps people use them through. Works at ${jobs[0].company}.

- [Home](${WEBSITE_URL}/): who I am, my experience, skills and contact
- [Work](${WEBSITE_URL}/work): every project with its graph
- [Stories](${WEBSITE_URL}/stories): everything about me on one page, with the stories behind the work
- [Studio](${WEBSITE_URL}/studio): an editor where you can change an agent graph and see the code

## AI agents
${list(allProjects.filter((p) => p.agents))}

## Other projects
${list(allProjects.filter((p) => !p.agents))}

## Stories
${stories.map((s) => `- [${s.title}](${WEBSITE_URL}/stories/${s.slug}): ${s.summary}`).join("\n")}

## Experience
${jobs.map((j) => `- ${j.company}, ${j.role}, ${j.period}`).join("\n")}

## Achievements and education
${achievements.map((a) => `- ${a.title}. ${a.detail}`).join("\n")}

## Contact
- Role: ${ROLE}
- Email: ${EMAIL}
- GitHub: ${GITHUB_URL}
- LinkedIn: ${LINKEDIN_URL}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
