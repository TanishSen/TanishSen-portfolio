import Link from "next/link";
import { achievements, jobs, type Job } from "@/lib/content";

export function ExperienceSection() {
  const [now, ...before] = jobs;
  return (
    <div className="wrap">
      <h2 data-title className="section-heading">
        Experience Snapshot
      </h2>
      <p
        data-in
        className="font-voice mt-6 text-[clamp(1.35rem,1.1rem+0.85vw,1.875rem)] leading-snug tracking-normal text-zinc-800 dark:text-zinc-100"
      >
        <span className="block text-balance">Started with confusion, a mix of trial and cheer,</span>{" "}
        <span className="block text-balance">now I’m crafting a path that’s shaped into a career.</span>
      </p>

      <div className="relative mt-16 md:mt-24 lg:pl-[8.333%]">
        {/* The line the small record rolls down. */}
        <div data-rail aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-10 lg:block">
          <div className="absolute inset-y-0 left-1/2 w-px bg-zinc-200 dark:bg-zinc-800" />
          <div data-played className="absolute inset-y-0 left-1/2 w-px origin-top scale-y-0 bg-indigo-400" />
          <div data-roller className="vinyl relative size-10">
            <span className="bg-accent absolute inset-[32%] rounded-full" />
            {/* Off the middle, so you can see it roll. */}
            <span className="absolute top-[36%] left-1/2 size-[9%] -translate-x-1/2 rounded-full bg-zinc-950" />
          </div>
        </div>

        <NowJob job={now} />
        <ol className="mt-20 md:mt-28">
          {before.map((job) => (
            <li
              key={job.company}
              data-in
              className="grid gap-x-8 gap-y-4 border-t border-zinc-200 py-9 lg:grid-cols-11 dark:border-zinc-800"
            >
              <div className="lg:col-span-4">
                <h3 className="text-xl font-semibold tracking-[-0.03em] text-zinc-900 dark:text-white">{job.company}</h3>
                <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                  {job.role}
                  {!job.role.startsWith(job.kind) && `, ${job.kind.toLowerCase()}`}
                </p>
                <p className="note mt-1">
                  {job.period}
                  {job.place && `. ${job.place}`}
                </p>
              </div>
              <div className="lg:col-span-7">
                <ul className="space-y-2.5 text-pretty text-zinc-700 dark:text-zinc-300">
                  {job.points.map(({ text }) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
                <p className="note mt-4">{job.tags.join(", ")}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-20 md:mt-32">
        <h2 data-title className="title">
          Achievements
        </h2>
        <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {achievements.map(({ title, detail, href }) => (
            <li key={title} data-in className="border-t-2 border-zinc-900 pt-5 dark:border-zinc-100">
              <h3 className="font-semibold text-balance text-zinc-900 dark:text-white">{title}</h3>
              <p className="mt-2 text-[0.9375rem] text-pretty text-zinc-700 dark:text-zinc-300">{detail}</p>
              {href && (
                <Link href={href} className="link mt-1 text-[0.9375rem]" aria-label={`The story of ${detail.split(":")[0]}`}>
                  Read the story
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The job I have now, with each piece of work under its own name. */
function NowJob({ job }: { job: Job }) {
  return (
    <article className="grid gap-x-8 gap-y-10 lg:grid-cols-11">
      <div data-in className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <h3 className="title">{job.company}</h3>
          <p className="mt-2 text-lg text-zinc-700 dark:text-zinc-300">{job.role}</p>
          <p className="note mt-1">{job.period}</p>
          <p className="note mt-6 max-w-[18rem]">{job.tags.join(", ")}</p>
        </div>
      </div>
      <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7">
        {job.points.map(({ lead, text }) => (
          <li key={text} data-in className="sm:first:col-span-2">
            {lead && <h4 className="text-lg font-semibold tracking-[-0.02em] text-zinc-900 dark:text-white">{lead}</h4>}
            <p className="mt-2 text-pretty text-zinc-700 dark:text-zinc-300">{text}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}
