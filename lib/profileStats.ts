/**
 * What other sites say about a person, made ready for the profile: contests,
 * topics, badges and GitHub. Pure, so it can be tested; the reading is in
 * leetcode.ts, siteAccounts.server.ts and github.server.ts.
 */
import type { RecordSite } from "./profileRecord.ts";

export interface ContestResult {
  contest: string;
  at: string;
  rating: number;
  /** Null for the first one: there was nothing to change. */
  change: number | null;
  place: number;
}

export interface RatingHistory {
  site: RecordSite;
  /** Oldest first, and never empty. */
  results: ContestResult[];
}

/** What Codeforces' user.rating answers. Null when it isn't that. */
export function codeforcesResults(rows: unknown): ContestResult[] | null {
  if (!Array.isArray(rows)) return null;
  return (rows as { contestName: string; rank: number; ratingUpdateTimeSeconds: number; oldRating: number; newRating: number }[]).map((r, i) => ({
    contest: r.contestName,
    at: new Date(r.ratingUpdateTimeSeconds * 1000).toISOString(),
    rating: r.newRating,
    change: i ? r.newRating - r.oldRating : null,
    place: r.rank,
  }));
}

export interface LeetCodeDetail {
  /** Most solved first. A question can be in more than one. */
  topics: { name: string; solved: number }[];
  results: ContestResult[];
  badges: { name: string; icon: string | null }[];
}

interface LeetCodeAnswer {
  matchedUser?: {
    badges?: { displayName: string; icon?: string }[];
    tagProblemCounts?: Record<string, { tagName: string; problemsSolved: number }[] | null>;
  } | null;
  userContestRankingHistory?: { attended: boolean; rating: number; ranking: number; contest: { title: string; startTime: number } }[] | null;
}

/** Null when there is no such person. */
export function leetcodeDetail(data: LeetCodeAnswer | null | undefined): LeetCodeDetail | null {
  const user = data?.matchedUser;
  if (!user) return null;
  const went = (data.userContestRankingHistory ?? []).filter((c) => c.attended);
  return {
    topics: Object.values(user.tagProblemCounts ?? {})
      .flatMap((level) => level ?? [])
      .filter((t) => t.problemsSolved > 0)
      .map((t) => ({ name: t.tagName, solved: t.problemsSolved }))
      .sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name)),
    results: went.map((c, i) => ({
      contest: c.contest.title,
      at: new Date(c.contest.startTime * 1000).toISOString(),
      rating: Math.round(c.rating),
      change: i ? Math.round(c.rating) - Math.round(went[i - 1].rating) : null,
      place: c.ranking,
    })),
    badges: (user.badges ?? []).map((b) => {
      const icon = b.icon?.startsWith("/") ? `https://leetcode.com${b.icon}` : b.icon;
      return { name: b.displayName, icon: icon && /^https:\/\/(assets\.)?leetcode\.com\//.test(icon) ? icon : null };
    }),
  };
}

/** Round numbers for the side of the graph, from under the lowest rating to over the highest. */
export function ratingTicks(ratings: number[]): number[] {
  const low = Math.min(...ratings);
  const high = Math.max(...ratings);
  const step = [20, 50, 100, 200, 500].find((s) => (high - low) / s <= 4) ?? 1000;
  const first = Math.floor(low / step) * step;
  const last = Math.max(Math.ceil(high / step) * step, first + step);
  return Array.from({ length: (last - first) / step + 1 }, (_, i) => first + i * step);
}

const DAY = 86_400_000;

/** The most days one after another. Days are "2026-03-09", in any order. */
export function longestRun(days: Iterable<string>): number {
  let best = 0;
  let run = 0;
  let before = NaN;
  for (const day of [...new Set(days)].sort()) {
    const now = Date.parse(day);
    run = now - before === DAY ? run + 1 : 1;
    best = Math.max(best, run);
    before = now;
  }
  return best;
}

export interface GitHubDay {
  day: string;
  count: number;
  /** 0 for none, up to 4 for the busiest quarter of their days. */
  level: number;
}

export interface GitHubStats {
  login: string;
  /** The last twelve months, day by day, from a Sunday. */
  days: GitHubDay[];
  /** In those twelve months. */
  recent: number;
  /** Since they joined. */
  total: number;
  active: number;
  longest: number;
  /** Days in a row up to today, or up to yesterday while today has none. */
  current: number;
  stars: number;
  pullRequests: number;
  /** Shares of the code in their own public repositories, in percent. */
  languages: { name: string; share: number }[];
  projects: { name: string; about: string | null; url: string; language: string | null; stars: number }[];
}

export interface GitHubCalendar {
  totalContributions: number;
  weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel?: string }[] }[];
}

export interface GitHubUser {
  databaseId: number;
  login: string;
  contributionsCollection: { contributionYears: number[]; contributionCalendar: GitHubCalendar };
  pullRequests: { totalCount: number };
  repositories: { nodes: { stargazerCount: number; languages: { edges: { size: number; node: { name: string } }[] } }[] };
  pinnedItems: { nodes: { name?: string; description?: string | null; url?: string; stargazerCount?: number; primaryLanguage?: { name: string } | null }[] };
}

const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
const daysOf = (calendar: GitHubCalendar) => calendar.weeks.flatMap((w) => w.contributionDays);

/** `years` is every year since they joined, in any order. */
export function githubStats(user: GitHubUser, years: GitHubCalendar[]): GitHubStats {
  const recent = user.contributionsCollection.contributionCalendar;
  const days = daysOf(recent).map((d) => ({ day: d.date, count: d.contributionCount, level: Math.max(0, LEVELS.indexOf(d.contributionLevel ?? "NONE")) }));
  // The years end on 31 December, which can be days that haven't come yet.
  const today = days.at(-1)?.day ?? "";
  const active = new Set([...years.flatMap(daysOf), ...daysOf(recent)].filter((d) => d.contributionCount > 0 && d.date <= today).map((d) => d.date));
  let current = 0;
  let at = Date.parse(today);
  const on = (time: number) => active.has(new Date(time).toISOString().slice(0, 10));
  if (today && !on(at)) at -= DAY;
  for (; today && on(at); at -= DAY) current++;

  const sizes = new Map<string, number>();
  for (const { size, node } of user.repositories.nodes.flatMap((r) => r.languages.edges)) sizes.set(node.name, (sizes.get(node.name) ?? 0) + size);
  const all = [...sizes.values()].reduce((a, b) => a + b, 0);
  return {
    login: user.login,
    days,
    recent: recent.totalContributions,
    total: years.length ? years.reduce((n, y) => n + y.totalContributions, 0) : recent.totalContributions,
    active: active.size,
    longest: longestRun(active),
    current,
    stars: user.repositories.nodes.reduce((n, r) => n + r.stargazerCount, 0),
    pullRequests: user.pullRequests.totalCount,
    languages: [...sizes]
      .map(([name, size]) => ({ name, share: Math.round((size / all) * 100) }))
      .filter((l) => l.share > 0)
      .sort((a, b) => b.share - a.share)
      .slice(0, 6),
    projects: user.pinnedItems.nodes
      .filter((p) => p.name && p.url?.startsWith("https://github.com/"))
      .map((p) => ({ name: p.name!, about: p.description ?? null, url: p.url!, language: p.primaryLanguage?.name ?? null, stars: p.stargazerCount ?? 0 })),
  };
}
