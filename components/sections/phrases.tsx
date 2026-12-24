const PHRASES = [
  "Clean code, messy desk",
  "Pushing pixels and commits",
  "Fonts, functions and fire vibes",
  "Flexboxing my way through life",
  "Grid lines and good times",
  "APIs that keep time",
  "Voice agents, live",
  "Wireframes to wow",
  "TypeScript top to bottom",
  "Programming in harmony",
  "Full stack melodies",
];

/** One line of words that moves with the page. */
export function Phrases() {
  return (
    <div className="relative z-10 overflow-x-clip border-y bg-white border-zinc-200 py-7 md:py-9 dark:border-zinc-800 dark:bg-zinc-950">
      <p
        data-phrases
        className="flex w-max items-center text-[clamp(1.75rem,1.2rem+2.3vw,3.25rem)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap text-zinc-900 dark:text-zinc-100"
      >
        {PHRASES.map((phrase) => (
          <span key={phrase} className="flex items-center">
            {phrase}
            <span aria-hidden="true" className="mx-[0.7em] grid size-[0.42em] place-items-center rounded-full bg-zinc-300 dark:bg-zinc-700">
              <span className="size-[0.12em] rounded-full bg-white dark:bg-zinc-950" />
            </span>
          </span>
        ))}
      </p>
    </div>
  );
}
