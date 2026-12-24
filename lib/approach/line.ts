type Point = [x: number, y: number];

/** Points on every drawing. The same number on each, so one can turn into another. */
const COUNT = 520;

/** Walks along the corners and puts the points at equal distances. */
function walk(corners: Point[]): Point[] {
  const along = [0];
  for (let i = 1; i < corners.length; i++) {
    along.push(along[i - 1] + Math.hypot(corners[i][0] - corners[i - 1][0], corners[i][1] - corners[i - 1][1]));
  }
  const total = along[along.length - 1];
  let leg = 1;
  return Array.from({ length: COUNT }, (_, i) => {
    const d = (total * i) / (COUNT - 1);
    while (leg < corners.length - 1 && along[leg] < d) leg++;
    const t = (d - along[leg - 1]) / (along[leg] - along[leg - 1]);
    const [ax, ay] = corners[leg - 1];
    const [bx, by] = corners[leg];
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  });
}

const curve = (at: (t: number) => Point) => walk(Array.from({ length: 1600 }, (_, i) => at(i / 1599)));

/** A knot with two loose ends. */
const tangle = curve((t) => {
  const pull = Math.sin(Math.PI * t) ** 1.4;
  return [
    24 + 352 * t + pull * (118 * Math.sin(2 * Math.PI * 4.3 * t + 0.6) + 26 * Math.sin(2 * Math.PI * 9.1 * t)),
    200 + pull * (122 * Math.sin(2 * Math.PI * 5.4 * t) + 34 * Math.cos(2 * Math.PI * 8.2 * t)),
  ];
});

/** A page: its bar, a picture with a cross through it, and two rows. */
const wireframe = walk([
  [32, 72],
  [368, 72],
  [368, 328],
  [32, 328],
  [32, 72],
  [32, 112],
  [368, 112],
  [212, 112],
  [212, 252],
  [32, 252],
  [212, 112],
  [32, 112],
  [212, 252],
  [368, 252],
  [368, 182],
  [212, 182],
]);

/** Three layers of one block: screen, API, AI. */
const layers = walk([
  [200, 48],
  [352, 110],
  [200, 172],
  [48, 110],
  [200, 48],
  [352, 110],
  [352, 194],
  [200, 256],
  [48, 194],
  [48, 110],
  [48, 278],
  [200, 340],
  [200, 172],
  [200, 340],
  [352, 278],
  [352, 194],
]);

/** The groove of a record, from the edge to the label. */
const groove = curve((t) => {
  const turns = 9;
  const r = 168 - 112 * Math.min(1, (t * (turns + 1)) / turns);
  const angle = 2 * Math.PI * (turns + 1) * t - Math.PI / 2;
  return [200 + r * Math.cos(angle), 200 + r * Math.sin(angle)];
});

/** One line, four times: the steps of `approach` in lib/content.ts, in order. */
export const SHAPES = [tangle, wireframe, layers, groove];

export const mix = (a: Point[], b: Point[], t: number): Point[] => a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

export const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
