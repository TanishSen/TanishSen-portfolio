import type { Metadata } from "next";
import { Breadcrumb } from "@/components/site/breadcrumb";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { ProjectCard } from "@/components/work/project-card";
import { ProjectFeature } from "@/components/work/project-feature";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { agentProjects, otherProjects } from "@/lib/work/projects";

export const metadata: Metadata = pageMetadata({
  title: "Tanish Sen's work: AI agents, apps and tools",
  description:
    "Projects by Tanish Sen: AI agents first, then web apps, tools and a game. Each page shows how a request moves through the system and what was hard about building it.",
  path: "/work",
  ownImage: true,
});

export default function WorkPage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Work" }])} />

      <header className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
        <div className="appear lg:col-span-7">
          <Breadcrumb page="Work" />
          <h1 className="section-heading mt-4">My Work on Record</h1>
        </div>
        <p className="appear lede lg:col-span-5">
          I&apos;m Tanish Sen. Here are my agents first, then the apps and tools I built before and beside them. Open a project to follow a
          request through it and read what was hard.
        </p>
      </header>

      <section aria-labelledby="side-a" className="mt-24 md:mt-36">
        <h2 id="side-a" data-title className="title">
          Side A: AI Agents
        </h2>
        <ul className="mt-8">
          {agentProjects.map((project) => (
            <li key={project.slug} data-in className="border-t border-zinc-200 py-10 md:py-14 dark:border-zinc-800">
              <ProjectFeature project={project} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="side-b" className="mt-20 md:mt-28">
        <h2 id="side-b" data-title className="title">
          Side B: Apps, Tools and a Game
        </h2>
        <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 md:gap-y-20">
          {otherProjects.map((project, i) => (
            <li key={project.slug} data-in className={i === 0 ? "sm:col-span-2" : undefined}>
              <ProjectCard project={project} wide={i === 0} />
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
