import { cut, legible } from "../../lib/pictureText.ts";
import { solvedCount, type Rewind } from "../../lib/rewind.ts";
import { MARKS, type MarkName } from "./marks.ts";
import { layPlate, MOON, type Plate } from "./plate.ts";
import type { Look, View } from "./scene.ts";

/** A year as its cover shows it. This much, and no more, travels inside a shared link. */
export interface CoverYear {
  year: number;
  name: string;
  title: string;
  mark: MarkName;
  /** How many days of each of the 52 weeks had practice. */
  weeks: number[];
  present: number;
  solved: number;
}

const DAY_MS = 86_400_000;

/** The last week takes the year's odd days, so there are always 52. */
export function weeksOf(r: Pick<Rewind, "year" | "days">): number[] {
  const weeks = Array<number>(52).fill(0);
  const jan1 = Date.UTC(r.year, 0, 1);
  for (const day of Object.keys(r.days)) {
    const week = Math.min(51, Math.floor((Date.parse(`${day}T00:00:00Z`) - jan1) / DAY_MS / 7));
    if (week >= 0 && weeks[week] < 7) weeks[week]++;
  }
  return weeks;
}

export const coverOf = (r: Rewind, { title, mark }: { title: string; mark: MarkName }): CoverYear => ({
  year: r.year,
  name: cut(r.name, 24),
  title,
  mark,
  weeks: weeksOf(r),
  present: r.present,
  solved: solvedCount(r),
});

const bind = (cloth: Look["cloth"], foil: Look["foil"]): Look => ({ cloth, foil });
/** The cloth and foil each kind of year is bound in. */
const BOUND_IN: Record<MarkName, Look> = {
  moon: bind("blue", "silver"),
  sunrise: bind("gold", "ink"),
  boomerang: bind("red", "gold"),
  kite: bind("blue", "gold"),
  leaf: bind("green", "gold"),
  peak: bind("red", "gold"),
  clover: bind("green", "gold"),
  bulb: bind("gold", "ink"),
  firework: bind("blue", "gold"),
  snail: bind("green", "silver"),
  candle: bind("red", "gold"),
  drop: bind("blue", "silver"),
  drum: bind("blue", "silver"),
  nib: bind("white", "ink"),
  chai: bind("red", "gold"),
  question: bind("gold", "ink"),
  book: bind("red", "gold"),
  sprout: bind("green", "gold"),
  link: bind("blue", "gold"),
  tick: bind("gold", "ink"),
};
/** Black and gold can't be picked. It is for years with this many days of practice. */
export const BLACK_FROM = 100;
export const lookOf = (y: Pick<CoverYear, "mark" | "present">): Look => (y.present >= BLACK_FROM ? bind("black", "gold") : BOUND_IN[y.mark]);

const count = (n: number, one: string) => `${n.toLocaleString("en-IN")} ${one}${n === 1 ? "" : "s"}`;
export const factsOf = (y: CoverYear) => [
  `${count(y.present, "day")} of practice in ${y.year}`,
  ...(y.solved ? [`${count(y.solved, "question")} solved`] : []),
];

/** The cover in words, for someone who can't see it. */
export const sayCover = (y: CoverYear) => `A book called ${y.title}. ${[y.name, ...factsOf(y)].filter(Boolean).join(", ")}.`;

/** At the foot, an address short enough to type off someone's story: next.config.ts sends /2026 to the reader's own year. */
export const yearPlate = (y: CoverYear, view: View, host: string): Plate =>
  layPlate(
    { title: y.title, name: legible(y.name), facts: factsOf(y), foot: `${host}/${y.year}`, under: "What would yours be called?" },
    y.weeks,
    y.mark === "moon" ? MOON : MARKS[y.mark],
    view
  );
