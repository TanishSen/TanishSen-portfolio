import { CheckIcon, PlayIcon, SquareIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { conditionOf, nameOf } from "@/lib/studio/graph";
import { tell } from "@/lib/studio/playback";
import { questions, type Question } from "@/lib/studio/simulate";
import { cn } from "@/lib/utils";
import { STRIP_HEIGHT } from "./skeleton";
import { useStudio, type Notice } from "./studio-context";

/** The strip under the canvas: what the run does now, the question it waits for, or a message. */
export function StatusBar({ notice }: { notice: Notice | null }) {
  const { graph, player } = useStudio();
  const { playback } = player;
  const open = playback?.phase === "ask" ? questions(graph, playback.run) : [];

  const isPlaying = playback !== null && playback.phase !== "over";

  return (
    // Tall enough for a question, so nothing below it moves while a run is on. Buttons follow the
    // text, because the orb floats over the right side.
    <div
      className={cn(
        STRIP_HEIGHT,
        "relative flex gap-x-5 gap-y-3 border-t border-zinc-200 p-3 text-sm text-zinc-600 max-sm:flex-col sm:items-center dark:border-zinc-800 dark:text-zinc-400",
      )}
    >
      <Button className="min-w-40 self-start" disabled={graph.steps.length === 0} onClick={isPlaying ? player.stop : player.play}>
        {isPlaying ? <SquareIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
        {isPlaying ? "Stop" : playback ? "Play again" : "Play a request"}
      </Button>
      {open.length > 0 ? (
        <Questions open={open} />
      ) : (
        <div className="flex flex-wrap items-center gap-x-2 sm:min-h-11 sm:flex-nowrap">
          <p className="text-pretty max-sm:w-full">
            {playback ? (
              <Now {...tell(graph, playback)} />
            ) : (
              (notice?.text ?? <>Example: “{graph.example || "…"}” This is a simulation. No model is called.</>)
            )}
          </p>
          {!playback && notice && <NoticeButtons notice={notice} />}
        </div>
      )}
      {/* Always in the page, so screen readers hear what appears in it. */}
      <p role={notice?.tone === "error" ? "alert" : "status"} className="sr-only">
        {open.length > 0
          ? open.map(({ step }) => `${nameOf(step)} waits for your answer. `)
          : playback
            ? Object.values(tell(graph, playback)).join(". ")
            : notice?.text}
      </p>
    </div>
  );
}

const Now = ({ title, text }: { title: string; text: string }) => (
  <>
    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{title}.</strong> {text}
  </>
);

function NoticeButtons({ notice }: { notice: Notice }) {
  const { undo, say } = useStudio();
  return (
    <>
      {notice.undo && (
        <Button variant="link" className="px-3 max-sm:-ml-3" onClick={undo}>
          Bring mine back
        </Button>
      )}
      <Button variant="ghost" size="icon" aria-label="Close this message" onClick={() => say(null)}>
        <XIcon aria-hidden="true" />
      </Button>
    </>
  );
}

function Questions({ open }: { open: Question[] }) {
  const { graph, player } = useStudio();
  const counts = player.auto && open.some((q) => q.step.kind !== "human");
  return (
    // The countdown stops while someone is about to answer.
    <div
      onPointerEnter={(e) => e.pointerType === "mouse" && player.hold(true)}
      onPointerLeave={() => player.hold(false)}
      onFocus={() => player.hold(true)}
      onBlur={() => player.hold(false)}
      className="space-y-3"
    >
      {counts && <div data-countdown aria-hidden="true" className="bg-primary absolute inset-x-0 -top-px h-0.5 origin-left dark:bg-indigo-400" />}
      {open.map(({ step, ways }) => (
        <div key={step.id} role="group" aria-label={nameOf(step)} className="flex flex-wrap items-center gap-2">
          <p className="min-w-0 pr-3 max-sm:w-full">
            <Now
              title={nameOf(step)}
              text={step.kind === "human" ? "The run waits for you." : counts ? "Pick a way, or it goes on by itself." : "Pick a way."}
            />
          </p>
          {ways.length === 0 ? (
            <Button onClick={() => player.pick(step.id)}>
              <CheckIcon aria-hidden="true" />
              Approve
            </Button>
          ) : (
            ways.map((line) => (
              <Button key={line.id} variant="outline" className="max-w-full px-4" onClick={() => player.pick(step.id, line.id)}>
                <span className="truncate">{conditionOf(graph, line)}</span>
              </Button>
            ))
          )}
        </div>
      ))}
    </div>
  );
}
