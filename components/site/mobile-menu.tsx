"use client";

import { MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useState, type CSSProperties } from "react";
import { DRIBBBLE_URL, EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/constants";
import { ThemeToggle } from "./theme-toggle";
import { Wordmark } from "./wordmark";

const ICON = "grid size-11 -mr-2 cursor-pointer place-items-center rounded-full text-zinc-900 active:scale-95 dark:text-white";

interface MobileMenuProps {
  links: { name: string; href: string }[];
  current: string | null;
}

/** The menu for phones and tablets: the whole screen, with links as large as a title. */
export function MobileMenu({ links, current }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label="Open menu" className={`${ICON} lg:hidden`}>
        <MenuIcon aria-hidden="true" className="size-6" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="menu fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-white outline-none lg:hidden dark:bg-zinc-950"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="wrap flex h-16 flex-none items-center justify-between">
            <Wordmark onClick={close} />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Dialog.Close aria-label="Close menu" className={ICON}>
                <XIcon aria-hidden="true" className="size-6" />
              </Dialog.Close>
            </div>
          </div>
          <nav aria-label="Main" className="wrap my-auto py-6">
            <ul>
              {links.map(({ name, href }, i) => (
                <li key={name} className="menu-item" style={{ "--i": i } as CSSProperties}>
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={current === href ? "location" : undefined}
                    className="flex min-h-11 items-center gap-4 py-[1.1svh] text-[clamp(2rem,6.2svh,3.25rem)] leading-none font-semibold tracking-[-0.045em] text-zinc-900 dark:text-white"
                  >
                    {name}
                    {current === href && <span aria-hidden="true" className="bg-accent size-2 rounded-full" />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="wrap flex flex-wrap gap-x-6 pb-6">
            {[
              { name: "Email", href: `mailto:${EMAIL}` },
              { name: "GitHub", href: GITHUB_URL },
              { name: "LinkedIn", href: LINKEDIN_URL },
              { name: "Dribbble", href: DRIBBBLE_URL },
            ].map(({ name, href }) => (
              <a
                key={name}
                href={href}
                {...(href.startsWith("http") && {
                  target: "_blank",
                  rel: "me noopener noreferrer",
                })}
                className="link"
              >
                {name}
              </a>
            ))}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
