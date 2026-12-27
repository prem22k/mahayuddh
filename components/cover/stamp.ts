import { CASE, CLOTH_LUM, PAGES, paintsOf, PHOTO, RIBBON, SHADOW_LUM, TABLE_LUM, VIEWS, type Look, type View } from "./scene.ts";

/** Pixels in rows, `step` bytes each. */
export interface Pixels {
  data: Uint8Array | Uint8ClampedArray;
  step: number;
}

/** How much of a pixel lies inside a box whose spine and open sides have their own corners. */
function inside(x: number, y: number, [x0, y0, x1, y1, spine, open]: readonly number[]): number {
  const r = x > (x0 + x1) / 2 ? open : spine;
  const cx = Math.max(x0 + r, Math.min(x1 - r, x));
  const cy = Math.max(y0 + r, Math.min(y1 - r, y));
  return unit(r - Math.hypot(x - cx, y - cy) + 0.5);
}

const bend = ([a, b, c]: readonly number[], d: number) => a + b * d + c * d * d;
const unit = (n: number) => Math.max(0, Math.min(1, n));

/**
 * Presses a plate into the photographed book and returns RGBA. `photo` is grey;
 * the plate is red where foil goes, green where the cloth is only pressed, and
 * blue where the table is printed. A picture may be smaller than its view, never
 * another shape. The graphics chip does the same in press.ts: change both together.
 */
export function stampCover(photo: Pixels, plate: Pixels, width: number, height: number, view: View, look: Look): Uint8ClampedArray {
  const { x: left, y: top, scale: full, width: whole } = VIEWS[view];
  const scale = (full * width) / whole;
  const { cloth, table, ribbon, print, light, ramp } = paintsOf(look);
  const bare = view === "book";
  const out = new Uint8ClampedArray(width * height * 4);
  // The rims of a pressed shape are two photo pixels wide.
  const rim = Math.max(1, Math.round(2 * scale));
  const back = (rim * width + rim) * plate.step;
  const weave = 1.15 + (1 - light) * 0.55;

  for (let py = 0, n = 0; py < height; py++) {
    const y = top + (py + 0.5) / scale;
    for (let px = 0; px < width; px++, n++) {
      const x = left + (px + 0.5) / scale;
      const lum = photo.data[n * photo.step];
      const at = n * plate.step;
      const onCase = inside(x, y, CASE);
      let r = 0;
      let g = 0;
      let b = 0;
      let alpha = 1;

      if (onCase < 1) {
        const k = (lum / TABLE_LUM) * 0.95;
        [r, g, b] = [table[0] * k, table[1] * k, table[2] * k];
        const leaf = inside(x, y, PAGES);
        if (leaf > 0) {
          const p = lum / 205;
          r += (244 * p - r) * leaf;
          g += (236 * p - g) * leaf;
          b += (219 * p - b) * leaf;
        }
        const d = y - RIBBON.top;
        const along = d - (x - RIBBON.left[0]) * RIBBON.slope;
        const on = unit(x - bend(RIBBON.left, d) + 0.5) * unit(bend(RIBBON.right, d) - x + 0.5) * unit(d + 0.5) * unit(RIBBON.end - RIBBON.top - along + 0.5);
        if (on > 0) {
          const p = lum / 222;
          r += (ribbon[0] * p - r) * on;
          g += (ribbon[1] * p - g) * on;
          b += (ribbon[2] * p - b) * on;
        }
        const ink = plate.data[at + 2] / 255;
        r += (print[0] - r) * ink;
        g += (print[1] - g) * ink;
        b += (print[2] - b) * ink;
        if (bare) {
          // The shadow is black laid thinly, and the photo's right edge must not cut it off.
          const seen = Math.max(onCase, leaf, on);
          alpha = seen + (1 - seen) * unit(1 - lum / SHADOW_LUM) * unit((PHOTO.width - x) / 80);
          const k = alpha ? seen / alpha : 0;
          [r, g, b] = [r * k, g * k, b * k];
        }
      }

      if (onCase > 0) {
        const lit = lum / CLOTH_LUM;
        const woven = Math.pow(lit, weave);
        const haze = (1 - light) * 10 * (lit - 0.8);
        const edge = py >= rim && py < height - rim && px >= rim && px < width - rim;
        const foil = plate.data[at] / 255;
        const blind = plate.data[at + 1] / 255;
        const foilBefore = edge ? plate.data[at - back] / 255 : foil;
        const foilAfter = edge ? plate.data[at + back] / 255 : foil;
        const blindBefore = edge ? plate.data[at - back + 1] / 255 : blind;
        // Pressed in: the far rim catches the light, the near one is in shade.
        const glint = 60 * (Math.max(0, foilBefore - foil) + Math.max(0, blindBefore - blind)) * (0.4 + light);
        const dark = (1 - 0.34 * blind) * (1 - 0.45 * Math.max(0, foilAfter - foil));
        let cr = (cloth[0] * woven + haze) * dark + glint;
        let cg = (cloth[1] * woven + haze) * dark + glint;
        let cb = (cloth[2] * woven + haze) * dark + glint;
        if (foil > 0) {
          const t = 0.5 + ((x - 571) * 0.55 + (y - 820)) / 1500 + 0.03 * Math.sin(x / 170 + y / 300) + (lit - 1) * 0.24;
          const from = Math.floor((t - Math.floor(t)) * 256) * 3;
          const shine = (0.86 + 0.14 * lit) * (1 - 0.35 * Math.max(0, foil - foilBefore));
          cr += (ramp[from] * shine - cr) * foil;
          cg += (ramp[from + 1] * shine - cg) * foil;
          cb += (ramp[from + 2] * shine - cb) * foil;
        }
        r += (cr - r) * onCase;
        g += (cg - g) * onCase;
        b += (cb - b) * onCase;
      }

      out[n * 4] = r;
      out[n * 4 + 1] = g;
      out[n * 4 + 2] = b;
      out[n * 4 + 3] = alpha * 255;
    }
  }
  return out;
}
