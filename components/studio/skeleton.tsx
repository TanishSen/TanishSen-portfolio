import { cn } from "@/lib/utils";

/** Heights that the editor and its placeholder share, so nothing below them jumps. */
export const CANVAS_HEIGHT = "h-[30rem] sm:h-[34rem] lg:h-[clamp(32rem,calc(100svh-19.5rem),52rem)]";
export const STRIP_HEIGHT = "min-h-44 sm:min-h-[4.3125rem]";
export const FRAME = "overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

const block = "animate-pulse rounded-xl bg-zinc-100 motion-reduce:animate-none dark:bg-zinc-800";

export function StudioSkeleton() {
  return (
    <div data-studio-placeholder role="status" className="mt-6">
      <span className="sr-only">The editor is loading.</span>
      <div className={FRAME}>
        <div className="flex h-[3.8125rem] items-center gap-2 overflow-hidden border-b border-zinc-200 p-2 dark:border-zinc-800">
          {["w-44", "w-28", "w-32", "w-28"].map((width, i) => (
            <span key={i} className={cn(block, "h-11 flex-none", width)} />
          ))}
        </div>
        <div className={CANVAS_HEIGHT} />
        <div className={cn(STRIP_HEIGHT, "border-t border-zinc-200 p-3 dark:border-zinc-800")}>
          <span className={cn(block, "block h-11 w-40 rounded-full")} />
        </div>
        <div className="h-[43.6875rem] border-t border-zinc-200 sm:h-96 lg:hidden dark:border-zinc-800" />
      </div>
    </div>
  );
}
