import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb, STORIES } from "@/components/site/breadcrumb";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { StoryChapter } from "@/components/stories/chapter";
import { Picture } from "@/components/stories/picture";
import { Posts } from "@/components/stories/posts";
import { Strip } from "@/components/stories/strip";
import { Trace } from "@/components/stories/trace";
import { Button } from "@/components/ui/button";
import { breadcrumbs, pageMetadata, storyArticle } from "@/lib/seo";
import { findStory, shareImage, stories } from "@/lib/stories";
import type { Person } from "@/lib/stories/types";
import { cn } from "@/lib/utils";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = findStory((await params).slug);
  if (!story) return {};
  return pageMetadata({
    ...story.search,
    path: `/stories/${story.slug}`,
    type: "article",
    image: { url: shareImage(story), alt: story.cover.alt },
  });
}

export default async function StoryPage({ params }: Props) {
  const story = findStory((await params).slug);
  if (!story) notFound();
  const { title, tagline, summary, when, where, team, part, thanks, cover, tallCover, drawing, posts, chapters, strip, links } = story;

  return (
    <PageShell>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Stories", path: "/stories" }, { name: title }])} />
      <JsonLd data={storyArticle(story)} />

      <article>
        <header className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
          <div className="appear lg:col-span-7">
            <Breadcrumb under={STORIES} page={title} />
            <h1 className="section-heading mt-4">{title}</h1>
            <p className="lede mt-4">{tagline}</p>
          </div>
          <p className="appear text-lg text-pretty text-zinc-700 lg:col-span-5 dark:text-zinc-300">{summary}</p>
        </header>

        {drawing === "heartbeat" && (
          <div aria-hidden="true" className="mx-[calc(50%-50vw)] mt-6 md:mt-10">
            <Trace />
          </div>
        )}
        <Picture
          photo={cover}
          priority
          sizes="(min-width: 1536px) 1424px, 100vw"
          className={cn("appear", drawing ? "mt-4" : "mt-10 md:mt-14")}
          crop={tallCover ? "aspect-video object-bottom" : "aspect-[4/3] object-[50%_70%] md:aspect-[2/1]"}
        />

        <dl id="facts" className="mt-12 grid scroll-mt-28 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-12">
          <Fact name="When and where" className="lg:col-span-3">
            {when}
            <br />
            {where}
          </Fact>
          <Fact name="The team" className="lg:col-span-5">
            <People people={team} />
          </Fact>
          {part && (
            <Fact name="My part" className="lg:col-span-4">
              {part}
            </Fact>
          )}
          {thanks && (
            <Fact name="Thanks to" className="lg:col-span-5 lg:col-start-4">
              <People people={thanks} />
            </Fact>
          )}
        </dl>

        {posts.length > 0 && (
          <section id="posts" aria-labelledby="posts-title" className="mt-24 scroll-mt-28 md:mt-36">
            <h2 id="posts-title" data-title className="title">
              {story.postsTitle}
            </h2>
            <Posts posts={posts} className="mt-10 md:mt-14" />
          </section>
        )}

        <div className="mt-28 space-y-28 md:mt-44 md:space-y-44">
          {chapters.map((chapter, i) => (
            <StoryChapter key={chapter.title} chapter={chapter} flip={i % 2 === 1} />
          ))}
        </div>

        {strip.length > 0 && (
          <section aria-labelledby="strip" className="mt-28 md:mt-44">
            <h2 id="strip" data-title className="title mb-8 md:mb-10">
              From the Camera Roll
            </h2>
            <Strip photos={strip} label={`More photos of ${title}`} />
          </section>
        )}

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-t border-zinc-200 pt-8 md:mt-28 dark:border-zinc-800">
          <ul className="flex flex-wrap gap-x-8">
            {links.map(({ label, href }) => (
              <li key={href}>
                {href.startsWith("/") ? (
                  <Link href={href} className="link">
                    {label}
                  </Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="link">
                    {label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          <Button asChild variant="outline">
            <Link href="/stories">Everything about me</Link>
          </Button>
        </footer>
      </article>
    </PageShell>
  );
}

function People({ people }: { people: Person[] }) {
  const hasLinks = people.some((p) => p.href);
  return (
    <ul className={cn(hasLinks && "grid gap-x-6 sm:grid-cols-[auto_1fr]")}>
      {people.map(({ name, did, href }) => (
        <li key={name} className={cn(hasLinks && "flex min-h-11 items-center")}>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="link">
              {name}
            </a>
          ) : (
            name
          )}
          {did && <span className="whitespace-pre text-zinc-600 dark:text-zinc-400">, {did}</span>}
        </li>
      ))}
    </ul>
  );
}

function Fact({ name, className, children }: { name: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <dt className="font-medium text-zinc-900 dark:text-zinc-100">{name}</dt>
      <dd className="mt-1.5 text-pretty text-zinc-700 dark:text-zinc-300">{children}</dd>
    </div>
  );
}
