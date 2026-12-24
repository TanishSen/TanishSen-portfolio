import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/site/page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  alternates: { canonical: null },
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageShell className="flex min-h-[80vh] flex-col items-center justify-center text-center">
      {/* The record from the hero, with nothing on it. */}
      <div aria-hidden="true" className="vinyl grid size-56 place-items-center md:size-72">
        <span className="bg-primary grid size-[46%] place-items-center rounded-full text-3xl font-semibold text-white">404</span>
      </div>
      <h1 className="section-heading mt-10">This Track Is Missing</h1>
      <p className="mt-6 max-w-xl text-lg text-balance text-zinc-700 dark:text-zinc-300">
        There is no page at this address. The link may be old or have a typing mistake.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/work">See my work</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Go to the home page</Link>
        </Button>
      </div>
    </PageShell>
  );
}
