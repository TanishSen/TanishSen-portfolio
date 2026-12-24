import { notFound } from "next/navigation";
import { ogSize, projectPicture } from "@/lib/og";
import { allProjects, findProject } from "@/lib/work/projects";

export const alt = "The name of the project and a graph of how a request moves through it";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const project = findProject((await params).slug);
  if (!project) notFound();
  return projectPicture({ title: project.title, text: project.tagline, flow: project.flow });
}
