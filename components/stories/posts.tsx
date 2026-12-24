import type { Post } from "@/lib/stories/types";
import { cn } from "@/lib/utils";

/** What the companies wrote. The first one is the larger one. */
export function Posts({ posts, className }: { posts: Post[]; className?: string }) {
  return (
    <div className={cn("grid gap-x-8 gap-y-14 lg:grid-cols-12", className)}>
      {posts.map((post, i) => (
        <Words key={post.by} post={post} lead={i === 0} className={i === 0 ? "lg:col-span-7" : "lg:col-span-5 lg:self-end"} />
      ))}
    </div>
  );
}

export function Words({ post, lead, className }: { post: Post; lead?: boolean; className?: string }) {
  const { by, who, quote, where, href } = post;
  return (
    <figure data-in className={cn("border-t-2 border-zinc-900 pt-6 dark:border-zinc-100", className)}>
      <blockquote
        cite={href}
        className={cn(
          "text-pretty text-zinc-900 dark:text-white",
          lead
            ? "text-[clamp(1.625rem,1.15rem+1.9vw,2.875rem)] leading-[1.12] font-medium tracking-[-0.035em]"
            : "text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] leading-[1.3] tracking-[-0.02em]",
        )}
      >
        “{quote}”
      </blockquote>
      <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
        <span>
          <span className="block font-semibold text-zinc-900 dark:text-white">{by}</span>
          <span className="note block">{who}</span>
        </span>
        <a href={href} target="_blank" rel="noopener noreferrer" className="link" aria-label={`The post by ${by} on ${where}`}>
          Read it on {where}
        </a>
      </figcaption>
    </figure>
  );
}
