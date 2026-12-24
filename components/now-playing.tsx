"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { NowPlayingResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

const EVERY = 30_000;

/** What I am listening to on Spotify. It asks only while it can be seen. */
export default function NowPlaying() {
  const root = useRef<HTMLDivElement>(null);
  const [song, setSong] = useState<NowPlayingResponse | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const ask = () =>
      fetch("/api/now-playing")
        .then((answer) => (answer.ok ? answer.json() : { isPlaying: false }))
        .catch(() => ({ isPlaying: false }))
        .then(setSong);

    const watch = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (!entry.isIntersecting) return;
        ask();
        timer = setInterval(ask, EVERY);
      },
      { rootMargin: "200px" },
    );
    if (root.current) watch.observe(root.current);
    return () => {
      watch.disconnect();
      clearInterval(timer);
    };
  }, []);

  const on = song?.isPlaying ? song : null;

  return (
    <div ref={root} className="max-w-sm">
      <h3 className="text-lg font-medium text-zinc-900 dark:text-white">Currently Playing</h3>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        Music fuels my creativity and coding sessions. This is what&apos;s playing right now on my Spotify.
      </p>
      <div className="mt-6 flex items-center gap-5">
        {/* The cover, with the record half out of it while a song plays. */}
        <div className="relative size-24 flex-none">
          <div className={cn("vinyl absolute inset-0.5 transition-transform duration-1000 ease-in-out", on && "translate-x-[38%]")}>
            <span className="bg-accent absolute inset-[34%] rounded-full" />
            <span className="absolute inset-[47%] rounded-full bg-zinc-950" />
          </div>
          {on?.albumImageUrl && (
            <Image
              src={on.albumImageUrl}
              alt=""
              width={192}
              height={192}
              className="animate-in fade-in-0 relative size-full rounded-lg object-cover duration-500"
            />
          )}
        </div>
        <div className={cn("min-w-0", on && "pl-9")}>
          {on ? (
            <>
              <a
                href={on.songUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block truncate py-1 font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-white"
              >
                {on.title}
              </a>
              <p className="note truncate">{on.artist}</p>
            </>
          ) : (
            <p className="note">{song ? "Nothing is playing at the moment." : "Looking at the turntable."}</p>
          )}
        </div>
      </div>
    </div>
  );
}
