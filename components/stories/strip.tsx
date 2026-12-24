import Image from "next/image";
import type { Photo } from "@/lib/stories/types";

/** The rest of the camera roll, all at one height, to push or swipe along. */
export function Strip({ photos, label }: { photos: Photo[]; label: string }) {
  return (
    <ul
      aria-label={label}
      // Without a link inside, only this makes it scroll with the arrow keys.
      tabIndex={0}
      className="mx-[calc(50%-50vw)] flex snap-x scroll-px-[clamp(1.25rem,4vw,3.5rem)] gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-4 [scrollbar-width:thin] md:gap-4"
    >
      {photos.map(({ src, alt, width, height }) => (
        <li key={src} className="flex-none snap-start">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={`${Math.round((width / height) * 416)}px`}
            className="h-64 w-auto max-w-none rounded-lg md:h-104"
          />
        </li>
      ))}
    </ul>
  );
}
