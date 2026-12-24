import { homePicture, ogSize } from "@/lib/og";

export const alt = "Tanish Sen, Full Stack and AI Engineer";
export const size = ogSize;
export const contentType = "image/png";

/** The picture shown when the site is shared on LinkedIn, X or in a chat. */
export default function OpenGraphImage() {
  return homePicture({ title: "Tanish Sen", text: "Full Stack and AI Engineer at Rezolve Ai", more: "AI agents, voice and web apps" });
}
