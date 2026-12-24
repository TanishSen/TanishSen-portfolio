import type { Chapter } from "@/lib/stories/types";
import { cn } from "@/lib/utils";
import { Parts } from "./parts";
import { Picture } from "./picture";
import { VideoFrame } from "./video";

/** One part of a story. One photo or a video stands next to the words, two photos share a row under them. */
export function StoryChapter({ chapter, flip }: { chapter: Chapter; flip?: boolean }) {
  const { id, title, text, photos, video, parts } = chapter;
  const [first, second] = photos;
  const isBeside = photos.length === 1 || video !== undefined;

  return (
    <section id={id} className={cn("grid scroll-mt-28 gap-x-8 gap-y-10", isBeside && "lg:grid-cols-12 lg:items-center")}>
      <div
        className={cn(
          isBeside ? "lg:col-span-5" : "grid gap-x-8 gap-y-5 lg:grid-cols-12 lg:items-end",
          isBeside && (flip ? "lg:order-last lg:pl-6" : "lg:pr-10"),
        )}
      >
        <h2 data-title className={cn("section-heading !text-[clamp(2rem,1.4rem+2.3vw,3.75rem)]", !isBeside && "lg:col-span-6")}>
          {title}
        </h2>
        <div
          data-in
          className={cn(
            "space-y-4 text-lg leading-relaxed text-pretty text-zinc-700 dark:text-zinc-300",
            isBeside ? "mt-6" : "lg:col-span-6",
          )}
        >
          {text.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      {parts && <Parts parts={parts} />}
      {video && <VideoFrame video={video} className="lg:col-span-7" />}
      {isBeside && first && <Picture photo={first} sizes="(min-width: 1024px) 58vw, 100vw" className="lg:col-span-7" />}
      {second && (
        <div className="grid items-start gap-x-8 gap-y-8 md:grid-cols-12">
          <Picture photo={first} sizes="(min-width: 768px) 58vw, 100vw" className="md:col-span-7" />
          <Picture photo={second} sizes="(min-width: 768px) 42vw, 100vw" className="md:col-span-5 md:mt-24" />
        </div>
      )}
    </section>
  );
}
