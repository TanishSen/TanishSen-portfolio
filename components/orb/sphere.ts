import { voiceLevel } from "./level";
import { FRAGMENT, VERTEX } from "./shader";

export type Mood = "idle" | "listening" | "thinking" | "speaking";

/** The one WebGL canvas. It moves between the corner button and the open panel. */
export interface Sphere {
  /** Draws in `host` until the returned function is called, then goes back to the host before it. */
  attach: (host: HTMLElement) => () => void;
  setMood: (mood: Mood) => void;
}

const UNIFORMS = ["pixel", "spin", "time", "level", "thinking", "listening", "speaking"] as const;
type Uniform = (typeof UNIFORMS)[number];

/** Turns per mood, in radians a second. */
const SPEED: Record<Mood, number> = { idle: 0.42, listening: 0.24, thinking: 2.6, speaking: 0.8 };
const EASE_SECONDS = 0.28;
const REDUCED = "(prefers-reduced-motion: reduce)";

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

  const places = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]));
  return (name: Uniform, value: number) => gl.uniform1f(places[name], value);
}

/** Null when the browser has no real WebGL. The CSS sphere under it then stays in view. */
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
  const hosts: HTMLElement[] = [];
  const mix = { thinking: 0, listening: 0, speaking: 0 };
  let mood: Mood = "idle";
  let speed = SPEED.idle;
  // Starts with the amber note a little left of the middle, and stays there with reduced motion.
  let spin = 0.25;
  let time = 0;
  let last = 0;
  let frame = 0;

  function draw(now: number) {
    frame = 0;
    if (!gl || !set) return;
    const still = reduced.matches;
    // A long gap means the tab was hidden or the page was busy. Do not jump ahead.
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;

    const ease = still ? 1 : 1 - Math.exp(-seconds / EASE_SECONDS);
    for (const name of ["thinking", "listening", "speaking"] as const) {
      mix[name] += ((mood === name ? 1 : 0) - mix[name]) * ease;
      set(name, mix[name]);
    }
    speed += (SPEED[mood] - speed) * ease;
    if (!still) {
      time += seconds;
      spin -= speed * seconds;
    }
    const loud = voiceLevel.read(seconds);
    set("spin", spin);
    set("time", time);
    set("level", still ? 0.5 : loud);
    set("pixel", 2 / canvas.width);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!still) wake();
  }

  function wake() {
    if (frame || hosts.length === 0 || document.hidden) return;
    frame = requestAnimationFrame(draw);
  }

  const size = new ResizeObserver(([entry]) => {
    const side = Math.round(entry.contentRect.width * Math.min(window.devicePixelRatio, 2));
    if (!gl || side === 0 || side === canvas.width) return;
    canvas.width = canvas.height = side;
    gl.viewport(0, 0, side, side);
    wake();
  });
  size.observe(canvas);

  function moveTo(host: HTMLElement | undefined) {
    canvas.parentElement?.removeAttribute("data-live");
    if (!host) return canvas.remove();
    host.append(canvas);
    if (set) host.setAttribute("data-live", "");
    wake();
  }

  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    set = null;
    canvas.parentElement?.removeAttribute("data-live");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    set = build(gl);
    moveTo(hosts.at(-1));
  });

  return {
    attach(host) {
      hosts.push(host);
      moveTo(host);
      return () => {
        hosts.splice(hosts.lastIndexOf(host), 1);
        mood = "idle";
        moveTo(hosts.at(-1));
      };
    },
    setMood(next) {
      mood = next;
      wake();
    },
  };
}
