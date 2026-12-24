import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FlowPlayer } from "@/components/flow/flow-player";
import { Breadcrumb, WORK } from "@/components/site/breadcrumb";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { Button } from "@/components/ui/button";
import { Facts } from "@/components/work/facts";
import { Outro } from "@/components/work/outro";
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
        <header className="grid gap-x-8 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="appear lg:col-span-7">
            <Breadcrumb under={WORK} page={project.title} />
            <h1 className="section-heading mt-4">{project.title}</h1>
            <p className="lede mt-4">{project.tagline}</p>
          </div>
          <div className="appear lg:col-span-5">
            <p className="text-lg text-pretty text-zinc-700 dark:text-zinc-300">{project.summary}</p>
            {live && (
              <Button asChild size="lg" className="mt-6 h-auto min-h-12 max-w-full py-2.5 whitespace-normal">
                <a
                  href={live}
                  {...(live.startsWith("http") && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                >
                  {project.links.find((l) => l.href === live)?.label ?? `Open ${project.title}`}
                </a>
              </Button>
            )}
          </div>
        </header>

        {image && (
          <figure className="appear mt-12 md:mt-16">
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              priority
              sizes="(min-width: 1536px) 1424px, 100vw"
              className="h-auto w-full rounded-lg border border-zinc-200 dark:border-zinc-800"
            />
            {image.caption && <figcaption className="note mt-3">{image.caption}</figcaption>}
          </figure>
        )}

        <section aria-labelledby="flow" className="mt-24 md:mt-36">
          <FlowPlayer flow={project.flow} editable={project.agents}>
            <h2
              id="flow"
              className="scroll-mt-28 text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-none font-semibold tracking-[-0.04em] text-balance text-zinc-900 dark:text-white"
            >
              Follow One Request
            </h2>
            <p className="mt-5 mb-8 max-w-2xl text-lg text-pretty text-zinc-700 dark:text-zinc-300">
              Press play to send a request through the graph and see what each step does.
            </p>
          </FlowPlayer>
        </section>

        <div className="mt-24 grid grid-cols-1 gap-x-8 gap-y-16 md:mt-36 lg:grid-cols-12">
          <aside aria-label="Facts" className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start lg:pr-8">
            <Facts project={project} />
          </aside>
          <div className="lg:col-span-7 lg:col-start-6">
            <Story project={project} />
          </div>
        </div>
      </article>

      <Outro project={project} next={next} />
    </PageShell>
  );
}
