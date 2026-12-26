import { squadDayKeyFromMs } from "./squadDays.ts";

/** The year being looked back on: this one from December, until then the last one. */
export function rewindYear(now = Date.now()): number {
  const [year, month] = squadDayKeyFromMs(now).split("-").map(Number);
  return month === 12 ? year : year - 1;
}

/** 15 December to 15 January, when the site points people to it. The page itself is always there. */
export function rewindSeason(now = Date.now()): boolean {
  const day = squadDayKeyFromMs(now).slice(5);
  return day >= "12-15" || day <= "01-15";
}
export const SEASON_ENDS = "15 January";

/** The first and last instants of an IST year, for queries. */
export function yearBoundsUTC(year: number) {
  const ist = (y: number) => new Date(Date.parse(`${y}-01-01T00:00:00+05:30`)).toISOString();
  return { from: ist(year), to: ist(year + 1) };
}
