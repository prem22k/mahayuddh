import { graphemes } from "@/lib/pictureText";
import { COVER } from "./book3d";

/** The title stands level at the head of every spine; the name runs down from here. */
const NAME_FROM = 452;
const TITLE = ["How I", "Learned", "to Code"];
const TITLE_BASE = 122;

/** Scripts whose letters join, or lean on each other, can only be drawn as whole words. */
export const joins = (text: string) => /[^\P{L}\p{Script=Latin}]/u.test(text);

/** Draws a spine as flat colour for the press: red where foil goes. `landed` says how far down the last letter is, 0 to 1. */
export function paintSpine(canvas: HTMLCanvasElement, name: string, thick: number, face: string, landed = 1) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const k = canvas.width / thick;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f00";

  /** Letters close together, the way the cover sets them. Returns how wide the line is. */
  const line = (text: string, size: number, weight: number, draw: (part: string, x: number, last: boolean) => void) => {
    ctx.font = `${weight} ${size}px ${face}`;
    const track = -0.022 * size;
    if (joins(text)) {
      draw(text, 0, true);
      return ctx.measureText(text).width;
    }
    const letters = graphemes(text);
    const upTo = (i: number) => ctx.measureText(letters.slice(0, i).join("\u200c")).width + i * track;
    letters.forEach((c, i) => draw(c, upTo(i), i === letters.length - 1));
    return upTo(letters.length) - track;
  };
  const nothing = () => {};

  // The widest line fills the spine, less the round of both its edges; thin books get smaller words.
  const size = Math.min(54, ((thick - 66) / line("Learned", 100, 700, nothing)) * 100);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  TITLE.forEach((text, i) => {
    const wide = line(text, size, 700, nothing);
    line(text, size, 700, (c, x) => ctx.fillText(c, thick / 2 - wide / 2 + x, TITLE_BASE + i * size * 1.03));
  });

  if (!name) return;
  const room = COVER.height - NAME_FROM - 58;
  const big = Math.min(thick * 0.56, (room / line(name, 100, 700, nothing)) * 100);
  // Turned a quarter: reading down, the letters' feet are on the left.
  const foot = thick / 2 - big * 0.24;
  line(name, big, 700, (c, x, last) => {
    const down = last ? landed : 1;
    if (down <= 0) return;
    const wide = ctx.measureText(c).width;
    const s = 1 + (1 - down) * 0.3;
    ctx.globalAlpha = Math.min(1, down * 1.6);
    ctx.setTransform(0, k * s, -k * s, 0, (foot + big * 0.3 * (1 - s)) * k, (NAME_FROM + x + (wide * (1 - s)) / 2) * k);
    ctx.fillText(c, 0, 0);
  });
  ctx.globalAlpha = 1;
}
