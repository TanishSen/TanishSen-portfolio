import { SplitText } from "gsap/SplitText";
import { mix, SHAPES, toPath } from "@/lib/approach/line";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

gsap.registerPlugin(SplitText);

const ENTER = "expo.out";

/** The sleeves lie on top of each other only where one fits on the screen. */
const STACKED = "(min-width: 1024px) and (min-height: 700px)";

const all = <T extends Element = HTMLElement>(name: string) => gsap.utils.toArray<T>(`[data-${name}]`);

/** What is on screen already, or was passed, is never hidden. */
const ahead = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;

export function play() {
  const media = gsap.matchMedia();
  media.add(MOTION_OK, () => {
    titles();
    blocks();
    pictures();
    fill();
    phrases();
    drift();
    rail();
    sketches();
  });
  media.add(`${MOTION_OK} and ${STACKED}`, crate);
  media.add(`${MOTION_OK} and (min-width: 1024px)`, oneLine);
  return () => media.revert();
}

/** A title rises line by line out of a mask. Then it is plain text again. */
function titles() {
  for (const title of all("title").filter(ahead)) {
    SplitText.create(title, {
      type: "lines",
      mask: "lines",
      linesClass: "title-line",
      autoSplit: true,
      onSplit: (split) =>
        gsap.from(split.lines, {
          yPercent: 112,
          duration: 1.1,
          ease: ENTER,
          stagger: 0.08,
          scrollTrigger: { trigger: title, start: "top 86%", once: true },
          onComplete: () => split.revert(),
        }),
    });
  }
}

/** Everything else comes up a little, together with what enters at the same moment. */
function blocks() {
  const hidden = all("in").filter(ahead);
  if (!hidden.length) return;
  gsap.set(hidden, { opacity: 0, y: 36 });
  ScrollTrigger.batch(hidden, {
    start: "top 90%",
    once: true,
    onEnter: (group) => {
      // A link can jump over half the page. What it passed is just there, and nobody waits for it.
      const [passed, seen] = [true, false].map((above) => group.filter((el) => el.getBoundingClientRect().bottom < 0 === above));
      if (passed.length) gsap.set(passed, { clearProps: "opacity,transform" });
      if (!seen.length) return;
      gsap.to(seen, {
        opacity: 1,
        y: 0,
        duration: 0.95,
        ease: ENTER,
        stagger: Math.min(0.06, 0.3 / seen.length),
        clearProps: "opacity,transform",
      });
    },
  });
}

/** A picture opens from its lower edge while it settles inside its frame. */
function pictures() {
  for (const frame of all("open").filter(ahead)) {
    const scrollTrigger = { trigger: frame, start: "top 84%", once: true };
    gsap.from(frame, {
      clipPath: "inset(18% 0% 0% 0%)",
      opacity: 0,
      duration: 1.1,
      ease: ENTER,
      clearProps: "clipPath,opacity",
      scrollTrigger,
    });
    gsap.from(frame.children, {
      scale: 1.08,
      duration: 1.4,
      ease: ENTER,
      clearProps: "transform",
      scrollTrigger,
    });
  }
}

/** The words fill in at the speed they are read. */
function fill() {
  for (const text of all("fill").filter(ahead)) {
    const split = SplitText.create(text, {
      type: "words",
      tag: "span",
      aria: "none",
    });
    gsap.from(split.words, {
      // Still easy to read before it is reached.
      opacity: 0.5,
      stagger: 0.1,
      ease: "none",
      scrollTrigger: {
        trigger: text,
        start: "top 82%",
        end: "bottom 58%",
        scrub: 0.4,
      },
    });
  }
}

/** The phrases move with the page and stand still with it. */
function phrases() {
  for (const line of all("phrases")) {
    gsap.fromTo(
      line,
      { xPercent: 0 },
      {
        xPercent: -42,
        ease: "none",
        scrollTrigger: {
          trigger: line,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      },
    );
  }
}

/** The record in the hero leaves more slowly than the words, so it seems to lie behind them. */
function drift() {
  for (const el of all("drift")) {
    gsap.to(el, {
      yPercent: 16,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "clamp(top bottom)",
        end: "bottom top",
        scrub: true,
      },
    });
  }
}

/** Flipping through a crate: the next sleeve comes up, and the one before it tips back into the dark. */
function crate() {
  const sleeves = all("sleeve");
  sleeves.forEach((sleeve, i) => {
    const disc = sleeve.querySelector("[data-disc]");
    if (disc) {
      gsap.fromTo(
        disc,
        { xPercent: 0, rotation: -158 },
        {
          xPercent: 27,
          // It ends with the light on the side that can be seen.
          rotation: 22,
          ease: "none",
          scrollTrigger: {
            trigger: sleeve,
            start: "top 70%",
            end: "top 96px",
            scrub: 0.5,
          },
        },
      );
    }
    const next = sleeves[i + 1];
    if (!next) return;
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: next,
          start: "top 92%",
          end: "top 96px",
          scrub: true,
        },
      })
      .to(
        sleeve.querySelector("[data-card]"),
        {
          scale: 0.93,
          rotationX: -7,
          transformPerspective: 1400,
          transformOrigin: "50% 0%",
        },
        0,
      )
      .to(sleeve.querySelector("[data-shade]"), { opacity: 0.6 }, 0);
  });
}

/** A small record rolls down the line next to the jobs. */
function rail() {
  for (const line of all("rail")) {
    const roller = line.querySelector<HTMLElement>("[data-roller]");
    if (!roller) continue;
    const way = () => line.offsetHeight - roller.offsetHeight;
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: line,
          start: "top 55%",
          end: "bottom 55%",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      })
      .fromTo(
        roller,
        { y: 0, rotation: 0 },
        {
          y: way,
          rotation: () => (way() / (Math.PI * roller.offsetHeight)) * 360,
        },
        0,
      )
      .fromTo(line.querySelector("[data-played]"), { scaleY: 0 }, { scaleY: 1 }, 0);
  }
}

/** On a phone every step of the approach has its own drawing, made while you look. */
function sketches() {
  for (const path of all<SVGPathElement>("sketch")) {
    if (!path.getClientRects().length || !ahead(path)) continue;
    gsap.from(path, {
      drawSVG: "0%",
      duration: 2.2,
      ease: "power2.inOut",
      scrollTrigger: { trigger: path, start: "top 82%", once: true },
    });
  }
}

/** On a wide screen it is one line, and it turns from one step into the next. */
function oneLine() {
  const path = document.querySelector<SVGPathElement>("[data-line]");
  const dot = document.querySelector("[data-spindle]");
  const steps = all("step");
  if (!path || !dot || steps.length < 2) return;
  const last = SHAPES.length - 1;
  const at = { step: 0 };
  const draw = () => {
    const from = Math.min(Math.floor(at.step), last - 1);
    // Each drawing stands still for a while before the line moves on.
    const t = gsap.utils.clamp(0, 1, (at.step - from - 0.25) / 0.5);
    path.setAttribute("d", toPath(mix(SHAPES[from], SHAPES[from + 1], t * t * (3 - 2 * t))));
    gsap.set(dot, {
      opacity: gsap.utils.clamp(0, 1, (at.step - last + 0.25) * 6),
    });
  };
  gsap.to(at, {
    step: last,
    ease: "none",
    onUpdate: draw,
    scrollTrigger: {
      trigger: steps[0],
      start: "center 55%",
      endTrigger: steps[last],
      end: "center 55%",
      scrub: 0.4,
    },
  });
  draw();
  return () => {
    path.setAttribute("d", toPath(SHAPES[last]));
    gsap.set(dot, { opacity: 1 });
  };
}
