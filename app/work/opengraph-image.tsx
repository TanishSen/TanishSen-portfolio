import { ogSize, projectPicture } from "@/lib/og";
import { agentProjects } from "@/lib/work/projects";

export const alt = "Work by Tanish Sen, with the graph of an AI agent";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return projectPicture({ title: "Work", text: "AI agents first, then apps, tools and a game", flow: agentProjects[1].flow });
}
