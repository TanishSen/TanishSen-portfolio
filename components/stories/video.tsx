"use client";

import { PlayIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Video } from "@/lib/stories/types";

/** A video on YouTube. Nothing is asked from there before the press, so the page stays light and nobody is counted. */
export function VideoFrame({ video, className }: { video: Video; className?: string }) {
  const { id, title, length, picture } = video;
  const isTall = picture.height > picture.width;
  const [on, setOn] = useState(false);
  return (
    <figure className={className}>
      <div data-open className="relative aspect-video overflow-hidden rounded-lg bg-[#f6f5f8]">
        {on ? (
          <iframe
            // The link that had the focus is gone.
            ref={(frame) => frame?.focus()}
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <a
            href={`https://youtu.be/${id}`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              setOn(true);
            }}
            aria-label={`Play the video: ${title}, ${length}`}
            className="group absolute inset-0 flex flex-col justify-between rounded-lg p-5 text-zinc-900 -outline-offset-4 sm:p-8"
          >
            <Image
              src={picture.src}
              alt=""
              width={picture.width}
              height={picture.height}
              className={isTall ? "absolute top-[8%] right-[9%] h-[84%] w-auto" : "absolute top-0 right-[5%] w-[56%]"}
            />
            <span className="relative grid size-14 place-items-center rounded-full bg-zinc-900 text-white transition-[scale] duration-200 ease-out group-active:scale-95 sm:size-18 motion-safe:[@media(hover:hover)]:group-hover:scale-105">
              <PlayIcon aria-hidden="true" className="ml-0.5 size-5 fill-current sm:size-6" />
            </span>
            <span className="relative">
              <span className="title block max-w-[9ch] !text-zinc-900">{title}</span>
              <span className="mt-1 block text-lg text-zinc-600 tabular-nums">{length}</span>
            </span>
          </a>
        )}
      </div>
      <figcaption className="note mt-3">Plays from YouTube.</figcaption>
    </figure>
  );
}
