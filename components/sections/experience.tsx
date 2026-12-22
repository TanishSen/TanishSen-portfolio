import { Timeline } from "@/components/ui/timeline";
import { jobs } from "@/lib/content";

export function ExperienceSection() {
  const entries = jobs.map((job) => ({
    title: job.period,
    tags: job.tags,
    content: (
      <div>
        <h3 className="mb-1 flex flex-col text-2xl font-medium text-zinc-800 md:flex-row md:items-baseline md:gap-2 dark:text-zinc-200">
          {job.role}
          <span className="text-base font-light text-zinc-500 md:text-lg dark:text-zinc-400">
            {job.kind}
          </span>
        </h3>
        <p className="text-secondary mb-3 text-lg dark:text-indigo-300">{job.company}</p>
        <ul className="space-y-3">
          {job.points.map((point) => (
            <li key={point} className="flex items-start gap-2">
              <span className="bg-secondary mt-2 h-2 w-2 flex-none" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    ),
  }));

  return (
    <div className="py-16">
      <Timeline data={entries} />
    </div>
  );
}
