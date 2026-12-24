"use client";

import { Volume2, VolumeX, X } from "lucide-react";
import { AnimatePresence, motion, useDragControls, useIsPresent, useReducedMotion, type PanInfo } from "motion/react";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { MicProblem } from "@/lib/orb/listen";
import { isUnfinished, type Phase, type Session } from "@/lib/orb/session";
import { cn } from "@/lib/utils";
import { AskForm } from "./ask-form";
import { Ball } from "./ball";
import { canListen, canSpeak, hearAgain, session, setVoice } from "./live";
import { Transcript } from "./transcript";
import { useCover } from "./use-cover";
import { useGuide } from "./use-guide";
import { useMedia } from "./use-media";
import { useRoom } from "./use-room";

export { session } from "./live";

const FOCUS = "focus-visible:outline-primary dark:focus-visible:outline-indigo-300";
const EASE_OUT = [0.23, 1, 0.32, 1];
const EASE_SHEET = [0.32, 0.72, 0, 1];

const STATE: Record<Phase, string> = {
  closed: "Ready",
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

const PROBLEM: Record<MicProblem, string> = {
  blocked: "The microphone is blocked for this site. Allow it in your browser settings, or type your question.",
  missing: "I could not find a microphone. You can type your question.",
  silent: "I did not hear anything. Press the microphone to try again, or type your question.",
  failed: "This browser could not turn your speech into text. You can type your question.",
};

const FINE_PRINT = [
  "Answers can come from Claude, an AI, which then gets your question.",
  canSpeak && "The voice is made by a computer.",
  canListen && "If you use the microphone, I listen again after each answer, and your browser may send the audio to its maker's servers.",
]
  .filter(Boolean)
  .join(" ");

export function OrbPanel({ open }: { open: boolean }) {
  const phone = useMedia("(max-width: 639px)");
  const state = useSyncExternalStore(session.subscribe, session.get, session.get);
  // A small panel leaves room for what the orb has just opened.
  const aside = state.entries.findLast((entry) => entry.from === "orb")?.answer.show !== undefined;
  const covers = phone && !aside;
  useGuide(state);
  useCover(open && covers);

  // Never modal: changing that would build the panel anew in the middle of an answer. See use-cover.ts.
  return (
    <Dialog.Root open={open} modal={false} onOpenChange={(next) => !next && session.close()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal key="panel" forceMount>
            {phone && (
              <motion.div
                data-orb-cover=""
                aria-hidden="true"
                onClick={session.close}
                className={cn(
                  "fixed inset-0 z-[60] touch-none transition-colors duration-300",
                  aside ? "pointer-events-none bg-transparent" : "bg-black/50",
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.25 } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              />
            )}
            <Panel phone={phone} aside={aside} state={state} />
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function Panel({ phone, aside, state }: { phone: boolean; aside: boolean; state: Session }) {
  const { phase, voice, problem, entries, heard } = state;
  const panel = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const drag = useDragControls();
  const still = useReducedMotion();
  const present = useIsPresent();
  useRoom(panel, aside);

  // Opened again while it was still closing: the dialog sees no new opening then, so it moves no focus.
  useEffect(() => {
    if (present && !panel.current?.contains(document.activeElement)) focusStart();
  }, [present]);

  const last = entries.at(-1);
  const busy = phase === "listening" || phase === "thinking" || phase === "speaking";
  const canRepeat = canSpeak && last?.from === "orb";

  /** On a touch screen the field would open the keyboard over the conversation. */
  function focusStart() {
    (canHover() ? field : panel).current?.focus({ preventScroll: true });
  }

  function ask(question: string) {
    session.ask(question);
    // The button that was pressed goes away with the old answer.
    if (document.activeElement !== field.current) focusStart();
  }

  return (
    <Dialog.Content
      asChild
      forceMount
      aria-describedby={undefined}
      aria-modal={(phone && !aside) || undefined}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        focusStart();
      }}
      // The corner button takes the focus back itself, without waiting for the closing motion.
      onCloseAutoFocus={(event) => event.preventDefault()}
      // The page stays in use next to a small panel. On a phone a tap on the cover closes a large one.
      onInteractOutside={(event) => event.preventDefault()}
    >
      <motion.div
        ref={panel}
        data-orb-panel=""
        data-aside={aside || undefined}
        tabIndex={-1}
        className={cn(
          "group/panel fixed z-[60] flex font-[family-name:var(--font-geist)] flex-col overflow-hidden border border-zinc-200 bg-white text-zinc-900 shadow-2xl outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100",
          "inset-x-0 bottom-[var(--covered,0px)] h-[min(42rem,calc(var(--room,100dvh)-2.5rem))] rounded-t-3xl border-b-0 pb-[max(env(safe-area-inset-bottom),0.75rem)] data-compact:not-data-aside:h-[calc(var(--room,100dvh)-0.5rem)]",
          "sm:inset-x-auto sm:right-5 sm:bg-white/95 sm:backdrop-blur-md sm:dark:bg-zinc-900/95 sm:bottom-[calc(1.25rem+var(--covered,0px))] sm:h-[min(40rem,calc(var(--room,100dvh)-2.5rem))] sm:w-[23.75rem] sm:origin-[calc(100%-1.75rem)_calc(100%-1.75rem)] sm:rounded-3xl sm:border-b sm:pb-3 sm:data-compact:not-data-aside:h-[calc(var(--room,100dvh)-2.5rem)]",
          "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] data-aside:h-[min(20rem,calc(var(--room,100dvh)-0.5rem))] data-aside:transition-[height] motion-reduce:transition-none sm:transition-[height] sm:data-aside:h-[min(21rem,calc(var(--room,100dvh)-2.5rem))]",
        )}
        {...(still ? FADE : phone ? SHEET : CARD)}
        drag={phone ? "y" : false}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 1 }}
        onDragEnd={(_: unknown, { offset, velocity }: PanInfo) => {
          if (offset.y > 140 || velocity.y > 500) session.close();
        }}
      >
        <header
          className="relative flex flex-none items-center gap-1 pt-2 pr-2 pl-5 max-sm:touch-none max-sm:pt-4"
          onPointerDown={(event) => phone && drag.start(event)}
        >
          <span aria-hidden="true" className="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-zinc-300 sm:hidden dark:bg-zinc-700" />
          <Dialog.Title className="flex-1 text-base font-bold">Tanish&apos;s assistant</Dialog.Title>
          {canSpeak && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Mute the voice"
              aria-pressed={!voice}
              title={voice ? "Mute the voice" : "Turn the voice on"}
              onClick={() => setVoice(!voice)}
              className={FOCUS}
            >
              {voice ? <Volume2 /> : <VolumeX />}
            </Button>
          )}
          <Dialog.Close asChild>
            <Button variant="ghost" size="icon" aria-label="Close" title="Close" className={FOCUS}>
              <X />
            </Button>
          </Dialog.Close>
        </header>

        <div className="relative z-10 flex flex-none flex-col items-center gap-6 pt-4 pb-4 group-data-compact/panel:flex-row group-data-compact/panel:px-6 group-data-compact/panel:py-2">
          <button
            type="button"
            aria-label={busy ? "Stop" : "Read the last answer out loud"}
            aria-disabled={!busy && !canRepeat}
            onClick={busy ? session.stop : hearAgain}
            className={cn("relative size-32 flex-none touch-none rounded-full outline-offset-8 group-data-compact/panel:size-12", FOCUS)}
          >
            <Ball live={present} mood={phase === "closed" ? "idle" : phase} className="size-full" />
          </button>
          <div className="relative z-10 text-center group-data-compact/panel:text-left">
            <p role="status" className="text-sm font-semibold">
              {STATE[phase]}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{hintFor(state)}</p>
          </div>
        </div>

        <Transcript session={state} onAsk={ask} onFollowLink={() => phone && session.close()} />
        <p role="status" className="sr-only">
          {last?.from === "orb" && last.silent === "broken" && last.answer.text}
        </p>

        <div className="flex-none space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <p role="status" className="px-5 text-sm text-zinc-800 empty:hidden dark:text-zinc-200">
            {problem && PROBLEM[problem]}
          </p>
          <AskForm
            field={field}
            listening={phase === "listening"}
            heard={heard}
            onAsk={ask}
            onType={session.stop}
            onListen={canListen ? () => (phase === "listening" ? finishListening(heard) : session.listen()) : undefined}
          />
          <div className="px-5 text-xs text-zinc-600 dark:text-zinc-400">
            <p className="group-data-tight/panel:hidden">{FINE_PRINT}</p>
            <p className="hidden group-data-tight/panel:block">
              Questions may go to Claude, an AI.{canListen && " Microphone audio may go to your browser's maker."}
            </p>
          </div>
        </div>
      </motion.div>
    </Dialog.Content>
  );
}

const CARD = {
  initial: { opacity: 0, y: 16, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.26, ease: EASE_OUT } },
  exit: { opacity: 0, y: 8, scale: 0.97, transition: { duration: 0.16, ease: EASE_OUT } },
};

const SHEET = {
  initial: { y: "100%" },
  animate: { y: 0, transition: { duration: 0.4, ease: EASE_SHEET } },
  exit: { y: "100%", transition: { duration: 0.25, ease: EASE_SHEET } },
};

const FADE = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

function hintFor({ phase, voice, entries }: Session) {
  const last = entries.at(-1);
  if (phase === "listening") return "Say your question, then pause";
  if (phase === "thinking" || phase === "speaking") return "Press the orb to stop";
  if (!canSpeak || last?.from !== "orb") return "Ask me something below";
  if (last.silent === "broken") return "I got no voice from your browser, so I write";
  if (!voice) return "The voice is off. Press the orb to hear me";
  return isUnfinished(last) ? "Press the orb to hear the rest" : "Press the orb to hear that again";
}

/** A second press on the microphone sends what was said so far. */
function finishListening(heard: string) {
  if (heard) session.ask(heard);
  else session.stop();
}

function canHover() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}
