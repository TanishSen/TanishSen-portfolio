import Link from "next/link";
import { Wordmark } from "@/components/site/wordmark";
import { DRIBBBLE_URL, EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const links = [
  { label: "Work", href: "/work" },
  { label: "Studio", href: "/studio" },
  { label: "GitHub", href: GITHUB_URL },
  { label: "LinkedIn", href: LINKEDIN_URL },
  { label: "Dribbble", href: DRIBBBLE_URL },
  { label: "Email", href: `mailto:${EMAIL}` },
];

const LINK =
  "inline-flex min-h-11 items-center underline-offset-4 transition-colors duration-200 hover:text-zinc-950 hover:underline dark:hover:text-white";

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-zinc-200 dark:border-zinc-800", className)}>
      {/* The orb is in this corner, so the text on the right stays clear of it. */}
      <div className="wrap note grid gap-y-4 py-10 md:grid-cols-[1fr_auto] md:items-end md:pr-28">
        <div>
          <Wordmark />
          <p className="mt-2">Where code meets canvas. Built with Next.js, GSAP and a deep passion for code and design.</p>
          <p className="mt-1">© {new Date().getFullYear()} Tanish Sen</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 md:max-w-sm md:justify-end">
            {links.map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  {...(href.startsWith("http") && {
                    target: "_blank",
                    rel: "me noopener noreferrer",
                  })}
                  className={LINK}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a href="#top" className={LINK}>
                Back to top
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
