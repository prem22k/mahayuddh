/**
 * Accounts on other sites that people can connect: the names and links, the
 * one-time code, and what a site's answer means. Pure, so it can be tested;
 * siteAccounts.server.ts does the reading.
 */
import { atcoderKey, codeforcesKey } from "./platforms.ts";
import type { ContestResult } from "./profileStats.ts";
import { atcoderRow, codeforcesLevel, codeforcesRow, type AtcoderRow, type CodeforcesRow, type Level } from "./questions.ts";

interface Site {
  name: string;
  /** Where the one-time code goes: the page, whether that's their settings or their own profile, and the name of the box. */
  edit: (handle: string) => string;
  on: "settings" | "profile";
  box: string;
  /** Something that goes wrong there often. */
  tip?: string;
  /** It says how many questions someone solved but not which, so they show on the profile and tick nothing here. */
  counted?: true;
  /** Its numbers are something else than coding questions, so they show with the badges and stay out of every count of questions. */
  apart?: true;
  profile: (handle: string) => string;
  handle: RegExp;
  /** The username inside a pasted profile link. */
  link: RegExp;
}

export const CONNECT_SITES = {
  codeforces: {
    name: "Codeforces",
    edit: () => "https://codeforces.com/settings/social",
    on: "settings",
    box: "First name",
    profile: (handle) => `https://codeforces.com/profile/${handle}`,
    handle: /^[A-Za-z0-9_.-]{3,24}$/,
    link: /^(?:https?:\/\/)?(?:(?:www|m[123]|mirror)\.)?codeforces\.com\/profile\/([^/?#]+)/i,
  },
  atcoder: {
    name: "AtCoder",
    edit: () => "https://atcoder.jp/settings?lang=en",
    on: "settings",
    box: "Affiliation",
    profile: (handle) => `https://atcoder.jp/users/${handle}`,
    handle: /^[A-Za-z0-9_]{3,16}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?atcoder\.jp\/users\/([^/?#]+)/i,
  },
  codechef: {
    name: "CodeChef",
    edit: (handle) => `https://www.codechef.com/users/${handle}/edit`,
    on: "settings",
    box: "Name",
    counted: true,
    profile: (handle) => `https://www.codechef.com/users/${handle}`,
    handle: /^[A-Za-z0-9_]{3,30}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?codechef\.com\/users\/([^/?#]+)/i,
  },
  hackerrank: {
    name: "HackerRank",
    edit: (handle) => `https://www.hackerrank.com/profile/${handle}`,
    on: "profile",
    box: "First name",
    counted: true,
    profile: (handle) => `https://www.hackerrank.com/profile/${handle}`,
    handle: /^[A-Za-z0-9_-]{3,40}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?hackerrank\.com\/(?:profile\/)?([^/?#]+)/i,
  },
  gfg: {
    name: "GeeksforGeeks",
    // Their full edit page won't save without a picture and a headline. The pencil beside "About Me" saves on its own.
    edit: (handle) => `https://www.geeksforgeeks.org/profile/${handle}`,
    on: "profile",
    box: "About Me",
    tip: "Press the small pencil beside \"About Me\", not \"Edit Profile\". That page won't save without a picture and a headline.",
    counted: true,
    profile: (handle) => `https://www.geeksforgeeks.org/user/${handle}/`,
    handle: /^[A-Za-z0-9_.-]{3,40}$/,
    link: /^(?:https?:\/\/)?(?:www\.|auth\.)?geeksforgeeks\.org\/(?:user|profile)\/([^/?#]+)/i,
  },
  code360: {
    name: "Code360",
    // It has no box of its own for this: it shows the summary of their Naukri profile.
    edit: () => "https://www.naukri.com/mnjuser/profile",
    on: "profile",
    box: "Profile summary",
    tip: "This opens Naukri, where Code360 gets it from. Naukri wants more than 50 characters there, so put a sentence or two about yourself around the code.",
    counted: true,
    profile: (handle) => `https://www.naukri.com/code360/profile/${handle}`,
    handle: /^[A-Za-z0-9_.-]{3,40}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?naukri\.com\/code360\/profile\/([^/?#]+)/i,
  },
  interviewbit: {
    name: "InterviewBit",
    edit: () => "https://www.interviewbit.com/profile/settings/",
    on: "settings",
    box: "Bio",
    tip: "Saving turns your InterviewBit profile private. Open your profile there and switch \"Public Profile\" back on.",
    counted: true,
    profile: (handle) => `https://www.interviewbit.com/profile/${handle}/`,
    handle: /^[A-Za-z0-9_.-]{3,40}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?interviewbit\.com\/profile\/([^/?#]+)/i,
  },
  hackerearth: {
    name: "HackerEarth",
    edit: (handle) => `https://www.hackerearth.com/@${handle}/`,
    on: "profile",
    box: "Bio",
    counted: true,
    profile: (handle) => `https://www.hackerearth.com/@${handle}/`,
    handle: /^[A-Za-z0-9_.-]{3,40}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?hackerearth\.com\/(?:@|community\/profile\/)([^/?#]+)/i,
  },
  kaggle: {
    name: "Kaggle",
    edit: (handle) => `https://www.kaggle.com/${handle}`,
    on: "profile",
    box: "Bio",
    counted: true,
    apart: true,
    profile: (handle) => `https://www.kaggle.com/${handle}`,
    handle: /^[A-Za-z0-9_-]{2,40}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?kaggle\.com\/([^/?#]+)/i,
  },
  tensortonic: {
    name: "TensorTonic",
    edit: () => "https://www.tensortonic.com/account",
    on: "settings",
    box: "Bio",
    counted: true,
    apart: true,
    profile: (handle) => `https://www.tensortonic.com/profile/${handle}`,
    handle: /^[A-Za-z0-9_.-]{3,40}$/,
    link: /^(?:https?:\/\/)?(?:www\.)?tensortonic\.com\/profile\/([^/?#]+)/i,
  },
} as const satisfies Record<string, Site>;

export type ConnectSite = keyof typeof CONNECT_SITES;
/** Every site as the rest of the app may read it, with the parts only some have. */
export const siteInfo = (site: ConnectSite): Site => CONNECT_SITES[site];
export const siteName = (site: "leetcode" | ConnectSite) => (site === "leetcode" ? "LeetCode" : CONNECT_SITES[site].name);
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

/** What a counted site shows about someone. */
export interface SiteStats {
  easy: number;
  medium: number;
  hard: number;
  /** Solved, but the site doesn't say how hard they were. */
  unrated: number;
  contests: ContestResult[];
  badges: { name: string; icon: string | null; stars?: number; /** Shown big in place of a picture. */ count?: number }[];
}

export const statsTotal = (s: Pick<SiteStats, "easy" | "medium" | "hard" | "unrated">) => s.easy + s.medium + s.hard + s.unrated;

/** Contests on the counted sites. Null when one rated them without saying in which contests: a total would be too low. */
export function countedContests(sites: { rating: number | null; stats: Pick<SiteStats, "contests"> | null }[]): number | null {
  if (sites.some((s) => s.rating && !s.stats?.contests.length)) return null;
  return sites.reduce((n, s) => n + (s.stats?.contests.length ?? 0), 0);
}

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

const NO_STATS: SiteStats = { easy: 0, medium: 0, hard: 0, unrated: 0, contests: [], badges: [] };
const whole = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x > 0 ? x : 0);
const plainText = (html: string) => html.replace(/&#?\w+;/g, (e) => ENTITIES[e] ?? e).trim();

/** CodeChef has no open API, so it's all read off the public profile page. Null when the page isn't one. */
export function parseCodechefUser(html: string): { profile: SiteProfile; stats: SiteStats } | null {
  const handle = /<title>\s*([A-Za-z0-9_]+) \| CodeChef User Profile/.exec(html)?.[1];
  if (!handle) return null;
  let rounds: { name: string; rating: string; rank: string; end_date: string }[] = [];
  try {
    rounds = JSON.parse(/all_rating\s*=\s*(\[[\s\S]*?\]);/.exec(html)?.[1] ?? "[]");
  } catch {
    // A page they changed still has the rest.
  }
  const contests = rounds
    // Their clock is India's.
    .map((r) => ({ contest: r.name, at: new Date(`${r.end_date.replace(" ", "T")}+05:30`), rating: Number(r.rating), place: Number(r.rank) }))
    .filter((r) => r.rating > 0 && !Number.isNaN(r.at.getTime()))
    .map((r, i, all) => ({ ...r, at: r.at.toISOString(), change: i ? r.rating - all[i - 1].rating : null }));
  const badges = [...html.matchAll(/<img src='(https:\/\/cdn\.codechef\.com\/[^']+)'[^>]*>\s*<\/div>\s*<div>\s*<p class='badge__title'>([^<]+)</g)].map(([, icon, title]) => ({
    name: plainText(title).replace(/ - (\w+) Badge$/, (_, metal: string) => `, ${metal.toLowerCase()}`),
    icon,
  }));
  const name = /<h1 class="h2-style">([^<]*)</.exec(html)?.[1];
  return {
    profile: {
      handle,
      rating: contests.at(-1)?.rating ?? null,
      maxRating: contests.length ? Math.max(...contests.map((c) => c.rating)) : null,
      texts: name ? [plainText(name)] : [],
    },
    stats: { ...NO_STATS, unrated: Number(/Total Problems Solved:\s*(\d+)/.exec(html)?.[1] ?? 0), contests, badges },
  };
}

export function hackerrankStats(answer: { models?: { badge_name: string; stars?: number; solved?: number }[] } | null): SiteStats | null {
  if (!Array.isArray(answer?.models)) return null;
  return {
    ...NO_STATS,
    unrated: answer.models.reduce((n, b) => n + whole(b.solved), 0),
    badges: answer.models.filter((b) => whole(b.stars)).map((b) => ({ name: b.badge_name === "Sql" ? "SQL" : b.badge_name, icon: null, stars: whole(b.stars) })),
  };
}

/** The names and "About Me" on a GeeksforGeeks profile page. Null when nobody has that username. */
export function parseGfgUser(html: string): SiteProfile | null {
  const page = html.replaceAll('\\"', '"');
  const block = /"username":"([^"]+)","isMentor":(?:true|false),"articleCount":\{"name":"([^"]*)"/.exec(page);
  if (!block || !page.includes('"total_problems_solved"')) return null;
  const [, shown, about] = /"mentor":\{"handle":"[^"]*","name":"([^"]*)"(?:,"bio":"([^"]*)")?/.exec(page) ?? [];
  return { handle: block[1], rating: null, maxRating: null, texts: [block[2], shown, about].filter((t): t is string => !!t) };
}

/** Solves come under the names of their levels. School and Basic come before Easy. */
export function gfgStats(answer: { status?: string; result?: Record<string, Record<string, unknown>> } | null): SiteStats | null {
  if (answer?.status !== "success" || !answer.result) return null;
  const n = (...levels: string[]) => levels.reduce((sum, level) => sum + Object.keys(answer.result?.[level] ?? {}).length, 0);
  return { ...NO_STATS, easy: n("School", "Basic", "Easy"), medium: n("Medium"), hard: n("Hard") };
}

interface Code360Answer {
  data?: {
    name?: string | null;
    screen_name?: string | null;
    about?: string | null;
    dsa_domain_data?: { problem_count_data?: { difficulty_data?: { level: string; count: number }[] } } | null;
  } | null;
}

export function parseCode360User(answer: Code360Answer | null, handle: string): { profile: SiteProfile; stats: SiteStats } | null {
  const d = answer?.data;
  if (!d) return null;
  const levels = d.dsa_domain_data?.problem_count_data?.difficulty_data ?? [];
  const n = (...names: string[]) => levels.filter((l) => names.includes(l.level)).reduce((sum, l) => sum + whole(l.count), 0);
  return {
    profile: { handle, rating: null, maxRating: null, texts: [d.about, d.name].filter((t): t is string => !!t) },
    // Ninja is a step above hard there.
    stats: { ...NO_STATS, easy: n("Easy"), medium: n("Moderate"), hard: n("Hard", "Ninja") },
  };
}

export function interviewbitStats(answer: { difficulty_problems_solved?: { difficulty_level: string; solved_problems_count: number }[] } | null): SiteStats | null {
  const levels = answer?.difficulty_problems_solved;
  if (!Array.isArray(levels)) return null;
  const n = (...names: string[]) => levels.filter((l) => names.includes(l.difficulty_level)).reduce((sum, l) => sum + whole(l.solved_problems_count), 0);
  return { ...NO_STATS, easy: n("very_easy", "easy"), medium: n("medium"), hard: n("hard", "very_hard") };
}

/** The bio comes from one answer, the numbers from another. Those are null when they couldn't be had this time. */
export function parseHackerearthUser(
  user: { full_name?: string; miniresume?: string | null } | null,
  numbers: { problem_solved?: number; contest_rating?: number } | null,
  handle: string
): { profile: SiteProfile; stats: SiteStats | null } | null {
  if (typeof user?.full_name !== "string") return null;
  return {
    // They don't say what the best rating was.
    profile: { handle, rating: whole(numbers?.contest_rating) || null, maxRating: null, texts: user.miniresume ? [user.miniresume] : [] },
    stats: typeof numbers?.problem_solved === "number" ? { ...NO_STATS, unrated: whole(numbers.problem_solved) } : null,
  };
}

interface KaggleAnswer {
  userName?: string;
  bio?: string;
  totalCompetitions?: number;
  /** They chose not to show medals and tiers. */
  progressionOptOut?: boolean;
  achievementSummaries?: { tier: string; summaryType: string; totalGoldMedals?: number; totalSilverMedals?: number; totalBronzeMedals?: number }[];
  badges?: { badge: { name: string; imageUrl?: string } }[];
}

const KAGGLE_PARTS: Record<string, string> = { COMPETITIONS: "competition", DATASETS: "dataset", NOTEBOOKS: "notebook", DISCUSSION: "discussion" };
const KAGGLE_PICTURES = "https://www.googleapis.com/download/storage/v1/b/kaggle-user-content/";

export function parseKaggleUser(user: KaggleAnswer | null): { profile: SiteProfile; stats: SiteStats } | null {
  if (!user?.userName) return null;
  const medals = (user.progressionOptOut ? [] : (user.achievementSummaries ?? [])).flatMap((a) => {
    const part = KAGGLE_PARTS[a.summaryType.replace("USER_ACHIEVEMENT_TYPE_", "")];
    const count = whole(a.totalGoldMedals) + whole(a.totalSilverMedals) + whole(a.totalBronzeMedals);
    return part && count ? [{ name: `${part} medal${count === 1 ? "" : "s"}, ${a.tier.toLowerCase()}`, icon: null, count }] : [];
  });
  const entered = whole(user.totalCompetitions);
  return {
    profile: { handle: user.userName, rating: null, maxRating: null, texts: user.bio ? [user.bio] : [] },
    stats: {
      ...NO_STATS,
      badges: [
        ...medals,
        ...(entered ? [{ name: entered === 1 ? "competition" : "competitions", icon: null, count: entered }] : []),
        ...(user.badges ?? []).map(({ badge: { name, imageUrl } }) => ({ name, icon: imageUrl?.startsWith(KAGGLE_PICTURES) ? imageUrl : null })),
      ],
    },
  };
}

/** The parts its own profile page adds up. */
export const TENSORTONIC_PARTS = ["free", "research", "study-plan", "system-design", "assessment", "project"];

export function parseTensortonicUser(answer: { data?: { id: string; username?: string; bio?: string | null } } | null): { id: string; profile: SiteProfile } | null {
  const user = answer?.data;
  if (!user?.username) return null;
  return { id: user.id, profile: { handle: user.username, rating: null, maxRating: null, texts: user.bio ? [user.bio] : [] } };
}

/** One answer for each part. If one is missing there is no total, because it would be too low. */
export function tensortonicStats(parts: ({ data?: { total?: number } } | null)[]): SiteStats | null {
  if (parts.some((p) => typeof p?.data?.total !== "number")) return null;
  const count = parts.reduce((n, p) => n + whole(p?.data?.total), 0);
  return { ...NO_STATS, badges: count ? [{ name: `machine learning problem${count === 1 ? "" : "s"}`, icon: null, count }] : [] };
}
