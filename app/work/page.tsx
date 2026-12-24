import type { Metadata } from "next";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { SectionDivider } from "@/components/ui/section-divider";
import { Breadcrumb } from "@/components/work/breadcrumb";
import { ProjectCard } from "@/components/work/project-card";
import { ProjectFeature } from "@/components/work/project-feature";
import { Reveal } from "@/components/work/reveal";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { allProjects } from "@/lib/work/projects";

export const metadata: Metadata = pageMetadata({
  title: "Tanish Sen's work: AI agents, apps and tools",
  description:
    "Projects by Tanish Sen: AI agents first, then web apps, tools and a game. Each page shows how a request moves through the system and what was hard about building it.",
  path: "/work",
  ownImage: true,
});

export default function WorkPage() {
  const agents = allProjects.filter((p) => p.agents);
  const others = allProjects.filter((p) => !p.agents);
  // Rows of three, with rows of two before them when the number of projects needs it.
  const inPairs = [0, 4, 2][others.length % 3];

  return (
    <PageShell>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Work" }])} />

      <header className="animate-in fade-in slide-in-from-bottom-5 text-center duration-500 motion-reduce:animate-none">
        <Breadcrumb />
        <h1 className="section-heading mt-3 text-4xl text-balance md:text-5xl lg:text-6xl">My Work on Record</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-pretty text-zinc-700 dark:text-zinc-300">
          I&apos;m Tanish Sen. Here are my agents first, then the apps and tools I built before and beside them. Open a project to
          follow a request through it and read what was hard.
        </p>
      </header>

      <section aria-labelledby="side-a" className="py-16 md:py-20">
        <h2 id="side-a" className="section-heading mb-12 text-center">
          Side A: AI Agents
        </h2>
        <ul className="space-y-8">
          {agents.map((project) => (
            <li key={project.slug}>
              <Reveal>
                <ProjectFeature project={project} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="side-b">
          <SectionDivider />
          <div className="py-16">
            <h2 id="side-b" className="section-heading mb-12 text-center text-balance">
              Side B: Apps, Tools and a Game
            </h2>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
              {others.map((project, i) => (
                <li key={project.slug} data-flow-card className={cn("sm:max-lg:last:odd:col-span-2 sm:max-lg:last:odd:[&_.aspect-video]:aspect-[3/1]", i < inPairs ? "lg:col-span-3" : "lg:col-span-2")}>
                  <Reveal index={i < inPairs ? i % 2 : (i - inPairs) % 3} className="h-full">
                    <ProjectCard project={project} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </PageShell>
  );
}
