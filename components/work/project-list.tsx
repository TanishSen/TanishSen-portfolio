"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/lib/work/types";
import { cn } from "@/lib/utils";
import { FlowCover } from "./flow-cover";

/** Projects as a list of names. On a wide screen the picture next to it shows the one under the pointer. */
export function ProjectList({ projects }: { projects: Project[] }) {
  const [shown, setShown] = useState(projects[0]?.slug);

  return (
    <div className="mt-10 grid gap-x-8 lg:grid-cols-12">
      <ul className="border-t border-zinc-200 lg:col-span-7 dark:border-zinc-800">
        {projects.map(({ slug, title, tagline, year }) => (
          <li key={slug} data-in className="border-b border-zinc-200 dark:border-zinc-800">
            <Link
              href={`/work/${slug}`}
              onPointerEnter={() => setShown(slug)}
              onFocus={() => setShown(slug)}
              className="group grid items-baseline gap-x-6 gap-y-1 py-6 sm:grid-cols-[minmax(0,1fr)_auto] md:py-7"
            >
              <span className="title transition-transform duration-300 ease-out motion-safe:[@media(hover:hover)]:group-hover:translate-x-3">
                {title}
              </span>
              <span className="note max-sm:order-last">{year}</span>
              <span className="text-zinc-700 dark:text-zinc-300">{tagline}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="relative hidden lg:col-span-5 lg:block">
        <div className="sticky top-28 aspect-[8/5] overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
          {projects.map(({ slug, image, flow }) => (
            <div
              key={slug}
              className={cn(
                "absolute inset-0 transition-[clip-path] ease-out",
                slug === shown ? "z-10 duration-600 [clip-path:inset(0)]" : "delay-600 duration-0 [clip-path:inset(100%_0_0_0)]",
              )}
            >
              {image ? (
                <Image src={image.src} alt="" width={image.width} height={image.height} sizes="540px" className="size-full object-cover" />
              ) : (
                <FlowCover flow={flow} className="size-full" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
