import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Inputs in the studio: 44px high, with a border and a focus ring that can be seen in both themes. */
export const FIELD =
  "h-11 border-zinc-500/80 dark:border-zinc-500 focus-visible:border-primary dark:focus-visible:border-indigo-300 dark:focus-visible:ring-indigo-300/40";

/** A menu that stands out from the card it opens on. */
export const MENU = "max-h-72 rounded-xl border-zinc-300 shadow-lg dark:border-zinc-600";

/** The shared menu item lights up in amber. A list this close to the canvas stays quiet. */
export const OPTION =
  "min-h-11 rounded-md focus:bg-zinc-100 focus:text-zinc-900 dark:focus:bg-zinc-800 dark:focus:text-zinc-100";

/** Tabs that are 44px high, with a chosen tab that stands out on the dark cards too. */
export const TABS = "rounded-xl group-data-[orientation=horizontal]/tabs:h-[3.125rem]";
export const TAB =
  "h-11 rounded-lg px-2 text-zinc-700 dark:text-zinc-300 data-[state=active]:text-zinc-900 dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-zinc-700 dark:data-[state=active]:text-white";

export function Field({ label, htmlFor, className, children }: { label: string; htmlFor: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Quiet({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("text-sm text-pretty text-zinc-600 dark:text-zinc-400", className)}>{children}</p>;
}
