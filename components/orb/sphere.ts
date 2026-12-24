import { createFace, type Face, type Mood, type Point } from "@/lib/orb/face";
import { FRAGMENT, VERTEX } from "./shader";
import { sound } from "./sound";

/** The one WebGL canvas. It moves between the corner button and the open panel. */
export interface Sphere {
  /** Draws in `host` until the returned function is called, then goes back to the host before it. */
  attach: (host: HTMLElement, mood: Mood) => () => void;
  setMood: (host: HTMLElement, mood: Mood) => void;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
/** How long the eyes stay on something that no longer moves. */
const LOOK_MS = { mouse: 3500, touch: 1400, typing: 1800, scroll: 500 } as const;
/** A press that moved further than this was play, and not a press on the button. */
const PLAY_PX = 10;
const FLIGHT: KeyframeAnimationOptions = { duration: 460, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };

function uniformsOf({ time, spin, place, stretch, angle, size, lift, turn, tilt, leftEye, rightEye, squint, mouth, smile, loud, mix, touch }: Face) {
  return {
    time: [time],
    spin: [spin],
    place: [place.x, place.y],
    bend: [stretch, angle],
    size: [size],
    lift: [lift],
    turn: [turn.x, turn.y, tilt],
    eyes: [leftEye, rightEye],
    squint: [squint],
    mouth: [mouth.open, mouth.wide, smile],
    loud: [loud],
    mood: [mix.listening, mix.thinking, mix.speaking, mix.sorry],
    touch: [touch.x, touch.y, touch.age],
  };
}

function build(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const places = new Map<string, WebGLUniformLocation | null>();
  return (name: string, values: number[]) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    const at = places.get(name) ?? null;
    if (values.length === 1) gl.uniform1fv(at, values);
    else if (values.length === 2) gl.uniform2fv(at, values);
    else if (values.length === 3) gl.uniform3fv(at, values);
    else gl.uniform4fv(at, values);
  };
}

