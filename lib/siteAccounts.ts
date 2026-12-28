/**
 * Accounts on other sites that people can connect: the names and links, the
 * one-time code, and what a site's answer means. Pure, so it can be tested;
 * siteAccounts.server.ts does the reading.
 */
import { atcoderKey, codeforcesKey } from "./platforms.ts";
import { atcoderRow, codeforcesLevel, codeforcesRow, type AtcoderRow, type CodeforcesRow, type Level } from "./questions.ts";

interface Site {
  name: string;
  /** Where the one-time code goes: the page, and the name of the box on it. */
  settings: string;
  box: string;
  profile: (handle: string) => string;
  handle: RegExp;
  /** The username inside a pasted profile link. */
  link: RegExp;
}

export const CONNECT_SITES = {
  codeforces: {
    name: "Codeforces",
    settings: "https://codeforces.com/settings/social",
    box: "First name",
    profile: (handle) => `https://codeforces.com/profile/${handle}`,
    handle: /^[A-Za-z0-9_.-]{3,24}$/,
    link: /^(?:https?:\/\/)?(?:(?:www|m[123]|mirror)\.)?codeforces\.com\/profile\/([^/?#]+)/i,
  },
  atcoder: {
    name: "AtCoder",
    settings: "https://atcoder.jp/settings?lang=en",
    box: "Affiliation",
    profile: (handle) => `https://atcoder.jp/users/${handle}`,
    handle: /^[A-Za-z0-9_]{3,16}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?atcoder\.jp\/users\/([^/?#]+)/i,
  },
} as const satisfies Record<string, Site>;

export type ConnectSite = keyof typeof CONNECT_SITES;
export const isConnectSite = (x: unknown): x is ConnectSite => typeof x === "string" && Object.hasOwn(CONNECT_SITES, x);

/** A username, or the link to its profile, as people paste it. */
export function readHandle(site: ConnectSite, raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const { link, handle } = CONNECT_SITES[site];
  const text = raw.trim();
  const name = link.exec(text)?.[1] ?? text.replace(/^@/, "");
  return handle.test(name) ? name : null;
}

/** Capital letters only, without the ones that look alike. Some name boxes refuse digits. */
const CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ";
export const codeFrom = (bytes: Uint8Array): string => `MY${Array.from(bytes.slice(0, 8), (b) => CODE_LETTERS[b % CODE_LETTERS.length]).join("")}`;

/** Whether one of a profile's text boxes holds the code, whatever case or spaces came with it. */
export const hasCode = (texts: string[], code: string): boolean => texts.some((t) => t.toUpperCase().replace(/[^A-Z]/g, "").includes(code));

export interface SiteProfile {
  /** As the site spells it. */
  handle: string;
  rating: number | null;
  maxRating: number | null;
  /** The boxes the code may be in. */
  texts: string[];
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#34;": '"', "&#39;": "'", "&#43;": "+" };

/** AtCoder has no API for this, so it's read off the public profile page. Null when the page isn't one. */
export function parseAtcoderUser(html: string): SiteProfile | null {
  const handle = /<a href="\/users\/([A-Za-z0-9_]+)" class="username">/.exec(html)?.[1];
  if (!handle) return null;
  const cell = (label: string) => new RegExp(`<th[^>]*>${label}</th>\\s*<td[^>]*>([\\s\\S]*?)</td>`).exec(html)?.[1].replace(/<[^>]+>/g, " ").trim() ?? "";
  const rating = (label: string) => {
    const n = parseInt(cell(label), 10);
    return Number.isNaN(n) ? null : n;
  };
  const texts = [cell("Affiliation").replace(/&#?\w+;/g, (e) => ENTITIES[e] ?? e)].filter(Boolean);
  return { handle, rating: rating("Rating"), maxRating: rating("Highest Rating"), texts };
}

export interface SiteSolve {
  key: string;
  level: Level | null;
  at: string;
}

/** What we know about the questions we list, so a solve gets the same key and level as its row in the library. */
export interface Listed {
  level: Map<string, Level | null>;
  /** Codeforces questions by name, with their contest. */
  byName: Map<string, { contest: number; key: string }[]>;
}

export function listedQuestions(codeforces: CodeforcesRow[], atcoder: AtcoderRow[]): Listed {
  const listed: Listed = { level: new Map(), byName: new Map() };
  for (const row of codeforces) {
    const { key, level, title } = codeforcesRow(row);
    listed.level.set(key, level);
    listed.byName.set(title, [...(listed.byName.get(title) ?? []), { contest: parseInt(row[1], 10), key }]);
  }
  for (const row of atcoder) {
    const { key, level } = atcoderRow(row);
    listed.level.set(key, level);
  }
  return listed;
}

/** One entry per question: the first time it was accepted. */
class FirstSolves {
  private readonly at = new Map<string, { level: Level | null; seconds: number }>();
  add(key: string, level: Level | null, seconds: number) {
    const known = this.at.get(key);
    if (!known || seconds < known.seconds) this.at.set(key, { level, seconds });
  }
  list = (): SiteSolve[] => Array.from(this.at, ([key, { level, seconds }]) => ({ key, level, at: new Date(seconds * 1000).toISOString() }));
}

export interface CodeforcesSubmission {
  verdict?: string;
  creationTimeSeconds: number;
  problem: { contestId?: number; index: string; name: string; type: string; rating?: number; tags?: string[] };
  author?: { members?: unknown[] };
}

export function codeforcesSolves(submissions: CodeforcesSubmission[], listed: Listed): SiteSolve[] {
  const solves = new FirstSolves();
  for (const { verdict, creationTimeSeconds, problem: p, author } of submissions) {
    // April Fools questions have no rating. A rated one from a special round is a question like any other.
    if (verdict !== "OK" || p.type !== "PROGRAMMING" || (p.tags?.includes("*special") && !p.rating)) continue;
    // From 100,000 up it's the gym, where anyone can post a contest.
    if (!p.contestId || p.contestId >= 100_000) continue;
    // A team's answer isn't one person's.
    if ((author?.members?.length ?? 1) > 1) continue;
    const { contestId } = p;
    const own = codeforcesKey(contestId, p.index);
    // A question shared by a Div. 1 and a Div. 2 round is listed once, under one of the two numbers.
    const twin = listed.level.has(own) ? undefined : listed.byName.get(p.name)?.find((q) => Math.abs(q.contest - contestId) <= 2);
    const key = twin?.key ?? own;
    solves.add(key, listed.level.get(key) ?? codeforcesLevel(p.rating ?? null), creationTimeSeconds);
  }
  return solves.list();
}

export interface AtcoderSubmission {
  result: string;
  epoch_second: number;
  problem_id: string;
}

export function atcoderSolves(submissions: AtcoderSubmission[], listed: Listed): SiteSolve[] {
  const solves = new FirstSolves();
  for (const { result, epoch_second, problem_id } of submissions) {
    if (result !== "AC") continue;
    const key = atcoderKey(problem_id);
    // The contests we list and their newer rounds. In others, such as the heuristic ones, "AC" only means it ran.
    if (!listed.level.has(key) && !/^(abc|arc|agc)\d+_[a-z0-9]+$/.test(problem_id)) continue;
    solves.add(key, listed.level.get(key) ?? (/^abc\d+_[ab]$/.test(problem_id) ? "Easy" : null), epoch_second);
  }
  return solves.list();
}
