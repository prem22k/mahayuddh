import { FACE, VIEWS, type View } from "./scene.ts";
import { emsOf, type Cut } from "./widths.ts";

/** The order things are pressed in: each week's foil is its own place, 0 to 51. The blank marks are there from the start. */
export const STEP = { blank: -1, title: 52, name: 53, facts: 54, foot: 55 } as const;

/** One thing pressed into the cloth. `x` is its middle; `y` is the middle of a mark and the baseline of words. */
export type Press = { step: number; x: number; y: number; size: number } & (
  | { kind: "mark"; d: string; foil: boolean }
  | { kind: "words"; text: string; cut: Cut }
);

export interface Plate {
  presses: Press[];
  /** Printed on the table beside the book, not on the cloth. */
  print: { text: string; x: number; y: number; size: number }[];
}

export interface CoverWords {
  /** Set as large as it goes, broken where that helps. */
  title: string;
  name?: string | null;
  facts?: string[];
  /** The publisher's line at the foot. */
  foot?: string;
  /** A line on the table under the book, only where there is room for it. */
  under?: string;
}

/** Letter spacing of everything on the cover, in ems. */
export const TRACK = -0.022;
const COLS = 10;
const ROWS = 18;
const EDGE = 26;
const cell = { w: (FACE.width - EDGE * 2) / COLS, h: (FACE.height - EDGE * 2) / ROWS };
const middle = FACE.x + FACE.width / 2;
/** Room for words between the two columns of marks. */
const INNER = FACE.width - EDGE * 2 - cell.w * 2 - 18;

const widthOf = (text: string, cut: Cut) => emsOf(text, cut) + TRACK * Math.max(0, text.length - 1);
const sizeFor = (text: string, most: number) => Math.min(most, INNER / widthOf(text, "small"));

const TAILS = /[gjpqyQ,;]/;
const TALL = /[^acegmnopqrsuvwxyz.,\-\s]/;
/** Where letters of one kind stand in a centred line, in ems from its middle. */
function spots(line: string, kind: RegExp) {
  let x = -widthOf(line, "title") / 2;
  return Array.from(line).flatMap((c) => {
    const from = x;
    x += emsOf(c, "title") + TRACK;
    return kind.test(c) ? [[from, x]] : [];
  });
}
/** How far the next line sits below this one: close, unless a tail would touch a tall letter. */
const lead = (line: string, next: string) =>
  spots(line, TAILS).some(([a, b]) => spots(next, TALL).some(([c, d]) => a < d && c < b)) ? 1.02 : 0.9;
const CAPS = 0.73;
const drop = (lines: string[]) => lines.slice(1).reduce((n, next, i) => n + lead(lines[i], next), CAPS);

/** The break that lets the words be largest. Words also break after a hyphen. */
function setLarge(text: string, height: number, most: number): { lines: string[]; size: number } {
  const pieces = text.split(/(?<=-)|\s+/);
  let best = { lines: [text], size: 0 };
  for (let breaks = 0; breaks < 1 << (pieces.length - 1); breaks++) {
    const lines = [pieces[0]];
    for (let i = 1; i < pieces.length; i++) {
      if (breaks & (1 << (i - 1))) lines.push(pieces[i]);
      else lines[lines.length - 1] += (pieces[i - 1].endsWith("-") ? "" : " ") + pieces[i];
    }
    const size = Math.min(most, height / drop(lines), ...lines.map((l) => INNER / widthOf(l, "title")));
    // One more line has to earn its place.
    if (size > best.size * (lines.length > best.lines.length ? 1.06 : 1)) best = { lines, size };
  }
  return best;
}

/** The middles of the 52 places round the edge, clockwise from the top left corner. */
const BORDER = [
  ...Array.from({ length: COLS }, (_, c) => [c, 0]),
  ...Array.from({ length: ROWS - 1 }, (_, r) => [COLS - 1, r + 1]),
  ...Array.from({ length: COLS - 1 }, (_, c) => [COLS - 2 - c, ROWS - 1]),
  ...Array.from({ length: ROWS - 2 }, (_, r) => [0, ROWS - 2 - r]),
].map(([c, r]) => ({ x: FACE.x + EDGE + (c + 0.5) * cell.w, y: FACE.y + EDGE + (r + 0.5) * cell.h }));

const MARK = 55;
const DISC = 9.6;
/** The full moon every other phase is cut from; a mark with this shape waxes instead of growing. */
export const MOON = `M12 ${12 - DISC}A${DISC} ${DISC} 0 1 0 12 ${12 + DISC}A${DISC} ${DISC} 0 1 0 12 ${12 - DISC}Z`;
/** The lit part of a moon, `days` of 7, growing from the right. */
function moon(days: number): string {
  if (days >= 7) return MOON;
  const bulge = Math.abs(1 - (2 * days) / 7) * DISC;
  return `M12 ${12 - DISC}A${DISC} ${DISC} 0 0 1 12 ${12 + DISC}A${bulge.toFixed(2)} ${DISC} 0 0 ${days / 7 < 0.5 ? 0 : 1} 12 ${12 - DISC}Z`;
}

/**
 * Where everything goes. `weeks` is how many days of each of the 52 weeks had
 * practice, and `mark` the shape round the edge: pressed whole into the cloth,
 * then as much foil as there were days.
 */
export function layPlate(words: CoverWords, weeks: number[], mark: string, view: View): Plate {
  const presses: Press[] = BORDER.map((at) => ({ kind: "mark", step: STEP.blank, d: mark, ...at, size: MARK, foil: false }));
  BORDER.forEach((at, step) => {
    const days = Math.min(7, weeks[step] ?? 0);
    if (!days) return;
    if (mark === MOON) presses.push({ kind: "mark", step, d: moon(days), ...at, size: MARK, foil: true });
    else presses.push({ kind: "mark", step, d: mark, ...at, size: MARK * (0.46 + 0.54 * (days / 7)), foil: true });
  });
  const put = (step: number, text: string, y: number, size: number, cut: Cut = "small") =>
    presses.push({ kind: "words", step, text, x: middle, y, size, cut });

  const close = view === "link";
  const facts = words.facts ?? [];
  const nameSize = words.name ? sizeFor(words.name, 60) : 0;
  const under = (nameSize ? 54 + nameSize * CAPS : 0) + (facts.length ? 14 + facts.length * 52 : 0);
  const { lines, size } = setLarge(words.title, (close ? 480 : 860) - under, close ? 190 : 236);
  const centre = close ? VIEWS.link.y + VIEWS.link.height / VIEWS.link.scale / 2 : FACE.y + FACE.height * 0.47;

  let y = centre - (drop(lines) * size + under) / 2 + CAPS * size;
  lines.forEach((line, i) => {
    if (i) y += lead(lines[i - 1], line) * size;
    put(STEP.title, line, y, size, "title");
  });
  if (TAILS.test(lines.at(-1)!)) y += size * 0.12;
  if (words.name) put(STEP.name, words.name, (y += 54 + nameSize * CAPS), nameSize);
  y += 14;
  for (const fact of facts) put(STEP.facts, fact, (y += 52), sizeFor(fact, 42));
  if (words.foot && !close) put(STEP.foot, words.foot, FACE.y + FACE.height - EDGE - cell.h - 50, sizeFor(words.foot, 40));

  const print = view === "story" && words.under ? [{ text: words.under, x: middle + 24, y: 1708, size: 46 }] : [];
  return { presses, print };
}
