/** Invented years, for the tests of what a year is called and of what its cards say. */
import { buildRewind } from "../../lib/rewind.ts";

export const NOW = Date.parse("2026-12-26T12:00:00+05:30");
export const NEW_YEARS_EVE = Date.parse("2026-12-31T21:00:00+05:30");
export const at = (day, time = "20:00:00") => `2026-${day}T${time}+05:30`;
/** `n` days in a row, as "03-09". */
export const from = (first, n = 1) => Array.from({ length: n }, (_, i) => new Date(Date.parse(`2026-${first}T00:00:00Z`) + i * 86_400_000).toISOString().slice(5, 10));
export const all = from("01-01", 360);
export const weekdayOf = (day) => new Date(`2026-${day}T00:00:00Z`).getUTCDay();

export const problems = { ladder: { title: "Word Ladder", level: "Hard", topics: ["Graph"] }, orders: { title: "Big Orders", level: "Easy", topics: ["Database"] } };
export const event = (slug, kind, day, time, extra) => ({ slug, kind, at: at(day, time), sec: null, imported: false, battleId: null, ...extra });
export const year = (over) =>
  buildRewind({
    year: 2026, now: NOW, name: "Meera", joinedAt: "2025-01-01T00:00:00Z", leetcode: "none", calendar: null,
    events: [], sessions: [], external: [], lessonsReadAt: [], squad: null, problems, paths: {}, ...over,
  });
/** A year of which only LeetCode's calendar is known: tries by day, or days with as many tries each. */
export const lc = (days, tries = 1, over) => {
  const counts = Array.isArray(days) ? days.map((d) => [d, tries]) : Object.entries(days);
  return year({ leetcode: "yes", calendar: Object.fromEntries(counts.map(([d, n]) => [String(Date.parse(`2026-${d}T00:00:00Z`) / 1000), n])), ...over });
};

/** The same numbers every run. */
export const randomFrom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
