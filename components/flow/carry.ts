import { gsap } from "@/lib/gsap";

/** Fills a line from one step to the next. The packet runs in front and is gone when it arrives. */
export function carry(tl: gsap.core.Timeline, beam: SVGPathElement, packet: SVGCircleElement | null, at?: gsap.Position) {
  const length = beam.getTotalLength();
  const timing = { duration: gsap.utils.clamp(0.4, 0.8, length / 220), ease: "power2.inOut" };
  tl.set(packet ? [beam, packet] : beam, { visibility: "visible" }, at);
  tl.fromTo(beam, { drawSVG: "0%" }, { drawSVG: "100%", ...timing }, "<");
  if (!packet) return;
  const way = { at: 0 };
  const move = () => {
    const { x, y } = beam.getPointAtLength(way.at * length);
    packet.setAttribute("transform", `translate(${x} ${y})`);
  };
  tl.fromTo(way, { at: 0 }, { at: 1, ...timing, onUpdate: move, onStart: move }, "<");
  tl.set(packet, { visibility: "hidden" });
}
