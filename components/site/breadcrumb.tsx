import Link from "next/link";

const HOME = { label: "Home", href: "/" };
export const WORK = { label: "Work", href: "/work" };
export const STORIES = { label: "Stories", href: "/stories" };

/** Where the page sits on the site. The same trail is in the page's structured data. */
export function Breadcrumb({ under, page }: { under?: typeof WORK; page: string }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex -ml-1 flex-wrap items-center text-sm text-zinc-600 dark:text-zinc-400">
        {[HOME, ...(under ? [under] : [])].map(({ label, href }) => (
          <li key={href} className="flex items-center">
            <Link
              href={href}
              className="hover:text-primary inline-flex min-h-11 items-center px-1 transition-colors hover:underline dark:hover:text-indigo-300"
            >
              {label}
            </Link>
            <span aria-hidden="true" className="px-1.5">
              /
            </span>
          </li>
        ))}
        <li aria-current="page" className="px-1 font-medium text-zinc-900 dark:text-zinc-100">
          {page}
        </li>
      </ol>
    </nav>
  );
}
