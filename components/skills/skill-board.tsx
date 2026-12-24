"use client";

import Link from "next/link";
import { useState } from "react";
import type { Use } from "@/lib/skills";
import { cn } from "@/lib/utils";

interface Group {
  name: string;
  skills: { name: string; uses: Use[] }[];
}

/** Every tool by kind. Picking one shows where I used it, for the ones a job or a project names. */
export function SkillBoard({ groups }: { groups: Group[] }) {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <dl className="mt-16 md:mt-24">
      {groups.map(({ name, skills }, group) => {
        const open = skills.find((s) => s.name === picked);
        return (
          <div
            key={name}
            data-in
            className="grid gap-x-8 gap-y-3 border-t border-zinc-200 py-7 md:py-9 lg:grid-cols-12 dark:border-zinc-800"
          >
            <dt className="pt-1.5 font-medium text-zinc-900 lg:col-span-3 dark:text-white">{name}</dt>
            <dd className="lg:col-span-9">
              <ul className="-mx-2 flex flex-wrap gap-x-3 text-[clamp(1.375rem,1.15rem+1vw,2.125rem)] leading-tight font-medium tracking-[-0.035em]">
                {skills.map(({ name: skill, uses }) => (
                  <li key={skill}>
                    {uses.length > 0 ? (
                      <button
                        type="button"
                        aria-pressed={picked === skill}
                        aria-controls={`uses-${group}`}
                        onClick={() => setPicked(skill)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(skill)}
                        className={cn(
                          "min-h-11 cursor-pointer rounded-md px-2 text-left transition-colors duration-200",
                          picked === skill
                            ? "bg-primary text-white"
                            : "text-zinc-900 decoration-zinc-300 decoration-1 underline-offset-[0.24em] [text-decoration-line:underline] dark:text-zinc-100 dark:decoration-zinc-700",
                        )}
                      >
                        {skill}
                      </button>
                    ) : (
                      <span className="flex min-h-11 items-center px-2 text-zinc-900 dark:text-zinc-100">{skill}</span>
                    )}
                  </li>
                ))}
              </ul>
              {/* It keeps its line, so nothing under it moves. */}
              <p id={`uses-${group}`} aria-live="polite" className="note mt-2 min-h-11 content-center">
                {open && (
                  <span className="animate-in fade-in-0 duration-200 motion-reduce:animate-none" key={open.name}>
                    {open.name} in{" "}
                    {open.uses.map(({ label, href }, i) => (
                      <span key={label}>
                        {i > 0 && (i === open.uses.length - 1 ? " and " : ", ")}
                        <Link
                          href={href}
                          className="inline-block py-2 font-medium text-zinc-900 underline underline-offset-4 dark:text-white"
                        >
                          {label}
                        </Link>
                      </span>
                    ))}
                  </span>
                )}
              </p>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
