import Image from "next/image";
import type { Photo } from "@/lib/stories/types";
import { cn } from "@/lib/utils";

interface Props {
  photo: Photo;
  sizes: string;
  className?: string;
  /** For the picture inside the frame: another shape, or another part of the photo. */
  crop?: string;
  priority?: boolean;
}

/** A photo that opens from its lower edge when it comes into view, with its caption under it. */
export function Picture({ photo, sizes, className, crop, priority }: Props) {
  const { src, alt, width, height, caption } = photo;
  return (
    <figure className={className}>
      <div data-open={priority ? undefined : true} className="overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          className={cn("w-full object-cover", crop)}
        />
      </div>
      {caption && <figcaption className="note mt-3 max-w-prose text-pretty">{caption}</figcaption>}
    </figure>
  );
}
