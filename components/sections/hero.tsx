import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Record } from "@/components/record/record";
import { Button } from "@/components/ui/button";
import { GITHUB_URL, LINKEDIN_URL } from "@/lib/constants";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export function HeroSection() {
  return (
    <div className="wrap relative grid content-start gap-x-8 overflow-x-clip pt-[5.5rem] pb-10 [@media(min-width:1024px)_and_(orientation:landscape)]:min-h-svh lg:grid-cols-12 lg:pt-[clamp(5.25rem,11svh,8rem)] lg:pb-8">
      <h1 className="display relative -ml-[0.045em] lg:col-span-12">
        <Line i={0}>Canvas</Line> <Line i={1}>Meets</Line>{" "}
        <Line i={2} last>
          Code
        </Line>
      </h1>

      <div className="relative z-10 mt-7 flex flex-col justify-end lg:col-span-5 lg:mt-6 lg:pb-3">
        <p className="font-voice text-[clamp(1.35rem,1.1rem+0.85vw,1.875rem)] leading-snug tracking-normal text-zinc-800 dark:text-zinc-100">
          <span className="appear block" style={step(5)}>
            Tried one thing, then tried some more...
          </span>
          <span className="appear block" style={step(7)}>
            Now I make cool stuff you won’t ignore...
          </span>
        </p>
        <p className="appear mt-4 lg:mt-5 max-w-[34rem] text-lg text-pretty text-zinc-700 dark:text-zinc-300" style={step(9)}>
          I&apos;m Tanish Sen, a full stack and AI engineer at Rezolve Ai. I build AI agents, and the web and voice apps people use them
          through.
        </p>
        <div className="appear mt-6 flex flex-wrap items-center lg:mt-7 gap-3" style={step(11)}>
          <Button asChild size="lg">
            <a href="#projects">View Projects</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#contact">Contact Me</a>
          </Button>
          <p className="flex gap-5 sm:ml-3">
            <a href={GITHUB_URL} target="_blank" rel="me noopener noreferrer" className="link">
              GitHub
            </a>
            <a href={LINKEDIN_URL} target="_blank" rel="me noopener noreferrer" className="link">
              LinkedIn
            </a>
          </p>
        </div>
      </div>

      <div
        data-drift
        className="-mr-[10vw] ml-auto w-[88vw] max-w-[40rem] max-lg:mt-12 lg:-mt-[min(12.4vw,12.2rem,19.6svh)] lg:mr-0 lg:w-auto lg:justify-self-end lg:col-span-7"
      >
        <Record className="lg:w-[min(43vw,44rem,calc(100svh-min(12.4vw,12.5rem,19.6svh)-clamp(5.25rem,11svh,8rem)-2rem))]">
          <Image
            src="/photo.jpeg"
            alt="Tanish Sen"
            width={400}
            height={400}
            priority
            draggable={false}
            className="size-full object-cover"
          />
        </Record>
      </div>
    </div>
  );
}

/** One word of the title, rising out of the line it stands on. */
function Line({ children, i, last }: { children: ReactNode; i: number; last?: boolean }) {
  return (
    <span
      className={last ? "block overflow-clip pb-[0.06em]" : "-mr-[0.06em] inline-block overflow-clip pr-[0.06em] align-top max-lg:block"}
    >
      <span className="rise block" style={step(i)}>
        {children}
      </span>
    </span>
  );
}
