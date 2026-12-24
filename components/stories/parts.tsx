import Image from "next/image";
import type { Chapter } from "@/lib/stories/types";

/** The photo is a drawing on flat gray, so the panel goes on in the same gray, in both themes. */
const GROUND = "#e7e7e7";

/** The device taken apart. On a wide screen a line runs from each part to its name, on a phone the names stand below. */
export function Parts({ parts }: { parts: NonNullable<Chapter["parts"]> }) {
  const { photo, list } = parts;
  return (
    <figure data-in className="overflow-hidden rounded-lg text-zinc-900" style={{ background: GROUND }}>
      <div className="relative md:h-[clamp(26rem,48vw,42rem)]">
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes="(min-width: 768px) 70vw, 130vw"
          className="aspect-square w-full object-cover md:absolute md:inset-y-0 md:left-0 md:aspect-auto md:h-full md:w-[62%]"
        />
        <ol className="grid gap-5 px-6 pb-8 md:contents">
          {list.map(({ name, text, at }) => (
            <li
              key={name}
              style={{ "--at": `${at * 100}%` } as React.CSSProperties}
              className="md:absolute md:top-(--at) md:right-0 md:left-[43%] md:flex md:-translate-y-1/2 md:items-center md:gap-4 md:pr-8 lg:pr-14"
            >
              <span aria-hidden="true" className="hidden h-px flex-1 bg-zinc-500 md:block">
                <span className="block size-[7px] -translate-y-[3px] rounded-full bg-zinc-900" />
              </span>
              <span className="md:w-[min(19rem,48%)]">
                <span className="block font-semibold tracking-[-0.02em]">{name}</span>
                <span className="block text-sm text-pretty text-zinc-700">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
