import { useLayoutEffect } from "react";

/**
 * While the panel covers a phone's screen, the page behind it can't be scrolled, pressed or read. It ends before the
 * corner button takes the focus back.
 */
export function useCover(covers: boolean) {
  useLayoutEffect(() => {
    if (!covers) return;
    const page = [...document.body.children].filter((part) => !part.matches("[data-orb-panel], [data-orb-cover], [inert]"));
    const { style } = document.documentElement;
    const { overflow } = style;
    style.overflow = "hidden";
    for (const part of page) part.toggleAttribute("inert", true);
    return () => {
      style.overflow = overflow;
      for (const part of page) part.removeAttribute("inert");
    };
  }, [covers]);
}
