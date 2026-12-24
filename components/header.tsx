"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MobileMenu } from "@/components/site/mobile-menu";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Wordmark } from "@/components/site/wordmark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { name: "About", href: "/#about" },
  { name: "Projects", href: "/#projects" },
  { name: "Agents", href: "/#agents" },
  { name: "Experience", href: "/#experience" },
  { name: "Stories", href: "/#stories" },
  { name: "Skills", href: "/#skills" },
  { name: "Studio", href: "/studio" },
];

/** The section in the middle of the screen, as a link in the menu writes it. */
function useCurrent(path: string) {
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (path !== "/") return setSection(null);
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) setSection(`/#${target.id}`);
          else setSection((now) => (now === `/#${target.id}` ? null : now));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const el of document.querySelectorAll("main section[id]")) watch.observe(el);
    return () => watch.disconnect();
  }, [path]);

  if (path.startsWith("/work")) return "/#projects";
  if (path.startsWith("/stories")) return "/#stories";
  return path === "/" ? section : path;
}

export function Header() {
  const path = usePathname();
  const current = useCurrent(path);
  const top = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    if (top.current) watch.observe(top.current);
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <div ref={top} aria-hidden="true" className="absolute top-0 h-6 w-px" />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300",
          scrolled ? "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" : "border-transparent",
        )}
      >
        <div className="wrap flex h-16 items-center justify-between">
          <Wordmark />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex">
              {NAV.map(({ name, href }) => (
                <li key={name}>
                  <Link
                    href={href}
                    aria-current={current === href ? (href.includes("#") ? "location" : "page") : undefined}
                    className="group relative flex min-h-11 items-center px-4 text-[0.9375rem] text-zinc-700 transition-colors duration-200 hover:text-zinc-950 aria-[current]:text-zinc-950 dark:text-zinc-300 dark:hover:text-white dark:aria-[current]:text-white"
                  >
                    {name}
                    <span
                      aria-hidden="true"
                      className="bg-accent absolute inset-x-4 bottom-1.5 h-0.5 origin-left scale-x-0 rounded-full transition-transform duration-300 ease-out group-aria-[current]:scale-x-100 motion-reduce:transition-none"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="outline" className="max-lg:hidden">
              <Link href="/#contact">Contact</Link>
            </Button>
            <MobileMenu links={[...NAV, { name: "Contact", href: "/#contact" }]} current={current} />
          </div>
        </div>
        <div aria-hidden="true" className="progress bg-accent absolute inset-x-0 -bottom-px h-px" />
      </header>
    </>
  );
}
