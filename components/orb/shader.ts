/** Share of the canvas that the sphere fills. The rest is room for its glow and rings. */
export const SPHERE_SHARE = 0.62;

export const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = corner;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

/**
 * A sphere made like a record: fine grooves run round it, and a staff with five lines and a few
 * notes is wrapped about its middle. One note and the middle of the label are amber. Line widths are worked out from the slope of the surface, so they stay even up to the edge.
 */
export const FRAGMENT = `
precision highp float;
varying vec2 at;
uniform float pixel;    // size of one pixel in canvas units
uniform float spin;     // how far the sphere has turned, in radians
uniform float time;
uniform float level;    // loudness, 0 to 1
uniform float thinking; // 0 to 1, as are the next two
uniform float listening;
uniform float speaking;

const float R = ${SPHERE_SHARE.toFixed(2)};
const vec3 VINYL  = vec3(0.055, 0.068, 0.180);
const vec3 NAVY   = vec3(0.153, 0.196, 0.506);
const vec3 BLUE   = vec3(0.290, 0.345, 0.720);
const vec3 INDIGO = vec3(0.647, 0.706, 0.988);
const vec3 AMBER  = vec3(0.970, 0.735, 0.200);
const float GAP = 0.165;

float line(float d, float half_width, float soft) {
  return 1.0 - smoothstep(half_width - soft, half_width + soft, abs(d));
}

float turn(float a) { return mod(a + 3.14159265, 6.2831853) - 3.14159265; }

// One note on the staff: a tilted head and a stem.
float note(float lon, float lat, float place, float row, float size, float soft) {
  vec2 p = vec2(turn(lon - place) * cos(lat), lat - row * GAP) / size;
  if (abs(p.x) > 0.5 || abs(p.y) > 0.8) return 0.0;
  soft /= size;
  vec2 q = vec2(p.x * 0.93 + p.y * 0.37, p.y * 0.93 - p.x * 0.37) / vec2(1.3, 1.0);
  float head = 1.0 - smoothstep(0.115 - soft, 0.115 + soft, length(q));
  float stem = line(p.x - 0.125, 0.022, soft) * step(0.0, p.y) * step(p.y, 0.58);
  return max(head, stem);
}

void main() {
  float r = R * (1.0 + 0.055 * level * speaking);
  float d = length(at);
  float px = pixel;
  vec3 color = vec3(0.0);
  float alpha = 0.0;

  // Outside: a soft glow, and calm rings that move outward while it listens.
  float room = 1.0 - smoothstep(0.80, 0.99, d);
  float glow = exp(-max(d - r, 0.0) * 9.0) * room;
  float strength = 0.16 + 0.22 * thinking + 0.12 * listening + speaking * (0.10 + 0.40 * level);
  vec3 halo = mix(BLUE, INDIGO, 0.35 + 0.4 * level * speaking);
  color += halo * glow * strength;
  alpha += glow * strength;
  for (int i = 0; i < 2; i++) {
    float t = fract(time * 0.34 + float(i) * 0.5);
    float ring = line(d - mix(r, 0.91, t), 0.006 + 0.010 * level, px * 1.2);
    float a = ring * (1.0 - t) * smoothstep(0.0, 0.12, t) * listening * 0.85;
    color += INDIGO * a;
    alpha += a;
  }

  float inside = 1.0 - smoothstep(r - px, r + px, d);
  if (inside > 0.0) {
    vec2 q = at / r;
    vec3 n = vec3(q, sqrt(max(1.0 - dot(q, q), 0.0004)));
    float edge = px / r;

    // The axis leans to the left and towards the viewer, so the top of the "record" shows.
    vec3 axis = normalize(vec3(-0.30, 0.84, 0.45));
    vec3 east = normalize(cross(axis, vec3(0.0, 0.0, 1.0)));
    vec3 front = cross(east, axis);
    float up = dot(n, axis);
    float lat = asin(clamp(up, -1.0, 1.0));
    float lon = atan(dot(n, east), dot(n, front)) + spin;
    float slope = length(vec2(axis.x - axis.z * n.x / n.z, axis.y - axis.z * n.y / n.z));
    float soft = edge * slope / max(cos(lat), 0.05);

    // Body: navy light that drifts round with the sphere.
    float cloud = 0.5 + 0.5 * sin(lon * 2.0 + lat * 2.4) * cos(lat * 1.5);
    vec3 body = mix(VINYL, NAVY, 0.35 + 0.65 * cloud);

    // Grooves, faded out where they would be thinner than a pixel.
    float groove = 0.5 + 0.5 * cos(lat * 6.2831853 / 0.055);
    float seen = 1.0 - smoothstep(0.012, 0.040, soft);
    float staff_zone = 1.0 - smoothstep(2.3 * GAP, 2.7 * GAP, abs(lat));
    body *= 1.0 - 0.38 * groove * seen * (1.0 - 0.75 * staff_zone);

    // The label at the top of the record, with a smooth ring round it.
    float reach = acos(clamp(up, -1.0, 1.0));
    body = mix(body, NAVY * 0.45, 1.0 - smoothstep(0.36 - soft, 0.36 + soft, reach));
    body = mix(body, mix(NAVY, BLUE, 0.55), 1.0 - smoothstep(0.30 - soft, 0.30 + soft, reach));

    // Light: a soft key from the upper left, and the bright streak that grooves give a record.
    vec3 key = normalize(vec3(-0.45, 0.62, 0.65));
    float lit = max(dot(n, key), 0.0);
    vec3 along = normalize(cross(axis, n));
    vec3 h = normalize(key + vec3(0.0, 0.0, 1.0));
    float across = dot(along, h);
    float streak = pow(max(1.0 - across * across, 0.0), 22.0) * smoothstep(0.0, 0.5, lit);
    body *= 0.42 + 0.95 * lit + 0.45 * thinking;
    body += BLUE * streak * (0.30 + 0.12 * cos(lat * 114.0) * seen);

    // Staff lines. They swing like strings while it speaks.
    float swing = speaking * level * 0.075 * sin(lon * 6.0 + time * 13.0);
    float wave = 0.045 * sin(lon * 2.0) + swing;
    float s = lat - wave;
    float lines = 0.0;
    for (int i = -2; i <= 2; i++) {
      lines = max(lines, line(s - float(i) * GAP, 0.007 + soft * 0.30, soft * 0.8));
    }
    float shade = 0.35 + 0.75 * lit;
    body = mix(body, INDIGO * shade, lines * (0.62 + 0.25 * thinking));

    float fine = max(soft, edge / n.z);
    float notes = note(lon, s, 1.15, -1.0, 1.0, fine);
    notes = max(notes, note(lon, s, 2.35, 0.0, 1.0, fine));
    notes = max(notes, note(lon, s, -2.60, -2.0, 1.0, fine));
    notes = max(notes, note(lon, s, -1.30, 0.5, 1.0, fine));
    body = mix(body, vec3(0.93, 0.95, 1.0) * (0.60 + 0.50 * lit), notes);

    // The amber note and the light it throws on the surface around it.
    float amber = note(lon, s, 0.0, -1.0, 1.25, fine);
    vec2 away = vec2(turn(lon) * cos(lat), s + GAP);
    float warm = exp(-dot(away, away) * 9.0);
    body += AMBER * warm * (0.26 + 0.35 * level * speaking);
    body = mix(body, AMBER * (0.75 + 0.45 * lit), amber);

    // A small amber light in the middle of the label, so there is always one in view.
    float lamp = 1.0 - smoothstep(0.085 - soft, 0.085 + soft, reach);
    body += AMBER * exp(-reach * reach * 22.0) * (0.22 + 0.30 * thinking + 0.35 * level * speaking);
    body = mix(body, AMBER * 1.08, lamp);

    // Rim, and one small highlight.
    float rim = pow(1.0 - n.z, 2.6);
    body += mix(BLUE, INDIGO, 0.5) * rim * (0.55 + 0.35 * thinking + 0.30 * level * speaking);
    float gleam = pow(max(dot(n, normalize(vec3(-0.42, 0.60, 0.72))), 0.0), 42.0);
    body += vec3(0.80, 0.86, 1.0) * gleam * 0.34;

    color = mix(color, body, inside);
    alpha = mix(alpha, 1.0, inside);
  }

  gl_FragColor = vec4(min(color, vec3(alpha)), alpha);
}`;
