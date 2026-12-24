import NowPlaying from "@/components/now-playing";

export function AboutSection() {
  return (
    <div className="wrap">
      <h2 data-title className="section-heading max-w-[12ch]">
        The Design Behind the Dev
      </h2>

      <div className="mt-14 grid gap-x-8 gap-y-14 md:mt-24 lg:grid-cols-12">
        <aside data-in aria-label="Currently playing" className="order-last self-end lg:order-none lg:col-span-4 lg:pr-8">
          <NowPlaying />
        </aside>

        <div className="lg:col-span-8">
          <p
            data-fill
            className="text-[clamp(1.625rem,1.2rem+1.75vw,2.75rem)] leading-[1.16] tracking-[-0.035em] text-pretty text-zinc-900 dark:text-white"
          >
            I started out in design, so I still care how every screen looks and feels. Now I build AI agents, and the products around them.
          </p>
          <div className="mt-12 grid gap-x-10 gap-y-6 text-[1.0625rem] leading-relaxed text-pretty text-zinc-700 sm:grid-cols-2 md:mt-16 dark:text-zinc-300">
            <p data-in>
              At Rezolve Ai I built a deep research agent with LangGraph, LangChain and Deep Agents that checks each cited claim against its
              source. I also work on voice agents, their prompts and the front ends people use them through. Before that I built full-stack
              products at SceneCoding with React, NestJS and PostgreSQL, and interned as a React and frontend developer at Celebal
              Technologies and Carbon Crunch.
            </p>
            <p data-in>
              In my own time I build things end to end: BackPAC, a travel planner you talk to; Carsgoo, a car rental platform with its own
              API; a pathfinding visualizer with a Java backend; and open-source tools for AI agents. Outside of tech, I draw inspiration
              from music, thought-provoking films and design communities.
            </p>
          </div>
        </div>
      </div>

      <figure className="mt-28 md:mt-44 lg:ml-[16.66%]">
        <figcaption data-in className="text-lg font-medium text-zinc-900 dark:text-white">
          My Philosophy
        </figcaption>
        <blockquote
          data-fill
          className="font-voice mt-5 text-[clamp(1.75rem,1.15rem+2.6vw,3.5rem)] leading-[1.14] tracking-[-0.015em] text-pretty text-zinc-900 dark:text-white"
        >
          I believe impactful digital products are like immersive symphonies. They blend structure, creativity and emotion. Every line of
          code is an instrument, and every interaction a note.
        </blockquote>
        <p data-in className="mt-8 max-w-xl text-[1.0625rem] leading-relaxed text-pretty text-zinc-700 dark:text-zinc-300">
          Whether it&apos;s a web app, an API or a voice agent, I want it to be fast, dependable and a pleasure to use.
        </p>
      </figure>
    </div>
  );
}
