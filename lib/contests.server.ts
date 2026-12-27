/**
 * Where the contest timetable comes from.
 *
 * Codeforces has an official API and AtCoder's robots.txt allows its contests
 * page. Nothing is fetched from LeetCode or CodeChef: their rounds run at fixed
 * times, which are worked out here and shown as the "usual time".
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { readBodyBounded } from "@/lib/security/body";
import type { Contest } from "./contestTimetable.ts";

const DAY_MS = 86_400_000;
const LOOK_AHEAD_MS = 30 * DAY_MS;
const TIMEOUT_MS = 8_000;
/** Codeforces answers with every round it ever held: 0.4 MB in December 2026. */
const MAX_BYTES = 4 * 1024 * 1024;

const CODEFORCES_API = "https://codeforces.com/api/contest.list?gym=false";
const ATCODER_PAGE = "https://atcoder.jp/contests/?lang=en";

/** Every round is `first` plus a whole number of `everyDays`. */
const FIXED = {
  leetcode: [
    { title: "LeetCode Weekly Contest", first: "2023-03-19T02:30:00Z", everyDays: 7, duration_min: 90 },
    { title: "LeetCode Biweekly Contest", first: "2023-03-18T14:30:00Z", everyDays: 14, duration_min: 90 },
  ],
  codechef: [{ title: "CodeChef Starters", first: "2023-03-15T14:30:00Z", everyDays: 7, duration_min: 120 }],
};

export function fixedRounds(platform: keyof typeof FIXED, now: Date): Contest[] {
  const url = platform === "leetcode" ? "https://leetcode.com/contest/" : "https://www.codechef.com/contests";
  const out: Contest[] = [];
  for (const { title, first, everyDays, duration_min } of FIXED[platform]) {
    const step = everyDays * DAY_MS;
    const anchor = Date.parse(first);
    for (let t = anchor + (Math.floor((now.getTime() - anchor) / step) + 1) * step; t <= now.getTime() + LOOK_AHEAD_MS; t += step) {
      out.push({ title, starts_at: new Date(t).toISOString(), platform, url, duration_min });
    }
  }
  return out;
}

