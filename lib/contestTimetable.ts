/**
 * What the contest timetable says: Indian time, day headings, lengths, which
 * rounds suit a first-timer, and the calendar links. Pure, so it can be tested.
 */
export type Platform = "leetcode" | "codeforces" | "codechef" | "atcoder" | "other";

export interface Contest {
  title: string;
  /** ISO 8601, UTC. */
  starts_at: string;
  platform: Platform;
  url: string | null;
  duration_min: number | null;
}

export const SITE: Record<Platform, string> = {
  leetcode: "LeetCode",
  codeforces: "Codeforces",
  codechef: "CodeChef",
  atcoder: "AtCoder",
  other: "Other",
};

/** Each site's own calendar, for when we have nothing to show. */
export const CALENDARS: [Platform, string][] = [
  ["leetcode", "https://leetcode.com/contest/"],
  ["codeforces", "https://codeforces.com/contests"],
  ["codechef", "https://www.codechef.com/contests"],
  ["atcoder", "https://atcoder.jp/contests/"],
];

/** We don't read these sites' calendars: their times are worked out from the usual slot. */
export const isUsualTime = (p: Platform) => p === "leetcode" || p === "codechef";

const FIRST: Partial<Record<Platform, RegExp>> = {
  atcoder: /AtCoder Beginner Contest/i,
  codeforces: /Div\. [34]\b/,
  // \b keeps "Biweekly" out.
  leetcode: /\bWeekly\b/,
  codechef: /\bStarters\b/,
};

export const isFirstContest = (c: Pick<Contest, "platform" | "title">) => FIRST[c.platform]?.test(c.title) ?? false;

// India has one time zone and no daylight saving, so a fixed shift is exact.
const IST_MS = 330 * 60_000;
const DAY_MS = 86_400_000;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const istDay = (ms: number) => Math.floor((ms + IST_MS) / DAY_MS);

/** "8:05 pm", Indian time. */
export function timeLabel(iso: string): string {
  const d = new Date(Date.parse(iso) + IST_MS);
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** "Today", "Tomorrow" or "Wednesday 30 December", by the Indian calendar. */
export function dayLabel(iso: string, now: number): string {
  const ms = Date.parse(iso);
  const ahead = istDay(ms) - istDay(now);
  if (ahead === 0) return "Today";
  if (ahead === 1) return "Tomorrow";
  const d = new Date(ms + IST_MS);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** "tomorrow at 8:00 am", "on Wednesday 30 December at 8:00 pm": for the middle of a sentence. */
export function whenLabel(iso: string, now: number): string {
  const day = dayLabel(iso, now);
  return `${day.includes(" ") ? `on ${day}` : day.toLowerCase()} at ${timeLabel(iso)}`;
}

/** Contests in start order, split at Indian midnight. */
export function groupByDay<T extends Contest>(contests: T[], now: number): { day: string; contests: T[] }[] {
  const days: { day: string; contests: T[] }[] = [];
  for (const c of contests) {
    const day = dayLabel(c.starts_at, now);
    if (days.at(-1)?.day === day) days.at(-1)!.contests.push(c);
    else days.push({ day, contests: [c] });
  }
  return days;
}

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;

/** "2 hours", "1 hour 40 minutes", "10 days". */
export function lengthLabel(min: number): string {
  if (min >= 2 * 1440) return count(Math.round(min / 1440), "day");
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? count(h, "hour") : "", m ? count(m, "minute") : ""].filter(Boolean).join(" ");
}

/** "in 3 hours". Rounds down, so nobody is told they have longer than they do. */
export function untilLabel(iso: string, now: number): string {
  const min = Math.floor((Date.parse(iso) - now) / 60_000);
  if (min < 1) return "starting now";
  if (min < 60) return `in ${count(min, "minute")}`;
  if (min < 1440) return `in ${count(Math.floor(min / 60), "hour")}`;
  return `in ${count(Math.floor(min / 1440), "day")}`;
}

/** 20261227T023000Z, the shape both calendar formats want. */
const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
const endMs = (c: Contest) => Date.parse(c.starts_at) + (c.duration_min ?? 120) * 60_000;

export function googleCalendarUrl(c: Contest): string {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: c.title,
    dates: `${stamp(Date.parse(c.starts_at))}/${stamp(endMs(c))}`,
    ...(c.url ? { details: c.url } : {}),
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

const icsText = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");

export function icsFile(c: Contest): string {
  const start = stamp(Date.parse(c.starts_at));
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mahayuddh//Contests//EN",
    "BEGIN:VEVENT",
    `UID:${c.platform}-${start}@mahayuddh`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${stamp(endMs(c))}`,
    `SUMMARY:${icsText(c.title)}`,
    ...(c.url ? [`DESCRIPTION:${icsText(c.url)}`, `URL:${c.url.replace(/[\r\n]/g, "")}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export const icsHref = (c: Contest) => `data:text/calendar;charset=utf-8,${encodeURIComponent(icsFile(c))}`;
