import { loadFace } from "@/components/cards/photo";
import { graphemes } from "@/lib/pictureText";
import { TRACK, type Plate, type Press } from "./plate";
import { VIEWS, type View } from "./scene";
import type { Cut } from "./widths";

/**
 * Literata changes shape with its size, and the server's two files are fixed at
 * these. Letters are drawn at the file's size and scaled, so both agree.
 */
const FONT: Record<Cut, { at: number; weight: number }> = { title: { at: 72, weight: 700 }, small: { at: 36, weight: 600 } };
const fontOf = (cut: Cut, face: string) => `${FONT[cut].weight} ${FONT[cut].at}px ${face}`;

export const loadLetters = (face: string) => Promise.all((["title", "small"] as const).map((cut) => loadFace(`${FONT[cut].weight} ${FONT[cut].at}px`, face)));

/** Draws a plate as flat colour for the press: red foil, green pressed, blue print. */
export function paintPlate(canvas: HTMLCanvasElement, plate: Plate, view: View, face: string) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  pressOnto(canvas, plate.presses, view, face, undefined, plate.print);
}

/** Adds presses to a plate that is painted already. `landed` says how far down each one is, 0 to 1, while they land one after another. */
export function pressOnto(canvas: HTMLCanvasElement, presses: Press[], view: View, face: string, landed?: (press: Press) => number, print: Plate["print"] = []) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const { width, scale, x, y } = VIEWS[view];
  const k = (canvas.width / width) * scale;

  const write = (text: string, tx: number, ty: number, size: number, cut: Cut) => {
    const { at } = FONT[cut];
    const s = (size / at) * k;
    ctx.setTransform(s, 0, 0, s, (tx - x) * k, (ty - y) * k);
    ctx.font = fontOf(cut, face);
    // Letter by letter: Safari has no letter spacing on canvas. Measured from the start of the line, so
    // pairs still sit close, and with a non-joiner between letters, so "Th" isn't measured as one.
    const letters = graphemes(text);
    const upTo = (i: number) => ctx.measureText(letters.slice(0, i).join("\u200c")).width + i * TRACK * at;
    const places = letters.map((_, i) => upTo(i));
    const wide = upTo(letters.length) - TRACK * at;
    letters.forEach((c, i) => ctx.fillText(c, places[i] - wide / 2, 0));
  };

  for (const p of presses) {
    const down = landed ? landed(p) : 1;
    if (down <= 0) continue;
    ctx.globalAlpha = Math.min(1, down * 1.6);
    // It comes down from a little above the cloth.
    const size = p.size * (1 + (1 - down) * (p.kind === "words" ? 0.12 : 0.5));
    ctx.fillStyle = p.kind === "words" || p.foil ? "#f00" : "#0f0";
    if (p.kind === "words") write(p.text, p.x, p.y, size, p.cut);
    else {
      const s = (size / 24) * k;
      ctx.setTransform(s, 0, 0, s, (p.x - x) * k - 12 * s, (p.y - y) * k - 12 * s);
      ctx.fill(new Path2D(p.d), "evenodd");
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#00f";
  for (const line of print) write(line.text, line.x, line.y, line.size, "small");
}
