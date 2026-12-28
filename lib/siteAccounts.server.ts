// Server only: reads public accounts on other sites, and saves with the service key.
import { createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import ATCODER from "@/content/practice/atcoder.json";
import CODEFORCES from "@/content/practice/codeforces.json";
import type { AtcoderRow, CodeforcesRow } from "@/lib/questions";
import { codeforcesResults, type ContestResult } from "@/lib/profileStats";
import {
  atcoderSolves,
  codeFrom,
  codeforcesSolves,
  gfgStats,
  hackerrankStats,
  interviewbitStats,
  listedQuestions,
  parseAtcoderUser,
  parseCode360User,
  parseCodechefUser,
  parseGfgUser,
  parseHackerearthUser,
  parseKaggleUser,
  parseTensortonicUser,
  siteInfo,
  statsTotal,
  TENSORTONIC_PARTS,
  tensortonicStats,
  type AtcoderSubmission,
  type CodeforcesSubmission,
  type ConnectSite,
  type Listed,
  type SiteProfile,
  type SiteSolve,
  type SiteStats,
} from "@/lib/siteAccounts";

const DAY = 86_400_000;

/**
 * The codes that prove an account now: today's, then yesterday's, so one works
 * for at least a day. Made from who asks and which account, so nothing is
 * stored and a code someone else left in a profile is no use to you.
 */
export function oneTimeCodes(userId: string, site: ConnectSite, handle: string, now = Date.now()): string[] {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("no server key to make a code with");
  const day = Math.floor(now / DAY);
  return [day, day - 1].map((d) => codeFrom(createHmac("sha256", secret).update(`connect|${userId}|${site}|${handle.toLowerCase()}|${d}`).digest()));
}

export type Answer<T> = { status: "ok"; data: T } | { status: "not_found" } | { status: "unreachable" };
const UNREACHABLE = { status: "unreachable" } as const;

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

async function get(url: string, timeoutMs = 8_000, init?: RequestInit): Promise<Response | null> {
  try {
    return await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
  } catch {
    return null;
  }
}

let codeforcesFree = 0;

/** Their official API. It allows one call every two seconds, so calls queue, and a queue that's too long says so at once. */
async function codeforces<T>(path: string, timeoutMs?: number): Promise<Answer<T>> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const start = Math.max(Date.now(), codeforcesFree);
    if (start - Date.now() > 20_000) return UNREACHABLE;
    codeforcesFree = start + 2_100;
    await sleep(start - Date.now());
    const res = await get(`https://codeforces.com/api/${path}`, timeoutMs);
    const body = (await res?.json().catch(() => null)) as { status?: string; result?: T; comment?: string } | null | undefined;
    if (body?.status === "OK") return { status: "ok", data: body.result as T };
    if (/not found/i.test(body?.comment ?? "")) return { status: "not_found" };
    if (!/limit exceeded/i.test(body?.comment ?? "")) return UNREACHABLE;
  }
  return UNREACHABLE;
}

interface CodeforcesUser {
  handle: string;
  firstName?: string;
  lastName?: string;
  organization?: string;
  city?: string;
  rating?: number;
  maxRating?: number;
}

const json = async <T>(res: Response | null) => (res?.ok ? ((await res.json().catch(() => null)) as T | null) : null);

/** No such person, on a site that says so in JSON. A 404 with a page in it means the address moved. */
const nobody = (res: Response | null) => res?.status === 404 && !!res.headers.get("content-type")?.includes("json");

/** A counted site's profile carries its numbers, or how to ask for them when that takes a second call. */
export type ReadProfile = SiteProfile & { stats?: () => Promise<SiteStats | null> };

/**
 * The counted sites. None has an open API for this, so it's what their public
 * profile page shows. If one refuses us, that is its answer: we don't go round it.
 */
