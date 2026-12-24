"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { StudioSkeleton } from "./skeleton";

/** The editor needs the browser and is heavy, so only this route loads it, after the text is there. */
export const StudioLoader = dynamic(() => import("./studio").catch(() => ({ default: LoadFailed })), {
  ssr: false,
  loading: () => <StudioSkeleton />,
});

function LoadFailed() {
  return (
    <div role="alert" className="mt-8 rounded-3xl border border-zinc-200 bg-white px-4 py-12 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-zinc-700 dark:text-zinc-300">The editor did not load. Check your connection and reload the page.</p>
      <Button className="mt-4" onClick={() => window.location.reload()}>
        Reload
      </Button>
    </div>
  );
}
