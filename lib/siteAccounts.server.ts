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
  listedQuestions,
  parseAtcoderUser,
  type AtcoderSubmission,
  type CodeforcesSubmission,
  type ConnectSite,
  type Listed,
  type SiteProfile,
  type SiteSolve,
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

async function get(url: string, timeoutMs = 8_000): Promise<Response | null> {
  try {
    return await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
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

/** `handle` must have passed readHandle: it goes into the address. */
export async function readProfile(site: ConnectSite, handle: string): Promise<Answer<SiteProfile>> {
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
}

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
