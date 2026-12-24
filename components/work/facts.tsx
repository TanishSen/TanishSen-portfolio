import { Disc3Icon, ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { NAME } from "@/lib/constants";
import type { Project } from "@/lib/work/types";
import { Tags } from "./tags";

/** What is usually printed on the back of a record: who, when, with what. */
export function Facts({ project }: { project: Project }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="flex items-center gap-2.5 text-xl font-bold text-zinc-900 dark:text-zinc-100">
        <Disc3Icon aria-hidden="true" className="text-primary size-6 dark:text-indigo-300" />
        Liner Notes
      </h2>
      <dl className="mt-5 space-y-5 text-[0.9375rem] leading-relaxed">
        <Fact name="Made by">
          <Link href="/" className="text-primary font-medium hover:underline dark:text-indigo-300">
            {NAME}
          </Link>
        </Fact>
        <Fact name="Year">{project.year}</Fact>
        <Fact name="My part">{project.role}</Fact>
        {project.status && <Fact name="Where it stands">{project.status}</Fact>}
        <Fact name="Built with">
          <div className="mt-2">
            <Tags tags={project.stack} />
          </div>
        </Fact>
        {project.links.length > 0 && (
          <Fact name="Links">
            <ul>
              {project.links.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                    className="text-primary inline-flex min-h-11 items-center gap-1.5 font-medium hover:underline dark:text-indigo-300"
                  >
                    {label}
                    {href.startsWith("http") && <ExternalLinkIcon aria-hidden="true" className="size-3.5 shrink-0" />}
                  </a>
                </li>
              ))}
            </ul>
          </Fact>
        )}
      </dl>
    </div>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold text-zinc-900 dark:text-zinc-100">{name}</dt>
      <dd className="text-zinc-700 dark:text-zinc-300">{children}</dd>
    </div>
  );
}
