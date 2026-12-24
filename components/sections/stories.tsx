import Link from "next/link";
import { StoryCards } from "@/components/stories/card";
import { StoryFeature } from "@/components/stories/feature";
import { Button } from "@/components/ui/button";
import { stories } from "@/lib/stories";

export function StoriesSection() {
  const [first, ...others] = stories;
  return (
    <div className="wrap">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-20">
        <h2 data-title className="section-heading">
          Recorded Live
        </h2>
        <div data-in className="max-w-md">
          <p className="text-lg text-pretty text-zinc-700 dark:text-zinc-300">
            Hackathons, night trains and the people I build with. The stories behind the work, with the photos.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link href="/stories">Everything about me</Link>
          </Button>
        </div>
      </div>
      <StoryFeature story={first} />
      <StoryCards stories={others} className="mt-24 md:mt-36" />
    </div>
  );
}
