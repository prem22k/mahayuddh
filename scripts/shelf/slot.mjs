// Light inside the gap, traced: wall, board, the book on each side and the one that leans. Writes slot.png.
import path from "node:path";
import sharp from "sharp";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
const GAP = 226, H = 1266, DEEP = 876, NEXT = 228, REST = 3;
const X0 = -113, X1 = 113 + NEXT + REST, TOP = -H - 40, BOTTOM = 0, K = 0.6;
const W = Math.round((X1 - X0) * K), HH = Math.round((BOTTOM - TOP) * K);
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const canvas = lin("#eceae4");
const RHO = 0.82;
const cloth = (h) => lin(h).map((c, i) => (c / canvas[i]) * RHO);
const WALL = [RHO, RHO, RHO];
const lean = -Math.asin((GAP - 4) / H);
const [cl, sl] = [Math.cos(lean), Math.sin(lean)];
const SUN = (() => { const v = [-0.455, -0.565, 0.688]; const n = Math.hypot(...v); return v.map((x) => x / n); })();
const sky = (x, y, z) => 0.62 + 1.5 * Math.exp(5 * (x * SUN[0] + y * SUN[1] + z * SUN[2] - 1));

// [x0,x1,y0,y1,z0,z1,color, tilted?]
const boxes = [
  { b: [X0 - 214, X0, -H, 0, -DEEP, 0], c: cloth("#b3293a") },
  { b: [X1, X1 + 216, -H, 0, -DEEP, 0], c: cloth("#1f2533") },
  { b: [0, NEXT, -H, 0, -DEEP, 0], c: cloth("#f3b52f"), t: true },
];
const BACK = -DEEP - 24;
const hit = { t: 0, n: [0, 0, 0], c: null };
function trace(o, d) {
  let best = 1e9, c = null, nx = 0, ny = 0, nz = 0;
  if (d[2] < 0) { const t = (BACK - o[2]) / d[2]; if (t > 1e-3 && t < best) { best = t; c = WALL; nx = 0; ny = 0; nz = 1; } }
  if (d[1] > 0) { const t = -o[1] / d[1]; const z = o[2] + d[2] * t; if (t > 1e-3 && t < best && z < 60) { best = t; c = WALL; nx = 0; ny = -1; nz = 0; } }
  for (const x of boxes) {
    let ox = o[0], oy = o[1], dx = d[0], dy = d[1];
    if (x.t) { const px = ox - GAP / 2; ox = px * cl + oy * sl; oy = -px * sl + oy * cl; const q = dx; dx = q * cl + dy * sl; dy = -q * sl + dy * cl; }
    let lo = 1e-3, hi = best, ax = -1, sg = 0;
    const O = [ox, oy, o[2]], V = [dx, dy, d[2]];
    let ok = true;
    for (let a = 0; a < 3; a++) {
      const inv = 1 / V[a];
      let t0 = (x.b[a * 2] - O[a]) * inv, t1 = (x.b[a * 2 + 1] - O[a]) * inv, s = -1;
      if (t0 > t1) { [t0, t1] = [t1, t0]; s = 1; }
      if (t0 > lo) { lo = t0; ax = a; sg = s; }
      if (t1 < hi) hi = t1;
      if (lo > hi) { ok = false; break; }
    }
    if (ok && ax >= 0 && lo < best) {
      best = lo; c = x.c;
      let n = [0, 0, 0]; n[ax] = sg;
      if (x.t) n = [n[0] * cl - n[1] * sl, n[0] * sl + n[1] * cl, n[2]];
      [nx, ny, nz] = n;
    }
  }
  hit.t = best; hit.n = [nx, ny, nz]; hit.c = c;
  return c !== null;
}
function bounce(n) {
  const u = Math.random(), v = Math.random() * 2 * Math.PI, r = Math.sqrt(u);
  const a = Math.abs(n[0]) > 0.5 ? [0, 1, 0] : [1, 0, 0];
  let t = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  const l = Math.hypot(...t); t = t.map((x) => x / l);
  const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  const [p, q, w] = [r * Math.cos(v), r * Math.sin(v), Math.sqrt(1 - u)];
  return [p * t[0] + q * b[0] + w * n[0], p * t[1] + q * b[1] + w * n[1], p * t[2] + q * b[2] + w * n[2]];
}
function radiance(o, d) {
  let r = 1, g = 1, b = 1;
  for (let i = 0; i < 7; i++) {
    if (!trace(o, d)) { const s = sky(...d); return [r * s, g * s, b * s]; }
    const { t, n, c } = hit;
    o = [o[0] + d[0] * t + n[0] * 0.01, o[1] + d[1] * t + n[1] * 0.01, o[2] + d[2] * t + n[2] * 0.01];
    r *= c[0]; g *= c[1]; b *= c[2];
    d = bounce(n);
  }
  return [0, 0, 0];
}
const EYE = [0, -1200, 5400];
if (isMainThread) {
  // What an open wall gives back, so that far from the books the picture is the page's own colour.
  let e = 0; const N = 400000;
  for (let i = 0; i < N; i++) e += sky(...bounce([0, 0, 1]));
  const open = (e / N) * RHO;
  const jobs = 8, sum = new Float64Array(W * HH * 3), SPP = 90;
  await Promise.all(Array.from({ length: jobs }, () => new Promise((done, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: SPP });
    w.on("message", (m) => { m.forEach((v, i) => (sum[i] += v)); done(); }); w.on("error", bad);
  })));
  const px = Buffer.alloc(W * HH * 3);
  for (let i = 0; i < W * HH * 3; i++) {
    const v = Math.min(1, (sum[i] / jobs / open) * canvas[i % 3]);
    px[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  }
  await sharp(px, { raw: { width: W, height: HH, channels: 3 } }).median(3).png().toFile(path.join(import.meta.dirname, "drawn/slot.png"));
  console.log(W, HH);
} else {
  const sum = new Float64Array(W * HH * 3);
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0;
    for (let s = 0; s < workerData; s++) {
      const p = [X0 + (x + Math.random()) / K, TOP + (y + Math.random()) / K, 0];
      const d = [p[0] - EYE[0], p[1] - EYE[1], -EYE[2]]; const l = Math.hypot(...d);
      // Start at the front of the shelf: what leans there is laid over the picture later.
      const [q, u, v] = radianceFrom(p, d.map((k) => k / l));
      r += q; g += u; b += v;
    }
    const i = (y * W + x) * 3; sum[i] = r / workerData; sum[i + 1] = g / workerData; sum[i + 2] = b / workerData;
  }
  parentPort.postMessage(sum);
}
function radianceFrom(p, d) {
  // The leaning book is only a shadow maker for the first ray.
  const keep = boxes.pop();
  const seen = trace(p, d);
  const first = seen ? { t: hit.t, n: hit.n, c: hit.c } : null;
  boxes.push(keep);
  if (!first) { const s = sky(...d); return [s, s, s]; }
  const o = [p[0] + d[0] * first.t + first.n[0] * 0.01, p[1] + d[1] * first.t + first.n[1] * 0.01, p[2] + d[2] * first.t + first.n[2] * 0.01];
  const [r, g, b] = radiance(o, bounce(first.n));
  return [r * first.c[0], g * first.c[1], b * first.c[2]];
}
