import { useEffect, useRef } from "react";
import { KindIcon } from "@/components/flow/kind";
import { tell } from "@/lib/studio/playback";
import { Quiet } from "./field";
import { useStudio } from "./studio-context";
import { Toggle } from "./toggle";

/** What each step did, in order. */
export function RunLog() {
  const { graph, player } = useStudio();
  const { playback, auto, setAuto } = player;
  const list = useRef<HTMLOListElement>(null);
  const entries = playback?.run.log ?? [];

  // Keeps the newest line in sight inside the list, without moving the page.
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [entries.length]);

  return (
    <div className="space-y-4">
      <Quiet>
        Someone asks: “{graph.example || "…"}” The run is a simulation in your browser. It shows the order of the steps, not real answers.
      </Quiet>
      <Toggle label="Routers go on by themselves after 5 seconds" checked={auto} onChange={setAuto} />
      {entries.length > 0 && (
        <ol ref={list} tabIndex={0} aria-label="Log of the run" className="max-h-80 space-y-3 overflow-y-auto rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          {entries.map((entry, i) => (
            <li key={i} className="flex gap-3">
              <KindIcon kind={entry.kind} className="size-8" />
              <p className="min-w-0 text-sm text-zinc-600 dark:text-zinc-400">
                <strong className="block font-semibold break-words text-zinc-900 dark:text-zinc-100">{entry.name}</strong>
                <span className="break-words">{entry.text}</span>
              </p>
            </li>
          ))}
          {playback?.phase === "over" && (
            <li className="border-t border-zinc-200 pt-3 text-sm text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              {tell(graph, playback).title}. {tell(graph, playback).text}
            </li>
          )}
        </ol>
      )}
    </div>
  );
}
