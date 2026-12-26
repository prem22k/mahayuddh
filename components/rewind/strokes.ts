/** Hand-drawn lines as SVG paths. The same seed always draws the same line. */

/** Small steady differences, so no two strokes match but every visit draws the same ones. */
export const wobble = (seed: number, by = 1) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2 * by;
};

/** A smooth line through points, the way a hand joins them. */
export function through(points: [number, number][]): string {
  const p = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  const n = (v: number) => v.toFixed(1);
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
}

/** A circle drawn round something: a turn and a bit, ending outside where it began. */
export function ring(w: number, h: number, seed = 1): string {
  const points: [number, number][] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = -2.5 + t * Math.PI * 2 * 1.13;
    const r = 0.94 + t * 0.09 + wobble(seed + i, 0.012);
    points.push([w / 2 + Math.cos(a) * (w / 2) * r, h / 2 + Math.sin(a) * (h / 2) * r]);
  }
  return through(points);
}

export function underline(w: number, seed = 1, y = 4): string {
  return through([0, 0.3, 0.65, 1].map((t, i) => [t * w, y + wobble(seed + i, 1.3) - t * 1.5]));
}

export function tick(x: number, y: number, seed: number, size = 1): string {
  const w = (v: number) => (v * size).toFixed(1);
  return `M${x.toFixed(1)} ${(y + wobble(seed, 0.6)).toFixed(1)}l${w(2.4 + wobble(seed + 1, 0.4))} ${w(4 + wobble(seed + 2, 0.5))}l${w(5 + wobble(seed + 3, 0.8))} ${w(-9.5 + wobble(seed + 4, 1.2))}`;
}
