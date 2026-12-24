import { ogSize, projectPicture } from "@/lib/og";
import { agentProjects } from "@/lib/work/projects";

export const alt = "Agent studio by Tanish Sen, with the graph of an AI agent";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return projectPicture({ title: "Agent studio", text: "Draw an agent, play it, export LangGraph Python", flow: agentProjects[0].flow });
}
