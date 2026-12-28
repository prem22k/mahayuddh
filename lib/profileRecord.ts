/**
 * What a profile page shows, worked out from what the database function
 * profile_record answers. Pure, so every case is tested.
 */
import { ROADMAP_PARTS } from "@/content/primers/roadmap";
import { daysHere, leetcodeDays, type DoneHere } from "@/lib/rewind";
import type { ConnectSite } from "@/lib/siteAccounts";

/** The parts of the page its owner can hide, by the names the database knows them. */
export type ProfilePart = "activity" | "solved" | "patterns" | "ratings" | "sites" | "github";

export type RecordSite = "leetcode" | ConnectSite;

export interface SiteCount {
  site: RecordSite;
  easy: number;
  medium: number;
  hard: number;
  /** The site hasn't given these a level. */
  unrated: number;
  /** Connected, but its solves haven't been read yet. */
  waiting: boolean;
}

/** A null part is hidden by its owner. An empty one is shown, with nothing in it. */
export interface ProfileRecord {
  name: string;
  avatar: string | null;
  joined: string;
  /** The first day of these twelve months, and today, in India. */
  from: string;
  today: string;
  days: { day: string; leetcode: boolean }[] | null;
  /** Whether the patterns are shown. */
  patterns: boolean;
  /** The questions behind every solve a site has shown us, whatever the year. Null for anyone but their owner and our server. */
  keys: string[] | null;
  solved: SiteCount[] | null;
  ratings: { site: RecordSite; rating: number; best: number | null }[] | null;
  sites: { site: RecordSite; handle: string }[] | null;
  /** The parts others don't get. Only the owner is told. */
  hidden: ProfilePart[] | null;
}

/** "checked" came from the site itself. "own" is on our record or marked by hand, and only its owner sees it. */
export type Mark = "checked" | "own";

/** Every marked day of the twelve months. `done` is left out for anyone but the owner. */
export function yearMarks(
  r: { from: string; today: string; days: NonNullable<ProfileRecord["days"]> },
  calendar: Record<string, number> | null,
  done: DoneHere | null
): Map<string, Mark> {
  const range = { start: r.from, last: r.today };
  const marks = new Map<string, Mark>();
  if (done) for (const day of Object.keys(daysHere(done, range, calendar))) marks.set(day, "own");
  // LeetCode's own calendar has all its days. The ones we saw ourselves are the same solves.
  for (const d of r.days) if (!calendar || !d.leetcode) marks.set(d.day, "checked");
  for (const day of Object.keys(leetcodeDays(calendar ?? {}, range))) marks.set(day, "checked");
  return marks;
}

export interface MonthRow {
  /** "2026-03" */
  month: string;
  /** Days of it before the register began: nobody was away before they came. */
  before: number;
  /** One for each day of the month that has come, with null for a day without a mark. */
  days: (Mark | null)[];
  total: number;
}

/**
 * A row for each month, from the first one with a mark. With no marks, only this month.
 * The register begins on the day they joined, or on their first mark if a site shows an earlier one.
 */
export function monthRows(marks: ReadonlyMap<string, Mark>, joined: string, today: string): MonthRow[] {
  const first = [...marks.keys()].sort()[0] ?? today;
  const start = first < joined ? first : joined;
  const rows: MonthRow[] = [];
  const last = today.slice(0, 7);
  for (let month = first.slice(0, 7); month <= last; ) {
    const [y, m] = month.split("-").map(Number);
    const length = month === last ? Number(today.slice(8)) : new Date(Date.UTC(y, m, 0)).getUTCDate();
    const days = Array.from({ length }, (_, i) => marks.get(`${month}-${String(i + 1).padStart(2, "0")}`) ?? null);
    rows.push({ month, before: start.startsWith(month) ? Number(start.slice(8)) - 1 : 0, days, total: days.filter(Boolean).length });
    month = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
  }
  return rows;
}

export interface PatternChapter {
  title: string;
  started: number;
  patterns: { slug: string; name: string; solved: number }[];
}

/** The roadmap's chapters, with how many of these questions use each pattern. */
export function patternChapters(keys: string[], questions: { key: string; topics: string[] }[]): PatternChapter[] {
  const solved = new Set(keys);
  const counts = new Map<string, number>();
  for (const q of questions) if (solved.has(q.key)) for (const id of q.topics) counts.set(id, (counts.get(id) ?? 0) + 1);
  return ROADMAP_PARTS.map(({ title, patterns }) => {
    const list = patterns.map((p) => ({ slug: p.slug, name: p.pattern, solved: counts.get(p.slug) ?? 0 }));
    return { title, started: list.filter((p) => p.solved > 0).length, patterns: list };
  });
}

/** Whether others find anything on your page, so that a link to it is worth sending. */
export function othersSee({
  record: r,
  marks,
  chapters,
  github,
}: {
  record: Pick<ProfileRecord, "solved" | "ratings" | "sites" | "hidden">;
  marks: ReadonlyMap<string, Mark> | null;
  chapters: PatternChapter[] | null;
  github?: object | null;
}): boolean {
  const there: Record<ProfilePart, boolean> = {
    activity: [...(marks?.values() ?? [])].includes("checked"),
    solved: !!r.solved?.some((s) => s.easy + s.medium + s.hard + s.unrated > 0),
    patterns: !!chapters?.some((c) => c.started > 0),
    ratings: !!r.ratings?.length,
    sites: !!r.sites?.length,
    github: !!github,
  };
  return (Object.keys(there) as ProfilePart[]).some((part) => there[part] && !r.hidden?.includes(part));
}
