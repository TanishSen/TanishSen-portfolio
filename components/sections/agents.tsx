import Link from "next/link";
import { AgentTabs } from "@/components/agents/agent-tabs";

export function AgentsSection() {
  return (
    <div className="wrap">
      <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12">
        <h2 data-title className="section-heading lg:col-span-6">
          Agents in Concert
        </h2>
        <div data-in className="lg:col-span-5 lg:col-start-8 lg:pt-3">
          <p className="lede">Pick an agent and play a request to see what each step does.</p>
          <p className="mt-3 text-pretty text-zinc-700 dark:text-zinc-300">
            You can take any of these graphs apart in the studio, or draw your own and take it home as Python.
          </p>
          <Link href="/studio" className="link mt-2">
            Open the studio
          </Link>
        </div>
      </div>

      {/* No entrance here: the graph inside draws itself, and it has to stay visible without scripts. */}
      <div className="mt-14 md:mt-20">
        <AgentTabs />
      </div>
    </div>
  );
}
