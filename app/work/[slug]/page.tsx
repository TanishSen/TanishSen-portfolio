import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FlowPlayer } from "@/components/flow/flow-player";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { Button } from "@/components/ui/button";
import { SectionDivider } from "@/components/ui/section-divider";
import { Breadcrumb } from "@/components/work/breadcrumb";
import { Facts } from "@/components/work/facts";
import { Outro } from "@/components/work/outro";
import { Reveal } from "@/components/work/reveal";
import { Story } from "@/components/work/story";
import { breadcrumbs, caseStudy, pageMetadata, projectTitle } from "@/lib/seo";
import { allProjects, findProject } from "@/lib/work/projects";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = findProject((await params).slug);
  if (!project) return {};
  return pageMetadata({
    title: projectTitle(project),
    description: project.search.description,
    path: `/work/${project.slug}`,
    type: "article",
    ownImage: true,
  });
}

export default async function ProjectPage({ params }: Props) {
  const project = findProject((await params).slug);
  if (!project) notFound();
  const next = allProjects[(allProjects.indexOf(project) + 1) % allProjects.length];
  const { live, image } = project;

  return (
    <PageShell>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }, { name: project.title }])} />
      <JsonLd data={caseStudy(project)} />

      <article>
        <header className="animate-in fade-in slide-in-from-bottom-5 text-center duration-500 motion-reduce:animate-none">
          <Breadcrumb project={project.title} />
          <h1 className="section-heading mt-3 text-4xl text-balance md:text-5xl lg:text-6xl">{project.title}</h1>
          <p className="text-secondary mt-3 text-xl text-balance dark:text-indigo-300">{project.tagline}</p>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-pretty text-zinc-700 dark:text-zinc-300">{project.summary}</p>
          {live && (
            <Button asChild size="lg" className="mt-8 h-auto min-h-12 max-w-full py-2.5 whitespace-normal">
              <a href={live} {...(live.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
                {project.links.find((l) => l.href === live)?.label ?? `Open ${project.title}`}
              </a>
            </Button>
          )}
        </header>

        {/* At tablet width the outer cards of a graph can reach a little past the screen. */}
        <section aria-labelledby="flow" className="-mx-4 overflow-x-clip px-4">
          <div className="py-16 md:py-20">
            <h2 id="flow" className="section-heading text-center">
              Follow One Request
            </h2>
            <p className="mx-auto mt-6 mb-12 max-w-2xl text-center text-lg text-zinc-700 dark:text-zinc-300">
              Press play to send a request through the graph and see what each step does.
            </p>
            <FlowPlayer flow={project.flow} controls="above" editable={project.agents} />
          </div>
          <SectionDivider />
        </section>

        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-12 py-16 lg:max-w-[59rem] lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
          <aside aria-label="Facts" className="lg:sticky lg:top-24 lg:self-start">
            <Facts project={project} />
          </aside>
          <Story project={project} />
        </div>

        {image && (
          <Reveal className="mx-auto max-w-5xl pb-16">
            <figure>
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 1056px) 1024px, 100vw"
                className="h-auto w-full rounded-xl border border-zinc-200 shadow-sm dark:border-zinc-800"
              />
              {image.caption && <figcaption className="mt-3 text-center text-sm text-zinc-600 dark:text-zinc-400">{image.caption}</figcaption>}
            </figure>
          </Reveal>
        )}
      </article>

      <div className="pt-8">
        <Outro project={project} next={next} />
      </div>
    </PageShell>
  );
}