export function parseCodeforces(body: unknown): Contest[] {
  const doc = body as { status?: string; result?: { id: number; name: string; phase: string; startTimeSeconds?: number; durationSeconds?: number }[] };
  if (doc?.status !== "OK" || !Array.isArray(doc.result)) throw new Error("Codeforces answered without a contest list");
  return doc.result
    .filter((c) => c.phase === "BEFORE" && c.startTimeSeconds)
    .map((c) => ({
      title: c.name,
      starts_at: new Date(c.startTimeSeconds! * 1000).toISOString(),
      platform: "codeforces",
      url: `https://codeforces.com/contests/${c.id}`,
      duration_min: c.durationSeconds ? Math.round(c.durationSeconds / 60) : null,
    }));
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#34;": '"', "&#39;": "'", "&#43;": "+" };

/** The "Upcoming Contests" table. Throws rather than return less than the page lists. */
export function parseAtcoder(html: string): Contest[] {
  const table = /id="contest-table-upcoming"[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/.exec(html)?.[1];
  if (!table) throw new Error("AtCoder page has no upcoming contests table");
  const rows = table.match(/<tr[\s>][\s\S]*?<\/tr>/g) ?? [];
  if (rows.length === 0) throw new Error("AtCoder upcoming contests table has no rows");
  return rows.map((row) => {
    const time = /(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)\+0900/.exec(row);
    const link = /<a href=["'](\/contests\/[\w-]+)["']>([^<]+)<\/a>/.exec(row);
    const length = />\s*(\d+):(\d\d)\s*<\/td>/.exec(row);
    if (!time || !link) throw new Error("AtCoder upcoming contests row could not be read");
    return {
      title: link[2].replace(/&#?\w+;/g, (e) => ENTITIES[e] ?? e).trim(),
      starts_at: new Date(`${time[1]}T${time[2]}+09:00`).toISOString(),
      platform: "atcoder",
      url: `https://atcoder.jp${link[1]}`,
      duration_min: length ? Number(length[1]) * 60 + Number(length[2]) : null,
    };
  });
}

/** "Round 7 (Div. 1)" and "Round 7 (Div. 2)" become one "Round 7 (Div. 1) and (Div. 2)". */
function joinTitles(titles: string[]): string {
  const parts = titles.map((t) => /^(.*?)\s*(\([^()]*\))$/.exec(t));
  const base = parts[0]?.[1];
  return base && parts.every((p) => p?.[1] === base) ? `${base} ${parts.map((p) => p![2]).join(" and ")}` : titles.join(" and ");
}

/** The table holds one row per site and start time, so rounds that share both share a row. */
export function joinSameStart(contests: Contest[]): Contest[] {
  const slots = new Map<string, Contest[]>();
  for (const c of contests) {
    const key = `${c.platform} ${c.starts_at}`;
    slots.set(key, [...(slots.get(key) ?? []), c]);
  }
  return [...slots.values()].map((same) => {
    same.sort((a, b) => a.title.localeCompare(b.title));
    const longest = Math.max(...same.map((c) => c.duration_min ?? 0));
    return {
      ...same[0],
      title: joinTitles(same.map((c) => c.title)).slice(0, 120),
      // The column allows 1 minute to 14 days; a longer marathon has no length.
      duration_min: longest >= 1 && longest <= 20160 ? longest : null,
    };
  });
}

/** Write one site's upcoming rounds, then drop its future rows it no longer lists. */
async function store(db: SupabaseClient, platform: Contest["platform"], listed: Contest[], now: Date): Promise<number> {
  // An empty answer is more likely a fault than every round being cancelled.
  if (listed.length === 0) return 0;
  const rows = joinSameStart(listed).filter((c) => {
    const ahead = Date.parse(c.starts_at) - now.getTime();
    return ahead > 0 && ahead <= LOOK_AHEAD_MS;
  });
  if (rows.length > 0) {
    const { error } = await db.from("contests").upsert(rows, { onConflict: "starts_at,platform" });
    if (error) throw new Error(error.message);
  }

  const { data, error } = await db.from("contests").select("id,starts_at").eq("platform", platform).gt("starts_at", now.toISOString());
  if (error) throw new Error(error.message);
  const kept = new Set(listed.map((c) => Date.parse(c.starts_at)));
  const gone = (data ?? []).filter((r) => !kept.has(Date.parse(r.starts_at))).map((r) => r.id);
  if (gone.length > 0) {
    const { error: deleteError } = await db.from("contests").delete().in("id", gone);
    if (deleteError) throw new Error(deleteError.message);
  }
  return rows.length;
}

async function get(fetcher: typeof fetch, url: string): Promise<string> {
  const { host } = new URL(url);
  const res = await fetcher(url, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${host} answered ${res.status}`);
  const body = await readBodyBounded(res, MAX_BYTES);
  if (!body) throw new Error(`${host} stopped answering`);
  if ("error" in body) throw new Error(`${host} sent too much`);
  return body.text;
}

/** Each site on its own: one failing loses nothing from the others and is named in `failed`. */
export async function syncContests(db: SupabaseClient, { now = new Date(), fetcher = fetch } = {}) {
  const sources = {
    leetcode: async () => fixedRounds("leetcode", now),
    codechef: async () => fixedRounds("codechef", now),
    codeforces: async () => parseCodeforces(JSON.parse(await get(fetcher, CODEFORCES_API))),
    atcoder: async () => parseAtcoder(await get(fetcher, ATCODER_PAGE)),
  };
  let ingested = 0;
  const failed: { site: string; reason: string }[] = [];
  await Promise.all(
    (Object.keys(sources) as (keyof typeof sources)[]).map(async (site) => {
      try {
        // Not "+= await": that reads the total before waiting, and the sites run side by side.
        const stored = await store(db, site, await sources[site](), now);
        ingested += stored;
      } catch (err) {
        failed.push({ site, reason: err instanceof Error ? err.message : String(err) });
      }
    })
  );
  return { ingested, failed };
}
