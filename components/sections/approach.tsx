import { SHAPES, toPath } from "@/lib/approach/line";
import { approach } from "@/lib/content";

const LINE = "fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round]";

export function ApproachSection() {
  const drawings = SHAPES.map(toPath);
  return (
    <div className="wrap grid gap-x-8 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <div className="lg:sticky lg:top-24">
          <h2 data-title className="section-heading max-w-[10ch]">
            From Rough Take to Record
          </h2>
          {/* One line for all four steps. Without motion it is the finished record. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            className="mt-6 hidden w-full max-w-[min(32rem,calc(100svh-22rem))] text-zinc-900 lg:block dark:text-zinc-100"
          >
            <path data-line d={drawings[drawings.length - 1]} className={LINE} strokeWidth="1.75" />
            <circle data-spindle cx="200" cy="200" r="7" className="fill-accent" />
          </svg>
        </div>
      </div>

      <ol className="mt-14 space-y-16 lg:col-span-5 lg:col-start-8 lg:mt-0 lg:space-y-0">
        {approach.map(({ title, text }, i) => (
          <li key={title} data-step className="lg:flex lg:min-h-[62svh] lg:flex-col lg:justify-center">
            <svg aria-hidden="true" viewBox="20 30 360 345" className="mb-7 w-44 text-zinc-900 lg:hidden dark:text-zinc-100">
              <path data-sketch d={drawings[i]} className={LINE} strokeWidth="2.5" />
              {i === drawings.length - 1 && <circle cx="200" cy="200" r="8" className="fill-accent" />}
            </svg>
            <h3 className="title">{title}</h3>
            <p className="mt-3 max-w-md text-lg text-pretty text-zinc-700 dark:text-zinc-300">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