async function readCounted(site: ConnectSite, handle: string): Promise<Answer<ReadProfile>> {
  const name = encodeURIComponent(handle);
  if (site === "codechef") {
    const res = await get(`https://www.codechef.com/users/${name}`, 15_000);
    if (!res?.ok) return res?.status === 404 ? { status: "not_found" } : UNREACHABLE;
    const found = parseCodechefUser(await res.text().catch(() => ""));
    // A name nobody has lands on their front page.
    return found ? { status: "ok", data: { ...found.profile, stats: async () => found.stats } } : { status: "not_found" };
  }
  if (site === "hackerrank") {
    const res = await get(`https://www.hackerrank.com/rest/contests/master/hackers/${name}/profile`);
    if (res?.status === 404) return { status: "not_found" };
    const user = (await json<{ model?: { username: string; name?: string; personal_first_name?: string } }>(res))?.model;
    if (!user) return UNREACHABLE;
    const texts = [user.personal_first_name, user.name].filter((t): t is string => !!t);
    const stats = async () => hackerrankStats(await json(await get(`https://www.hackerrank.com/rest/hackers/${name}/badges`)));
    return { status: "ok", data: { handle: user.username, rating: null, maxRating: null, texts, stats } };
  }
  if (site === "gfg") {
    const res = await get(`https://www.geeksforgeeks.org/user/${name}/`, 15_000);
    if (!res?.ok) return res?.status === 404 ? { status: "not_found" } : UNREACHABLE;
    const profile = parseGfgUser(await res.text().catch(() => ""));
    const body = JSON.stringify({ handle, requestType: "", year: "", month: "" });
    const stats = async () =>
      gfgStats(await json(await get("https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/", 15_000, { method: "POST", headers: { "Content-Type": "application/json" }, body })));
    return profile ? { status: "ok", data: { ...profile, stats } } : { status: "not_found" };
  }
  if (site === "code360") {
    const res = await get(`https://www.naukri.com/code360/api/v3/public_section/profile/user_details?uuid=${name}`);
    if (res?.status === 404) return { status: "not_found" };
    const found = parseCode360User(await json(res), handle);
    return found ? { status: "ok", data: { ...found.profile, stats: async () => found.stats } } : UNREACHABLE;
  }
  if (site === "hackerearth") {
    const user = `https://www.hackerearth.com/api/community/user/profile/${name}/`;
    const [res, numbers] = await Promise.all([get(user), get(`${user}metrics/`)]);
    // No such person: an empty 404. One with a page in it means the address moved.
    if (res?.status === 404 && !(await res.text().catch(() => "moved"))) return { status: "not_found" };
    const found = parseHackerearthUser(await json(res), await json(numbers), handle);
    return found ? { status: "ok", data: { ...found.profile, stats: async () => found.stats } } : UNREACHABLE;
  }
  if (site === "kaggle") {
    // What their profile page asks for itself, signed in or not.
    const body = JSON.stringify({ userName: handle });
    const res = await get("https://www.kaggle.com/api/i/users.ProfileService/GetProfile", 8_000, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    if (nobody(res)) return { status: "not_found" };
    const found = parseKaggleUser(await json(res));
    return found ? { status: "ok", data: { ...found.profile, stats: async () => found.stats } } : UNREACHABLE;
  }
  if (site === "tensortonic") {
    const res = await get(`https://api.tensortonic.com/api/public/profile/${name.toLowerCase()}`);
    if (nobody(res)) return { status: "not_found" };
    const found = parseTensortonicUser(await json(res));
    if (!found) return UNREACHABLE;
    const part = async (p: string) => json<{ data?: { total?: number } }>(await get(`https://api.tensortonic.com/api/user/${encodeURIComponent(found.id)}/stats/${p}`));
    return { status: "ok", data: { ...found.profile, stats: async () => tensortonicStats(await Promise.all(TENSORTONIC_PARTS.map(part))) } };
  }
  const res = await get(`https://www.interviewbit.com/v2/profile/username?id=${name}`);
  // No such person, or a private profile: an empty 403.
  if (res?.status === 403 && !(await res.text().catch(() => "blocked"))) return { status: "not_found" };
  const user = await json<{ username?: string; bio?: string | null; name?: string }>(res);
  if (!user?.username) return UNREACHABLE;
  const stats = async () => interviewbitStats(await json(await get(`https://www.interviewbit.com/v2/problem_list/problems_solved_overview_count?username=${name}`)));
  return { status: "ok", data: { handle: user.username, rating: null, maxRating: null, texts: [user.bio, user.name].filter((t): t is string => !!t), stats } };
}

/** `handle` must have passed readHandle: it goes into the address. */
export async function readProfile(site: ConnectSite, handle: string): Promise<Answer<ReadProfile>> {
  if (siteInfo(site).counted) return readCounted(site, handle);
  if (site === "codeforces") {
    const found = await codeforces<CodeforcesUser[]>(`user.info?handles=${encodeURIComponent(handle)}`);
    if (found.status !== "ok") return found;
    const u = found.data[0];
    const texts = [u.firstName, u.lastName, u.organization, u.city].filter((t): t is string => !!t);
    return { status: "ok", data: { handle: u.handle, rating: u.rating ?? null, maxRating: u.maxRating ?? null, texts } };
  }
  const res = await get(`https://atcoder.jp/users/${encodeURIComponent(handle)}?lang=en`);
  if (res?.status === 404) return { status: "not_found" };
  const profile = res?.ok ? parseAtcoderUser(await res.text().catch(() => "")) : null;
  return profile ? { status: "ok", data: profile } : UNREACHABLE;
}

/** Every rated contest of a Codeforces account, oldest first. Kept for six hours. Null when they didn't answer. */
export async function readRatings(handle: string): Promise<ContestResult[] | null> {
  try {
    const res = await fetch(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`, {
      next: { revalidate: 21_600 },
      signal: AbortSignal.timeout(5_000),
    });
    return codeforcesResults((await res.json()).result);
  } catch {
    return null;
  }
}

let listed: Listed | null = null;
const questions = () => (listed ??= listedQuestions(CODEFORCES as unknown as CodeforcesRow[], ATCODER as unknown as AtcoderRow[]));

export interface SiteAccount {
  user_id: string;
  site: ConnectSite;
  handle: string;
  synced_at: string | null;
  stats: SiteStats | null;
}

/** The columns of a SiteAccount. */
export const ACCOUNT = "user_id,site,handle,synced_at,stats";

/** Everything the first time, then only what's recent. Null when the site couldn't be read. */
async function readSolves(db: SupabaseClient, account: SiteAccount, handle: string): Promise<SiteSolve[] | null> {
  if (account.site === "codeforces") {
    const recent = account.synced_at && Date.now() - Date.parse(account.synced_at) < 30 * DAY;
    const found = await codeforces<CodeforcesSubmission[]>(
      `user.status?handle=${encodeURIComponent(handle)}&from=1&count=${recent ? 500 : 10_000}`,
      recent ? undefined : 25_000
    );
    return found.status === "ok" ? codeforcesSolves(found.data, questions()) : null;
  }

  // AtCoder Problems, a free community service: 500 at a time, oldest first, at most one call a second.
  const { data: newest, error } = await db
    .from("site_solves")
    .select("solved_at")
    .eq("user_id", account.user_id)
    .eq("site", "atcoder")
    .order("solved_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  // It sometimes records an answer days late, so the last two weeks are read again.
  let from = newest[0] ? Math.floor((Date.parse(newest[0].solved_at) - 14 * DAY) / 1000) : 0;
  const read: AtcoderSubmission[] = [];
  const began = Date.now();
  // shortcut: at most 10,000 answers or 25 seconds a time; the next read goes on from the newest one saved.
  for (let page = 0; page < 20 && Date.now() - began < 25_000; page++) {
    if (page > 0) await sleep(1_000);
    const res = await get(`https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(handle)}&from_second=${from}`);
    const rows = (res?.ok ? await res.json().catch(() => null) : null) as AtcoderSubmission[] | null;
    if (!Array.isArray(rows)) {
      if (page === 0) return null;
      break;
    }
    read.push(...rows);
    if (rows.length < 500) break;
    from = rows[rows.length - 1].epoch_second;
  }
  return atcoderSolves(read, questions());
}

/**
 * Reads one account and saves it. `read` is false when its solves couldn't be had this time.
 * shortcut: a name is trusted after its one proof. If a site ever gives a freed name to someone else, prove it again.
 */
export async function syncAccount(db: SupabaseClient, account: SiteAccount): Promise<Answer<{ added: number; read: boolean }>> {
  const profile = await readProfile(account.site, account.handle);
  if (profile.status !== "ok") return profile;
  const { handle, rating, maxRating } = profile.data;
  if (profile.data.stats) {
    const stats = await profile.data.stats();
    // The last numbers stay when this read failed.
    if (!stats) return { status: "ok", data: { added: 0, read: false } };
    const { error } = await db
      .from("site_accounts")
      .update({ rating, max_rating: maxRating, stats, synced_at: new Date().toISOString() })
      .match({ user_id: account.user_id, site: account.site, handle: account.handle });
    if (error) throw new Error(error.message);
    return { status: "ok", data: { added: Math.max(0, statsTotal(stats) - (account.stats ? statsTotal(account.stats) : 0)), read: true } };
  }
  const solves = await readSolves(db, account, handle);
  const { data, error } = await db.rpc("save_site_read", {
    p_user_id: account.user_id,
    p_site: account.site,
    p_handle: account.handle,
    p_new_handle: handle,
    p_rating: rating,
    p_max_rating: maxRating,
    p_solves: solves,
  });
  if (error) throw new Error(error.message);
  return { status: "ok", data: { added: data as number, read: solves !== null } };
}
