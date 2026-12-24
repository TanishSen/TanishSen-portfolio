import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/site/breadcrumb";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { StoryCards } from "@/components/stories/card";
import { StoryFeature } from "@/components/stories/feature";
import { Button } from "@/components/ui/button";
import { GITHUB_URL } from "@/lib/constants";
import { jobs } from "@/lib/content";
import { crafts, milestones, repositories } from "@/lib/profile";
import { aboutPage, breadcrumbs, pageMetadata } from "@/lib/seo";
import { stories } from "@/lib/stories";

export const metadata: Metadata = pageMetadata({
  title: "About Tanish Sen: stories, hackathons and everything I make",
  description:
    "Everything about Tanish Sen on one page: AI agents, voice, front end, back end, apps, design and hardware, the jobs and hackathons so far, and the stories behind them.",
  path: "/stories",
});

export default function StoriesPage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Stories" }])} />
      <JsonLd data={aboutPage} />

      <header className="grid gap-x-8 gap-y-10 lg:grid-cols-12 lg:items-end">
        <div className="appear lg:col-span-7">
          <Breadcrumb page="Stories" />
          <h1 className="section-heading mt-4">The Whole Record</h1>
          <p className="lede mt-6 max-w-[34ch]">
            I&apos;m Tanish Sen. I came to code through design, and I now build AI agents and the products around them.
          </p>
          <p className="mt-5 max-w-xl text-lg text-pretty text-zinc-700 dark:text-zinc-300">
            This page has the rest of it: the stories, everything I make, and how I got here.
          </p>
        </div>
        <div className="appear overflow-hidden rounded-lg lg:col-span-5">
          <Image
            src="/portrait.webp"
            alt="Tanish laughing, in a blue festival shirt with the Cardiogram strap around the chest, above a hall full of empty chairs."
            width={1080}
            height={1080}
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[5/4] w-full object-cover lg:aspect-square"
          />
        </div>
      </header>

      <section aria-labelledby="live" className="mt-28 md:mt-44">
        <h2 id="live" data-title className="section-heading">
          Recorded Live
        </h2>
        <div className="mt-12 md:mt-16">
          <StoryFeature story={stories[0]} />
        </div>
        <StoryCards stories={stories.slice(1)} className="mt-24 md:mt-36" />
      </section>

      <section aria-labelledby="make" className="mt-28 md:mt-44">
        <h2 id="make" data-title className="section-heading">
          Everything I Make
        </h2>
        <ul className="mt-12 md:mt-16">
          {crafts.map(({ name, text, links }) => (
            <li
              key={name}
              data-in
              className="grid gap-x-8 gap-y-2 border-t border-zinc-200 py-7 md:grid-cols-12 md:items-baseline md:py-8 dark:border-zinc-800"
            >
              <h3 className="title md:col-span-4">{name}</h3>
              <p className="text-lg text-pretty text-zinc-700 md:col-span-5 dark:text-zinc-300">{text}</p>
              <p className="flex flex-wrap gap-x-6 md:col-span-3 md:justify-end">
                {links.map(({ label, href }) => (
                  <Link key={href} href={href} className="link">
                    {label}
                  </Link>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-28 grid gap-x-8 gap-y-28 md:mt-44 lg:grid-cols-12">
        <section aria-labelledby="so-far" className="lg:col-span-5">
          <h2 id="so-far" data-title className="title">
            So Far
          </h2>
          <Rows label="Jobs" rows={jobs.map((j) => [j.period, `${j.role}, ${j.company}`])} />
          <Rows label="Hackathons and study" rows={milestones.map((m) => [m.when, m.what])} />
        </section>

        <section aria-labelledby="code" className="lg:col-span-6 lg:col-start-7">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <h2 id="code" data-title className="title">
              Smaller Things I Coded
            </h2>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="link">
              GitHub
            </a>
          </div>
          <dl className="mt-6">
            {repositories.map(({ name, about }) => (
              <div key={name} data-in className="border-t border-zinc-200 py-4 dark:border-zinc-800">
                <dt className="font-medium text-zinc-900 dark:text-white">{name}</dt>
                <dd className="mt-1 text-[0.9375rem] text-pretty text-zinc-700 dark:text-zinc-300">{about}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div data-in className="mt-28 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 md:mt-40">
        <p className="lede max-w-xl">Have a question this page does not answer? Ask the orb, or write to me.</p>
        <Button asChild size="lg">
          <Link href="/#contact">Contact</Link>
        </Button>
      </div>
    </PageShell>
  );
}

function Rows({ label, rows }: { label: string; rows: [string, string][] }) {
  return (
    <>
      <h3 className="mt-8 text-lg font-medium text-zinc-900 dark:text-white">{label}</h3>
      <dl className="mt-3">
        {rows.map(([when, what]) => (
          <div
            key={when + what}
            data-in
            className="grid grid-cols-[8.5rem_1fr] gap-x-6 border-t border-zinc-200 py-3.5 dark:border-zinc-800"
          >
            <dt className="note pt-0.5">{when}</dt>
            <dd className="text-pretty text-zinc-800 dark:text-zinc-200">{what}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
