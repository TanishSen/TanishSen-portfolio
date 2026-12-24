import { MailIcon, SkipForwardIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EMAIL } from "@/lib/constants";
import type { Project } from "@/lib/work/types";
import { FlowCover } from "./flow-cover";
import { Reveal } from "./reveal";
import { SleeveCard, SleeveTitle } from "./sleeve-card";

/** The end of a project page: the next project, and a way to write to me. */
export function Outro({ project, next }: { project: Project; next: Project }) {
  const subject = encodeURIComponent(`About ${project.title}`);
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
      <Reveal className="md:col-span-7 lg:col-span-8">
        <SleeveCard className="flex flex-col">
          <SleeveTitle icon={<SkipForwardIcon className="size-6" />}>Up Next</SleeveTitle>
          <FlowCover flow={next.flow} className="my-8 aspect-[2/1] w-full rounded-2xl border border-zinc-200 dark:border-zinc-800" />
          <div className="mt-auto">
            <h3 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              <Link href={`/work/${next.slug}`} className="after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary dark:focus-visible:after:outline-indigo-400 [@media(hover:hover)]:group-hover:underline underline-offset-4 decoration-2">
                {next.title}
              </Link>
            </h3>
            <p className="mt-1 text-lg text-zinc-700 dark:text-zinc-300">{next.tagline}</p>
          </div>
        </SleeveCard>
      </Reveal>

      <Reveal index={1} className="md:col-span-5 lg:col-span-4">
        <SleeveCard className="flex flex-col">
          <SleeveTitle icon={<MailIcon className="size-6" />}>Get in Touch</SleeveTitle>
          <p className="mt-5 text-zinc-700 dark:text-zinc-300">
            Want to know more about this project, or build something like it? Write to me.
          </p>
          <div className="mt-6 flex flex-col items-start gap-1">
            <Button asChild>
              <a href={`mailto:${EMAIL}?subject=${subject}`}>Email me</a>
            </Button>
            <a href={`mailto:${EMAIL}?subject=${subject}`} className="text-primary inline-flex min-h-11 items-center text-sm font-medium hover:underline dark:text-indigo-300">
              {EMAIL}
            </a>
          </div>
          <Waveform />
        </SleeveCard>
      </Reveal>
    </div>
  );
}

/** The amber waveform of the contact section, standing still. */
function Waveform() {
  return (
    <div aria-hidden="true" className="mt-auto flex h-14 items-end gap-[3px] overflow-hidden pt-6">
      {Array.from({ length: 48 }, (_, i) => (
        <span key={i} className="bg-accent w-1 flex-none rounded-t-sm opacity-40" style={{ height: `${28 + 60 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37))}%` }} />
      ))}
    </div>
  );
}
