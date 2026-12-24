/** Share of the canvas that the ball fills. The rest is room for its glow, its rings and its jumps. */
export const BALL_SHARE = 0.56;

export const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = corner;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

/**
 * A glass ball with colored smoke inside and a face on the front. The view goes through the glass in
 * a few steps, so the smoke has depth. Eyes and mouth lie on the round surface and turn with it.
 */
export const FRAGMENT = `
precision highp float;
varying vec2 at;
uniform float pixel;    // size of one pixel in canvas units
uniform float time;
uniform float spin;
uniform vec2 place;     // lengths are in radii of the ball, as in face.ts
uniform vec2 bend;      // how much it is stretched, and in which direction
uniform float size;
uniform float lift;
uniform vec3 turn;      // right, up, tilted
uniform vec2 eyes;      // left and right, 1 is open
uniform float squint;
uniform vec3 mouth;     // open, wide, smile
uniform float loud;
uniform vec4 mood;      // listening, thinking, speaking, sorry
uniform vec3 touch;     // where, and how many seconds ago

const float R = ${BALL_SHARE.toFixed(2)};
const vec3 INK    = vec3(0.105, 0.085, 0.360);
const vec3 INDIGO = vec3(0.200, 0.235, 0.860);
const vec3 VIOLET = vec3(0.500, 0.300, 0.960);
const vec3 SKY    = vec3(0.440, 0.780, 1.000);
const vec3 ROSE   = vec3(1.000, 0.350, 0.530);
const vec3 AMBER  = vec3(1.000, 0.640, 0.160);
const vec3 CREAM  = vec3(1.000, 0.940, 0.930);

mat2 rotate(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}

float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }

vec3 swirl(vec3 p) {
  p.xy = rotate(0.35) * p.xy;
  p.xz = rotate(spin) * p.xz;
  p += 0.26 * sin(p.yzx * 2.7 + vec3(0.0, 2.1, 4.2) + time * 0.31);
  return p + 0.11 * sin(p.zxy * 5.6 + vec3(1.0, 3.4, 5.2) - time * 0.23);
}

// Eight clouds, cool above and warm below however far it has turned. The nearest ones win, so the
// colors stay clear instead of turning grey.
vec3 smoke(vec3 p) {
  vec4 sum = vec4(0.0);
  #define CLOUD(where, tint, tight) { vec3 v = p - where; float w = exp(-dot(v, v) * tight); sum += vec4(tint, 1.0) * w; }
  CLOUD(vec3(-0.52,  0.66,  0.44), SKY,    5.0)
  CLOUD(vec3(-0.58, -0.52,  0.52), AMBER,  4.6)
  CLOUD(vec3( 0.34, -0.74,  0.44), ROSE,   4.6)
  CLOUD(vec3( 0.86,  0.16,  0.30), VIOLET, 4.4)
  CLOUD(vec3( 0.12,  0.16,  0.00), INDIGO, 3.0)
  CLOUD(vec3( 0.34,  0.70, -0.62), SKY,    4.8)
  CLOUD(vec3( 0.30, -0.56, -0.76), AMBER,  4.6)
  CLOUD(vec3(-0.84,  0.04, -0.54), ROSE,   4.6)
  return sum.rgb / max(sum.a, 0.0001);
}

float capsule(vec2 p, vec2 half_size) {
  float r = min(half_size.x, half_size.y);
  return length(max(abs(p) - half_size + r, 0.0)) - r;
}

// One eye. The result is the distance to its edge.
float eye(vec2 p, float open) {
  float shut = clamp(1.0 - open, 0.0, 1.0);
  p.y += (0.9 * shut * shut - 0.2) * p.x * p.x * 3.0;
  float d = capsule(p - vec2(0.0, -0.03 * shut), vec2(0.098 + 0.022 * shut, max(0.190 * open, 0.022)));
  // A cheek that comes up from below makes it smile.
  float cheek = 0.170 - length((p - vec2(0.0, mix(-0.40, -0.200, squint))) * vec2(0.78, 1.0));
  return max(d, cheek);
}

void main() {
  float hears = mood.x, thinks = mood.y, talks = mood.z, sorry = mood.w;

  // From the canvas to a round ball with radius 1.
  vec2 p = at / R - place;
  p = rotate(-bend.y) * p;
  p *= vec2(1.0 / (1.0 + bend.x), 1.0 + bend.x);
  p = rotate(bend.y) * p / (1.0 + size);
  float around = atan(p.y, p.x);
  float ripple = 0.005 + 0.020 * loud * max(talks, hears);
  float round_d = length(p);
  float d = round_d / (1.0 + ripple * (0.6 * sin(around * 3.0 + time * 2.3) + 0.4 * sin(around * 5.0 - time * 3.1)));
  float px = pixel / R;

  vec3 color = vec3(0.0);
  float alpha = 0.0;

  // The shadow stays on the floor while the ball jumps.
  vec2 floor_at = (at / R - vec2(place.x, -1.10)) / vec2(0.66 - 0.5 * lift, 0.115);
  alpha += 0.34 * exp(-dot(floor_at, floor_at)) * (1.0 - min(lift * 2.0, 0.7));

  // Glow in the colors of the side it comes from.
  float edge_of_canvas = 1.0 - smoothstep(0.80, 0.99, length(at));
  float side = 0.5 + 0.5 * sin(around + 0.7 + time * 0.2);
  vec3 halo = mix(mix(ROSE, AMBER, 0.35 * talks), mix(INDIGO, SKY, 0.35 + 0.4 * hears), side);
  float glow = exp(-max(d - 0.98, 0.0) * mix(6.5, 4.6, loud)) * edge_of_canvas * (1.0 - 0.6 * sorry);
  glow *= 0.22 + 0.10 * hears + 0.12 * thinks + 0.42 * loud * max(talks, hears);
  color = color * (1.0 - glow) + halo * glow;
  alpha = alpha * (1.0 - glow) + glow;

  // Listening: rings go out from it, and grow with what it hears.
  for (int i = 0; i < 3; i++) {
    float t = fract(time * 0.38 + float(i) / 3.0);
    float ring = 1.0 - smoothstep(0.0, 0.016 + 0.034 * loud, abs(round_d - mix(1.0, 1.56, t)));
    float a = ring * (1.0 - t) * smoothstep(0.0, 0.10, t) * hears * (0.55 + 0.45 * loud) * edge_of_canvas;
    color = color * (1.0 - a) + mix(SKY, VIOLET, t) * a;
    alpha = alpha * (1.0 - a) + a;
  }

  // Thinking: two lights run round it, each with a tail.
  float behind = mod(around - time * 3.4, 3.14159265) / 3.14159265;
  float tail = pow(behind, 3.0) * smoothstep(1.0, 0.985, behind);
  float track = 1.0 - smoothstep(0.006, 0.010 + 0.030 * behind, abs(d - 1.15));
  float run = track * tail * thinks;
  color = color * (1.0 - run) + mix(VIOLET, mix(SKY, CREAM, 0.5), tail) * run;
  alpha = alpha * (1.0 - run) + run;

  float inside = 1.0 - smoothstep(1.0 - px * 1.2, 1.0 + px * 0.6, d);
  if (inside > 0.0) {
    vec2 q = p * min(1.0, 0.999 / max(length(p), 0.0001));
    vec3 n = vec3(q, sqrt(max(1.0 - dot(q, q), 0.0004)));
    vec3 f = n;

    // A touch runs over the glass like a drop on water.
    vec2 from = q - touch.xy;
    float far = length(from);
    float front = far - touch.z * 2.1;
    float wave = sin(front * 17.0) * exp(-front * front * 26.0) * exp(-touch.z * 2.4);
    n = normalize(n + vec3(from / max(far, 0.05) * wave * 0.32, 0.0));

    // Where the face looks from: the front of the ball, turned.
    f.xz = rotate(turn.x * 0.52) * f.xz;
    f.yz = rotate(turn.y * 0.40) * f.yz;
    vec2 u = rotate(-turn.z) * f.xy;
    float front_side = smoothstep(0.0, 0.25, f.z);

    // Through the glass, from the front to the back.
    vec3 ray = refract(vec3(0.0, 0.0, -1.0), n, 0.72);
    float path = -2.0 * dot(n, ray);
    vec3 body = vec3(0.0);
    float light = 1.0;
    for (int i = 0; i < 5; i++) {
      float t = (float(i) + 0.4) / 5.0;
      vec3 s = swirl(n * 0.98 + ray * path * t);
      // Threads of light in the smoke.
      float silk = 1.0 - abs(sin(s.x * 3.1 + 1.7 * sin(s.y * 2.3 + s.z * 1.9)));
      silk = pow(silk, 7.0);
      float thick = 0.46 + 0.20 * sin(s.y * 3.3 + s.x * 2.1) + 0.26 * silk;
      vec3 tint = smoke(s) * (0.98 + 0.30 * silk) + CREAM * silk * 0.16;
      body += tint * thick * light;
      light *= 1.0 - thick * 0.82;
    }
    body += INK * light;

    // Sparks that hang in the smoke and twinkle.
    vec3 deep = n * 0.80;
    deep.xy = rotate(0.35) * deep.xy;
    deep.xz = rotate(spin * 1.25) * deep.xz;
    vec3 cell = floor(deep * 6.5);
    float seed = hash(cell);
    vec3 spot = fract(deep * 6.5) - 0.5 - 0.5 * (vec3(hash(cell + 1.0), hash(cell + 2.0), hash(cell + 3.0)) - 0.5);
    float spark = smoothstep(0.17, 0.0, length(spot)) * step(0.80, seed);
    spark *= 0.25 + 0.75 * pow(0.5 + 0.5 * sin(time * (1.2 + 2.0 * seed) + seed * 40.0), 3.0);
    body += CREAM * spark * smoothstep(0.045, 0.012, px) * 0.75;

    // The middle is darker, so the face is easy to read whatever drifts past behind it.
    float heart = exp(-dot(u - vec2(0.0, -0.02), (u - vec2(0.0, -0.02)) * vec2(3.0, 3.6))) * front_side;
    body = mix(body, body * INDIGO * 0.60 + INK * 0.72, heart * 0.80);

    // Light from the upper left, and what the glass gathers of it on the other side.
    vec3 key = normalize(vec3(-0.48, 0.66, 0.60));
    float lit = max(dot(n, key), 0.0);
    body *= 0.76 + 0.46 * lit + 0.12 * thinks;
    float gathered = pow(max(dot(n, normalize(vec3(0.52, -0.70, 0.36))), 0.0), 5.0);
    body += mix(ROSE, AMBER, 0.45 + 0.35 * sin(time * 0.4)) * gathered * 0.42;
    float rim = pow(1.0 - n.z, 3.0);
    body += mix(SKY, VIOLET, 0.5 + 0.5 * n.x) * rim * (0.62 + 0.30 * hears + 0.45 * loud * max(talks, hears));
    body *= 1.0 - 0.30 * pow(1.0 - n.z, 1.4) * (1.0 - rim);

    // While it speaks, light falls out of the mouth. When it is stroked, the cheeks turn red.
    vec2 to_mouth = u - vec2(0.0, -0.23);
    body += mix(ROSE, AMBER, 0.65) * exp(-dot(to_mouth, to_mouth) * 6.5) * loud * talks * 0.50 * front_side;
    vec2 cheeks = (vec2(abs(u.x), u.y) - vec2(0.42, -0.10)) / vec2(0.15, 0.09);
    body = mix(body, ROSE, exp(-dot(cheeks, cheeks)) * (0.16 + 0.55 * squint) * front_side * (1.0 - sorry));

    float fine = px * 0.9 / max(f.z, 0.3);
    vec2 shift = turn.xy * vec2(0.045, 0.040);
    vec2 e = u - shift - vec2(0.0, 0.130);
    float eye_edge = min(eye(e + vec2(0.250, 0.0), eyes.x), eye(e - vec2(0.250, 0.0), eyes.y));
    body *= 1.0 - 0.34 * exp(-max(eye_edge, 0.0) * 15.0) * front_side;
    body += mix(SKY, CREAM, 0.6) * exp(-max(eye_edge, 0.0) * 24.0) * 0.30 * front_side;
    float white = (1.0 - smoothstep(-fine, fine, eye_edge)) * front_side;
    body = mix(body, mix(vec3(0.86, 0.90, 1.0), vec3(1.0), smoothstep(-0.16, 0.05, e.y)), white);

    // The mouth: a line when it is shut, and lips that part when it speaks.
    float open = mouth.x;
    vec2 m = u - shift * 0.7 - vec2(0.0, -0.235);
    float w = (0.150 + 0.026 * abs(mouth.z)) * (1.0 + 0.50 * mouth.y * smoothstep(0.0, 0.25, open)) * (1.0 + 0.10 * open);
    float x = m.x / w;
    float arch = sqrt(max(1.0 - x * x, 0.0));
    // Round sounds lift the upper lip and take the smile away, so the mouth becomes an o.
    float o = max(-mouth.y, 0.0) * smoothstep(0.05, 0.25, open);
    float y = m.y - 0.078 * mouth.z * (1.0 - 0.55 * open) * (1.0 - 0.9 * o) * (x * x - 0.5);
    float upper = (0.020 + (0.050 + 0.130 * o) * open) * arch - y;
    float lower = y + (0.020 + 0.205 * open) * arch;
    float lips = min(upper, lower);
    float in_mouth = smoothstep(-fine, fine, lips) * step(abs(x), 1.0) * front_side;
    float parted = smoothstep(0.05, 0.22, open);
    vec3 throat = mix(vec3(0.17, 0.03, 0.17), vec3(0.42, 0.05, 0.20), smoothstep(0.06, -0.15, y));
    vec2 tongue = (m - vec2(0.0, -0.205 * open - 0.012)) / vec2(w * 0.72, 0.105 * open + 0.004);
    throat = mix(throat, vec3(1.0, 0.45, 0.42), smoothstep(1.12, 0.82, length(tongue)));
    throat += AMBER * 0.10 * loud;
    // A thin light along the lower lip.
    throat += CREAM * smoothstep(0.022, 0.0, lower) * 0.35;
    body = mix(body, mix(vec3(0.96, 0.97, 1.0), throat, parted), in_mouth * mix(0.94, 1.0, parted));

    // On the glass itself: a soft window, a small lamp, and a gleam that passes now and then.
    vec2 window = rotate(-0.72) * (q - vec2(-0.47, 0.62));
    float shine = 1.0 - smoothstep(-0.07, 0.07, capsule(window, vec2(0.235, 0.085)));
    body += vec3(1.0) * shine * 0.44 * (1.0 - 0.4 * sorry);
    body += vec3(1.0) * exp(-dot(q - vec2(0.50, -0.70), q - vec2(0.50, -0.70)) * 120.0) * 0.30;
    float pass = dot(q, vec2(0.80, -0.60)) - mix(-1.5, 5.0, fract(time / 7.0));
    body += CREAM * exp(-pass * pass * 34.0) * 0.17 * (1.0 - white);
    body += vec3(1.0) * max(wave, 0.0) * 0.26;

    float grey = dot(body, vec3(0.30, 0.55, 0.15));
    body = max(mix(vec3(grey), body, 1.0 + 0.24 * (1.0 - white) * (1.0 - in_mouth)), 0.0);
    body = mix(body, vec3(grey) * vec3(0.80, 0.84, 1.0), sorry * 0.55 * (1.0 - white));

    color = mix(color, min(body, vec3(1.0)), inside);
    alpha = mix(alpha, 1.0, inside);
  }

  gl_FragColor = vec4(min(color, vec3(alpha)), alpha);
}`;
