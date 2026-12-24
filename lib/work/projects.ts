import { agentProjects } from "./agent-projects";
import { otherProjects } from "./other-projects";
import type { Project } from "./types";

export { agentProjects, otherProjects };

export const allProjects: Project[] = [...agentProjects, ...otherProjects];

export const findProject = (slug: string) => allProjects.find((p) => p.slug === slug);
