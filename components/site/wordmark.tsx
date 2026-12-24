import Link from "next/link";
import type { CSSProperties } from "react";

const HEIGHTS = [0.55, 1, 0.75, 0.45];

/** "tanish" and its four sound bars. The bars move while the record in the hero plays. */
export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Tanish Sen, home"
      className="flex min-h-11 items-center gap-2 text-xl font-bold tracking-[-0.04em] text-zinc-900 dark:text-white"
    >
      tanish
      <span aria-hidden="true" className="bars">
        {HEIGHTS.map((h, i) => (
          <span key={i} style={{ "--h": h, "--i": i } as CSSProperties} />
        ))}
      </span>
    </Link>
  );
}
