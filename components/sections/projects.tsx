import Image from "next/image";
import Link from "next/link";
import { ProjectList } from "@/components/work/project-list";
import { Button } from "@/components/ui/button";
import { crate } from "@/lib/content";
import { allProjects, findProject } from "@/lib/work/projects";
import type { Project } from "@/lib/work/types";

export function ProjectsSection() {
  const sleeves = crate.map(findProject).filter((p): p is Project => Boolean(p));
  // The other agents have the next section to themselves.
  const rest = allProjects.filter((p) => !crate.includes(p.slug) && !p.agents);

  return (
    <div className="wrap">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h2 data-title className="section-heading">
          Digital Compositions
        </h2>
        <p data-in className="max-w-sm text-lg text-pretty text-zinc-700 dark:text-zinc-300">
          Things I designed and built from start to finish. Each has its own page, with what was hard about it.
        </p>
      </div>

      <ol className="mt-14 space-y-20 md:mt-20 max-lg:pt-8 lg:space-y-10">
        {sleeves.map((project) => (
          <li
            key={project.slug}
            data-sleeve
            className="[@media(min-width:1024px)_and_(min-height:700px)]:sticky [@media(min-width:1024px)_and_(min-height:700px)]:top-24"
          >
            <Sleeve project={project} />
          </li>
        ))}
      </ol>

      <div className="mt-28 md:mt-40">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h3 data-title className="title">
            More from the shelf
          </h3>
          <Button asChild variant="outline">
            <Link href="/work">All projects</Link>
          </Button>
        </div>
        <ProjectList projects={rest} />
      </div>
    </div>
  );
}

/** A project as a record sleeve: the cover with the disc coming out of it, and the notes next to it. */
function Sleeve({ project }: { project: Project }) {
  const { slug, title, tagline, image, problem, role, stack, live, code, status } = project;
  return (
    <article
      data-card
      aria-labelledby={`sleeve-${slug}`}
      className="relative grid gap-8 lg:min-h-[min(38rem,calc(100svh-9rem))] lg:grid-cols-12 lg:items-center lg:gap-0 lg:overflow-clip lg:rounded-lg lg:border lg:border-zinc-200 lg:bg-zinc-50 lg:p-10 xl:p-14 dark:lg:border-zinc-800 dark:lg:bg-[#1f1f23]"
    >
      {image && (
        <Link href={`/work/${slug}`} tabIndex={-1} aria-hidden="true" className="group relative block lg:col-span-7">
          <span data-disc className="vinyl absolute -top-[13%] right-[7%] block aspect-square h-[92%] lg:top-[4%] lg:right-0">
            <span className="bg-primary absolute inset-[34%] rounded-full" />
            <span className="absolute inset-[48.5%] rounded-full bg-zinc-950" />
          </span>
          <span
            data-open
            className="relative block overflow-hidden rounded-lg shadow-[0_0_0_1px_rgb(0_0_0/0.08)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]"
          >
            <Image
              src={image.src}
              alt=""
              width={image.width}
              height={image.height}
              sizes="(min-width: 1024px) 720px, 100vw"
              className="aspect-[8/5] w-full object-cover transition-transform duration-700 ease-out motion-safe:[@media(hover:hover)]:group-hover:scale-[1.03]"
            />
          </span>
        </Link>
      )}

      <div className="lg:col-span-5 lg:pl-[clamp(4.5rem,8.5vw,8rem)]">
        <h3 id={`sleeve-${slug}`} className="title">
          {title}
        </h3>
        <p className="mt-2 text-lg text-pretty text-zinc-700 dark:text-zinc-300">{tagline}</p>
        <dl className="mt-6 space-y-4 text-[0.9375rem] leading-relaxed text-pretty">
          <Note name="The problem">{problem}</Note>
          <Note name="My part">{role}</Note>
          <Note name="Built with">{stack.slice(0, 6).join(", ")}</Note>
          {status && <Note name="Today">{status}</Note>}
        </dl>
        <p className="mt-6 flex flex-wrap gap-x-6">
          <Link href={`/work/${slug}`} className="link" aria-label={`Read about ${title}`}>
            Read the story
          </Link>
          {live && (
            <a href={live} target="_blank" rel="noopener noreferrer" className="link" aria-label={`Open ${title}`}>
              Open it
            </a>
          )}
          {code && (
            <a href={code} target="_blank" rel="noopener noreferrer" className="link" aria-label={`Code of ${title}`}>
              Code
            </a>
          )}
        </p>
      </div>
      <div
        data-shade
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-white opacity-0 lg:block dark:bg-zinc-950"
      />
    </article>
  );
}

function Note({ name, children }: { name: string; children: string }) {
  return (
    <div>
      <dt className="font-medium text-zinc-900 dark:text-zinc-100">{name}</dt>
      <dd className="text-zinc-700 dark:text-zinc-300">{children}</dd>
    </div>
  );
}
