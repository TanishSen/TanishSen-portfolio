import { useEffect, useRef, type RefObject } from "react";

/** Where the step at work should be on the screen, from the top. The orb sits at the bottom. */
const AT = 0.36;
/** No need to move while it is between these. */
const NEAR = [0.16, 0.56] as const;
const TAKES_OVER = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

/** Keeps the step at work in view during a run the orb has started, until the visitor scrolls. */
export function useFollow(root: RefObject<HTMLElement | null>, step: string | null, playing: boolean) {
  const following = useRef(false);

  useEffect(() => {
    if (!playing) return;
    const letGo = (event: Event) => {
      const isOrb = event.target instanceof Element && event.target.closest("[data-orb-panel]");
      if (!isOrb) following.current = false;
    };
    TAKES_OVER.forEach((type) => window.addEventListener(type, letGo, { passive: true }));
    return () => TAKES_OVER.forEach((type) => window.removeEventListener(type, letGo));
  }, [playing]);

  useEffect(() => {
    if (!following.current || !step) return;
    const cards = root.current?.querySelectorAll<HTMLElement>(`[data-node="${step}"]`) ?? [];
    const card = [...cards].find((element) => element.offsetParent !== null);
    if (!card) return;
    const { top, height } = card.getBoundingClientRect();
    const middle = (top + height / 2) / window.innerHeight;
    // How it moves is set for the whole page: smooth, or at once for people who want less motion.
    if (middle < NEAR[0] || middle > NEAR[1]) window.scrollBy({ top: (middle - AT) * window.innerHeight });
  }, [root, step]);

  return () => {
    following.current = true;
  };
}
