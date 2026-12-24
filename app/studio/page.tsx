// The styles come with the page, so the canvas is never shown without them.
import "@xyflow/react/dist/base.css";
import "@/components/studio/studio.css";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/site/json-ld";
import { PageShell } from "@/components/site/page-shell";
import { StudioLoader } from "@/components/studio/loader";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import { agentProjects } from "@/lib/work/projects";

export const metadata: Metadata = pageMetadata({
  title: "Agent studio: draw an AI agent and export LangGraph Python",
  description:
    "A flow editor by Tanish Sen. Open one of my agent graphs or start empty, connect the steps, play a request through them and download the graph as LangGraph Python that runs.",
  path: "/studio",
  ownImage: true,
});

export default function StudioPage() {
  return (
    <PageShell className="max-w-[1600px] pt-28 max-sm:px-3">
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Studio" }])} />

      <header className="appear grid gap-x-8 gap-y-5 lg:grid-cols-12 lg:items-end">
        <h1 className="section-heading lg:col-span-7">Compose an Agent</h1>
        <p className="text-lg text-pretty text-zinc-700 lg:col-span-5 dark:text-zinc-300">
          Open one of the agents I built, or start empty. Connect the steps, play a request through them, and take the graph home as
          LangGraph Python that runs.
        </p>
      </header>

      <noscript>
        {/* The placeholder for the editor would never go away without JavaScript. */}
        <style>{"[data-studio-placeholder]{display:none}"}</style>
        <p className="mt-8 max-w-2xl text-zinc-700 dark:text-zinc-300">
          The editor needs JavaScript. You can see the same graphs on the project pages:{" "}
          {agentProjects.map((p, i) => (
            <span key={p.slug}>
              {i > 0 && ", "}
              <Link href={`/work/${p.slug}`} className="text-primary underline dark:text-indigo-300">
                {p.title}
              </Link>
            </span>
          ))}
          .
        </p>
      </noscript>

      <StudioLoader />
    </PageShell>
  );
}