/** Null when the browser has no real WebGL. The CSS ball under it then stays in view. */
export function createSphere(): Sphere | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", {
    antialias: false,
    failIfMajorPerformanceCaveat: true,
    powerPreference: "low-power",
  });
  let set = gl && build(gl);
  if (!gl || !set) return null;

  const reduced = window.matchMedia(REDUCED);
  const face = createFace();
  const hosts: { element: HTMLElement; mood: Mood }[] = [];
  let last = 0;
  let frame = 0;
  let resting = false;

  /** What the eyes are on, in the window, and until when. */
  let seen: (Point & { until: number }) | null = null;

  function draw(now: number) {
    frame = 0;
    if (!gl || !set) return;
    const still = reduced.matches;
    // Asleep it hardly moves, so half of the frames are enough.
    resting = face.isDozing() && !resting;
    if (resting && !still) return wake();

    // A long gap means the tab was hidden or the page was busy. Do not jump ahead.
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!still) followEyes(now);
    const pose = still ? face.still() : face.step(seconds, sound.shapeAt(now), sound.heardAt(now));
    for (const [name, values] of Object.entries(uniformsOf(pose))) set(name, values);
    set("pixel", [2 / canvas.width]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still) wake();
  }

  function wake() {
    if (frame || hosts.length === 0 || document.hidden) return;
    frame = requestAnimationFrame(draw);
  }

  function followEyes(now: number) {
    const host = hosts.at(-1)?.element;
    if (!host || !seen || now > seen.until) {
      seen = null;
      return face.lookAt(null);
    }
    const { left, top, width, height } = host.getBoundingClientRect();
    const x = seen.x - left - width / 2;
    const y = top + height / 2 - seen.y;
    // Far away it looks all the way to the side, and close by only a little.
    const reach = Math.hypot(x, y) + width * 0.7;
    face.lookAt({ x: (x / reach) * 1.05, y: (y / reach) * 1.05 });
  }

  function see(x: number, y: number, ms: number) {
    seen = { x, y, until: performance.now() + ms };
  }

  const size = new ResizeObserver(([entry]) => {
    const side = Math.round(entry.contentRect.width * Math.min(window.devicePixelRatio, 2));
    if (!gl || side === 0 || side === canvas.width) return;
    canvas.width = canvas.height = side;
    gl.viewport(0, 0, side, side);
    wake();
  });
  size.observe(canvas);

  function moveToLast() {
    const host = hosts.at(-1);
    if (!host) return canvas.remove();
    face.setMood(host.mood);
    if (canvas.parentElement !== host.element) {
      const from = canvas.isConnected && !reduced.matches ? canvas.getBoundingClientRect() : null;
      host.element.append(canvas);
      if (from) flyFrom(from);
    }
    // The host it leaves keeps the mark. The CSS ball would only flash there while it fades out.
    if (set) host.element.setAttribute("data-live", "");
    wake();
  }

  function flyFrom(from: DOMRect) {
    const to = canvas.getBoundingClientRect();
    // On a phone the panel is still below the screen, and brings the ball along when it comes up.
    if (from.width === 0 || to.width === 0 || to.top > window.innerHeight) return;
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    canvas.animate([{ transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})` }, { transform: "none" }], FLIGHT);
  }

  /** Pressing, pulling and stroking the ball. What a press on its button does is up to the button. */
  function playWith(host: HTMLElement) {
    const target = host.closest("button");
    if (!target) return () => {};
    const stop = new AbortController();
    const options = { signal: stop.signal };
    let from: { id: number; x: number; y: number } | null = null;
    let played = false;

    /** From the window to the ball, in radii. */
    const onBall = ({ clientX, clientY }: PointerEvent): Point => {
      const { left, top, width, height } = target.getBoundingClientRect();
      return { x: ((clientX - left) / width) * 2 - 1, y: 1 - ((clientY - top) / height) * 2 };
    };
    const letGo = () => {
      from = null;
      face.release();
    };

    target.addEventListener(
      "pointerdown",
      (event) => {
        played = false;
        if (event.button !== 0 || !event.isPrimary) return;
        from = { id: event.pointerId, x: event.clientX, y: event.clientY };
        face.press(onBall(event));
      },
      options,
    );
    target.addEventListener(
      "pointermove",
      (event) => {
        const radius = target.clientWidth / 2;
        if (!from) {
          if (event.pointerType === "mouse") face.stroke({ x: event.movementX / radius, y: -event.movementY / radius });
          return;
        }
        if (event.pointerId !== from.id) return;
        const by = { x: event.clientX - from.x, y: from.y - event.clientY };
        if (!played && Math.hypot(by.x, by.y) > PLAY_PX) {
          played = true;
          target.setPointerCapture(from.id);
        }
        if (played) face.pull({ x: by.x / radius, y: by.y / radius });
      },
      options,
    );
    target.addEventListener(
      "click",
      (event) => {
        if (!played || event.detail === 0) return;
        played = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      { ...options, capture: true },
    );
    target.addEventListener("pointerenter", ({ pointerType }) => pointerType === "mouse" && face.setNear(true), options);
    target.addEventListener("pointerleave", () => face.setNear(false), options);
    // Let go anywhere, also when the button disappears under the finger.
    for (const type of ["pointerup", "pointercancel"] as const) window.addEventListener(type, letGo, options);

    return () => {
      stop.abort();
      letGo();
      face.setNear(false);
    };
  }

  const passive = { passive: true };
  for (const type of ["pointermove", "pointerdown"] as const) {
    document.addEventListener(type, ({ clientX, clientY, pointerType }) => see(clientX, clientY, pointerType === "mouse" ? LOOK_MS.mouse : LOOK_MS.touch), passive);
  }
  document.addEventListener("input", ({ target }) => {
    if (!(target instanceof HTMLInputElement) || !target.closest("[data-orb-panel]")) return;
    const { left, top, width, height } = target.getBoundingClientRect();
    // About where the next letter goes.
    see(left + Math.min(width, 16 + target.value.length * 7.5), top + height / 2, LOOK_MS.typing);
  });
  let scrolled = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const by = window.scrollY - scrolled;
      scrolled = window.scrollY;
      if (Math.abs(by) > 4) see(window.innerWidth * 0.6, by > 0 ? window.innerHeight * 1.6 : -window.innerHeight, LOOK_MS.scroll);
    },
    passive,
  );

  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    set = null;
    hosts.forEach(({ element }) => element.removeAttribute("data-live"));
  });
  canvas.addEventListener("webglcontextrestored", () => {
    set = build(gl);
    moveToLast();
  });

  return {
    attach(element, mood) {
      const host = { element, mood };
      hosts.push(host);
      moveToLast();
      const leave = playWith(element);
      return () => {
        leave();
        hosts.splice(hosts.indexOf(host), 1);
        moveToLast();
      };
    },
    setMood(element, mood) {
      const host = hosts.find((one) => one.element === element);
      if (!host) return;
      host.mood = mood;
      if (host === hosts.at(-1)) face.setMood(mood);
      wake();
    },
  };
}
