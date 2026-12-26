import { graphemes } from "../../lib/pictureText.ts";

/** A story picture is drawn in units of 1080 by 1920, on a canvas whose caller has already scaled it. */
export const STORY = { width: 1080, height: 1920 } as const;

/**
 * One way of setting type. Literata changes shape with its size, so letters are
 * drawn at `at` pixels, 72 for its display cut and 14 for small print, and then
 * scaled to the size they are wanted in.
 */
export interface Cut {
  face: string;
  weight: number;
  at: number;
  italic?: boolean;
  /** Space between letters, in ems. */
  track?: number;
}
export const fontOf = (c: Cut) => `${c.italic ? "italic " : ""}${c.weight} ${c.at}px ${c.face}`;

/** Where each letter starts, and where the line ends, at the cut's own size. */
function measure(ctx: CanvasRenderingContext2D, text: string, cut: Cut) {
  ctx.font = fontOf(cut);
  const track = (cut.track ?? 0) * cut.at;
  const letters = graphemes(text);
  // Letter by letter: Safari has no letter spacing on canvas. Measured from the start of the line, so
  // pairs still sit close, and with a non-joiner between letters, so "Th" isn't measured as one.
  const upTo = (i: number) => ctx.measureText(letters.slice(0, i).join("\u200c")).width + i * track;
  return { letters, starts: letters.map((_, i) => upTo(i)), width: letters.length ? upTo(letters.length) - track : 0 };
}

export function widthOf(ctx: CanvasRenderingContext2D, text: string, size: number, cut: Cut): number {
  return (measure(ctx, text, cut).width * size) / cut.at;
}

/** One line, `y` on its baseline. Uses the canvas's own fill and blending. */
export function write(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, cut: Cut, align: "left" | "center" | "right" = "left") {
  const { letters, starts, width } = measure(ctx, text, cut);
  const from = align === "left" ? 0 : align === "center" ? -width / 2 : -width;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / cut.at, size / cut.at);
  ctx.font = fontOf(cut);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  letters.forEach((c, i) => ctx.fillText(c, from + starts[i], 0));
  ctx.restore();
}
