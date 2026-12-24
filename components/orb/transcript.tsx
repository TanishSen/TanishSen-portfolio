"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Entry, Reply, Session } from "@/lib/orb/session";
import type { Answer } from "@/lib/orb/types";
import { written } from "@/lib/orb/written";
import { cn } from "@/lib/utils";

const NEAR_BOTTOM = 80;
const FOCUS = "focus-visible:outline-primary dark:focus-visible:outline-indigo-300";

interface Props {
  session: Session;
  onAsk: (question: string) => void;
  onFollowLink: () => void;
}

export function Transcript({ session, onAsk, onFollowLink }: Props) {
  const { entries, phase, voice } = session;
  const box = useRef<HTMLDivElement>(null);
  const scroll = useRef({ top: 0, following: true });
  const last = entries.at(-1);
  const newest = entries.findLast((entry) => entry.from === "visitor")?.id;
  const reply = entries.findLast((entry) => entry.from === "orb");

  // Bring the newest question to the top with its answer below it, but never move a reader who has scrolled up.
  useEffect(() => {
    const element = box.current;
    if (last?.from === "visitor") scroll.current.following = true;
    if (!element) return;
    const follow = (behavior: ScrollBehavior) => {
      const question = element.querySelector("[data-newest]");
      if (!question || !scroll.current.following) return;
      const offset = question.getBoundingClientRect().top - element.getBoundingClientRect().top - 4;
      if (offset > 0) element.scrollTo({ top: element.scrollTop + offset, behavior });
    };
    follow(window.matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "auto");
    // The panel gets small after the answer has come. Before that there may be nothing to scroll.
    let height = element.clientHeight;
    const resized = new ResizeObserver(() => {
      if (element.clientHeight === height) return;
      height = element.clientHeight;
      follow("auto");
    });
    resized.observe(element);
    return () => resized.disconnect();
  }, [last?.id, last?.from]);

  return (
    <div
      ref={box}
      role="log"
      aria-label="Conversation"
      // The voice already says each answer, so a screen reader should not say it again.
      aria-live={voice ? "off" : "polite"}
      tabIndex={0}
      onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
        // Only the reader scrolls up. The page itself only scrolls down.
        if (scrollTop < scroll.current.top) scroll.current.following = false;
        if (scrollHeight - scrollTop - clientHeight < NEAR_BOTTOM) scroll.current.following = true;
        scroll.current.top = scrollTop;
      }}
      className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pt-1 pb-4 text-[0.9375rem] leading-relaxed -outline-offset-2", FOCUS)}
    >
      {entries.map((entry, i) =>
        entry.from === "visitor" ? (
          <Asked key={entry.id} text={entry.text} newest={entry.id === newest} stopped={isUnanswered(entries, i, phase)} />
        ) : (
          <Said key={entry.id} reply={entry} current={entry === last} onFollowLink={onFollowLink} />
        ),
      )}
      {reply && phase !== "thinking" && <FollowUps answer={reply.answer} onAsk={onAsk} />}
    </div>
  );
}

function isUnanswered(entries: Entry[], index: number, phase: Session["phase"]) {
  const next = entries[index + 1];
  return next ? next.from === "visitor" : phase !== "thinking";
}

function Asked({ text, newest, stopped }: { text: string; newest: boolean; stopped: boolean }) {
  return (
    <div data-newest={newest || undefined} className="flex flex-col items-end gap-1">
      <p className="max-w-[85%] rounded-2xl rounded-br-md bg-zinc-100 px-3.5 py-2 break-words text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
        <span className="sr-only">You asked: </span>
        {text}
      </p>
      {stopped && <p className="text-xs text-zinc-600 dark:text-zinc-400">Stopped before the answer</p>}
    </div>
  );
}

interface SaidProps {
  reply: Reply;
  /** Only the newest answer shows how far the voice has come. */
  current: boolean;
  onFollowLink: () => void;
}

function Said({ reply: { answer, said, silent }, current, onFollowLink }: SaidProps) {
  const shown = written(answer.text, said);
  return (
    <div className="space-y-1.5">
      {/* Always the same two pieces of text, so turning the voice off changes nothing for a screen reader. */}
      <p className="break-words text-zinc-900 dark:text-zinc-50">
        <span>{shown.text.slice(0, shown.said)}</span>
        <span className={cn("transition-colors duration-200", current && !silent && "text-zinc-600 dark:text-zinc-400")}>{shown.text.slice(shown.said)}</span>
      </p>
      {answer.source && <Source source={answer.source} onFollow={onFollowLink} />}
    </div>
  );
}

function Source({ source: { label, href }, onFollow }: { source: NonNullable<Answer["source"]>; onFollow: () => void }) {
  const className = cn(
    "text-primary inline-flex min-h-6 items-center gap-1.5 rounded text-sm font-medium underline-offset-4 hover:underline dark:text-indigo-300",
    FOCUS,
  );
  const content = (
    <>
      <BookOpen className="size-3.5 flex-none" aria-hidden="true" />
      <span className="sr-only">Source: </span>
      {label}
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} onClick={onFollow} className={className}>
      {content}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  );
}

function FollowUps({ answer, onAsk }: { answer: Answer; onAsk: (question: string) => void }) {
  if (answer.followUps.length === 0) return null;
  return (
    <ul aria-label="Questions you can ask" className="flex flex-wrap gap-2 pt-1">
      {answer.followUps.slice(0, 3).map((question) => (
        <li key={question}>
          <button
            type="button"
            onClick={() => onAsk(question)}
            className={cn(
              "bg-primary/10 text-primary min-h-11 rounded-full px-4 py-1.5 text-left text-sm font-medium transition-[background-color,scale] duration-200 active:scale-95 [@media(hover:hover)]:min-h-9 dark:bg-indigo-400/10 dark:text-indigo-300 [@media(hover:hover)]:hover:bg-primary/20 dark:[@media(hover:hover)]:hover:bg-indigo-400/20",
              FOCUS,
            )}
          >
            {question}
          </button>
        </li>
      ))}
    </ul>
  );
}
