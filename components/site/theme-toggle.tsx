"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

/** Both icons are in the page and the theme shows one, so nothing appears late. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Switch between light and dark"
      className="grid size-11 cursor-pointer place-items-center rounded-full text-zinc-700 transition-[background-color,scale] duration-200 hover:bg-zinc-100 active:scale-95 dark:text-zinc-300 dark:hover:bg-zinc-800"
    >
      <SunIcon aria-hidden="true" className="size-5 not-dark:hidden" />
      <MoonIcon aria-hidden="true" className="size-5 dark:hidden" />
    </button>
  );
}
