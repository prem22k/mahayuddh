import { createClient } from "@/lib/supabase/client";
import { DataError } from "@/lib/data/errors";
import { CONNECT_SITES, statsTotal, type ConnectSite, type SiteStats } from "@/lib/siteAccounts";

export interface MySite {
  site: ConnectSite;
  handle: string;
  rating: number | null;
  /** When its solves were last read. Null until that has worked once. */
  synced_at: string | null;
  solved: number;
}

/** The accounts you've connected. RLS returns only your own. */
export async function getMySites(): Promise<MySite[]> {
  const { data, error } = await createClient().from("site_accounts").select("site,handle,rating,synced_at,stats,site_solves(count)").in("site", Object.keys(CONNECT_SITES));
  if (error) throw new DataError("site-accounts", "Couldn't load your connected sites. Retry.", { cause: error });
  return (data as unknown as (Omit<MySite, "solved"> & { stats: SiteStats | null; site_solves: { count: number }[] })[]).map(({ site_solves, stats, ...a }) => ({
    ...a,
    solved: stats ? statsTotal(stats) : (site_solves[0]?.count ?? 0),
  }));
}

const PAGE = 1000;

/** Every question a connected site says you solved, by key. */
export async function getMyProvenSolves(): Promise<Record<string, true>> {
  const db = createClient();
  const read = async (page: number) => {
    const { data, error, count } = await db
      .from("site_solves")
      .select("question_key", page === 0 ? { count: "exact" } : undefined)
      .order("question_key")
      .range(page * PAGE, (page + 1) * PAGE - 1);
    if (error) throw new DataError("site-solves", "Couldn't load what you solved on other sites. Retry.", { cause: error });
    return { rows: data as { question_key: string }[], count: count ?? 0 };
  };
  const first = await read(0);
  const rest = await Promise.all(Array.from({ length: Math.max(0, Math.ceil(first.count / PAGE) - 1) }, (_, i) => read(i + 1)));
  return Object.fromEntries([first, ...rest].flatMap((p) => p.rows.map((r) => [r.question_key, true as const])));
}

export async function disconnectSite(site: ConnectSite) {
  const { error } = await createClient().from("site_accounts").delete().eq("site", site);
  if (error) throw new DataError("site-accounts", "Couldn't disconnect it. Try again.", { cause: error });
}

/** What to read again after connecting, syncing or disconnecting. */
export const SITE_QUERIES = ["my-sites", "site-solves", "my-streak", "questions", "points-board", "squad-points", "site-ratings"];

export type ConnectReply =
  | { status: "code"; handle: string; code: string }
  | { status: "not_yet"; error: string }
  | { status: "connected"; handle: string; released_other: boolean }
  | { status: "synced"; added: number }
  | { status: "error"; error: string };

/** Whether an account exists. No text when we can't tell. */
export async function lookFor(site: ConnectSite | "leetcode", handle: string, signal: AbortSignal): Promise<{ missing: boolean; text: string }> {
  try {
    const { data } = await createClient().auth.getSession();
    const token = data.session?.access_token;
    const res = await fetch(site === "leetcode" ? "/api/leetcode/verify" : "/api/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ action: "look", site, handle }),
      signal,
    });
    const reply = await res.json();
    if (res.ok) return { missing: false, text: `Found ${reply.handle}.` };
    return res.status === 404 ? { missing: true, text: reply.error } : { missing: false, text: "" };
  } catch {
    return { missing: false, text: "" };
  }
}

export async function postConnect(body: { action: "start" | "check"; site: ConnectSite; handle: string } | { action: "sync"; site: ConnectSite }): Promise<ConnectReply> {
  try {
    const { data } = await createClient().auth.getSession();
    const token = data.session?.access_token;
    const res = await fetch("/api/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
    });
    const reply = await res.json();
    if (res.ok) return reply as ConnectReply;
    return { status: "error", error: reply.error ?? "Something went wrong. Try again." };
  } catch {
    return { status: "error", error: "Couldn't reach Mahayuddh. Check your connection and try again." };
  }
}
