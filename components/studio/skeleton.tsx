import { cn } from "@/lib/utils";

/** Heights that the editor and its placeholder share, so nothing below them jumps. */
export const CANVAS_HEIGHT = "h-[26rem] sm:h-[28rem] lg:h-[34rem]";
export const STRIP_HEIGHT = "min-h-36 sm:min-h-[4.3125rem]";
export const FRAME = "overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

const block = "animate-pulse rounded-full bg-zinc-100 motion-reduce:animate-none dark:bg-zinc-800";

export function StudioSkeleton() {
  return (
    <div data-studio-placeholder role="status" className="mt-8">
      <span className="sr-only">The editor is loading.</span>
      <div className="flex h-24 flex-wrap justify-center gap-2 sm:h-11">
        {["w-44", "w-28", "w-32", "w-28"].map((width, i) => (
          <span key={i} className={cn(block, "h-11", width)} />
        ))}
      </div>
      <div className={cn(FRAME, "mt-6")}>
        <div className="flex h-[4.3125rem] items-center gap-3 border-b border-zinc-200 px-3 dark:border-zinc-800">
          <span className={cn(block, "h-11 w-40")} />
        </div>
        {/* The steps to add take two rows on a tablet. */}
        <div className="h-[7.5625rem] border-b border-zinc-200 max-md:hidden lg:h-[4.3125rem] dark:border-zinc-800" />
        <div className={CANVAS_HEIGHT} />
        <div className={cn(STRIP_HEIGHT, "border-t border-zinc-200 dark:border-zinc-800")} />
        <div className="h-[43.6875rem] border-t border-zinc-200 sm:h-96 lg:hidden dark:border-zinc-800" />
      </div>
    </div>
  );
}
