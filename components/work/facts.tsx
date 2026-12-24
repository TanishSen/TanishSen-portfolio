import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { NAME } from "@/lib/constants";
import type { Project } from "@/lib/work/types";

/** What is usually printed on the back of a record: who, when, with what. */
export function Facts({ project }: { project: Project }) {
  return (
    <>
      <h2 id="facts" className="title scroll-mt-28">
        Liner Notes
      </h2>
      <dl className="mt-6 text-[0.9375rem] leading-relaxed text-pretty">
        <Fact name="Made by">
          <Link href="/" className="underline underline-offset-4">
            {NAME}
          </Link>
        </Fact>
        <Fact name="Year">{project.year}</Fact>
        <Fact name="My part">{project.role}</Fact>
        {project.status && <Fact name="Where it stands">{project.status}</Fact>}
        <Fact name="Built with">{project.stack.join(", ")}</Fact>
        {project.links.length > 0 && (
          <Fact name="Links">
            <ul>
              {project.links.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(href.startsWith("http") && {
                      target: "_blank",
                      rel: "noopener noreferrer",
                    })}
                    className="link"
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
    </>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="border-t border-zinc-200 py-3.5 dark:border-zinc-800">
      <dt className="font-medium text-zinc-900 dark:text-zinc-100">{name}</dt>
      <dd className="text-zinc-700 dark:text-zinc-300">{children}</dd>
    </div>
  );
}
