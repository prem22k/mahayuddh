/**
 * SERVER-ONLY. The read behind /profile, /u/[username] and the share picture.
 *
 * What others may see is decided in the database (profile_record), never here:
 * a part its owner hides doesn't reach this server at all.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { doneHere } from "@/lib/data/rewind.server";
import { questionIndex } from "@/lib/data/questions.server";
import { githubAccount, readGitHub } from "@/lib/github.server";
import { fetchLeetCodeDetail, fetchYearActivity } from "@/lib/leetcode";
import { monthRows, patternChapters, yearMarks, type Mark, type PatternChapter, type ProfileRecord, type RecordSite } from "@/lib/profileRecord";
import type { GitHubStats, LeetCodeDetail, RatingHistory } from "@/lib/profileStats";
import { siteInfo, type ConnectSite, type SiteStats } from "@/lib/siteAccounts";
import { readRatings } from "@/lib/siteAccounts.server";
import { squadDayKeyFromISO } from "@/lib/squadDays";
import { getServiceClient } from "@/lib/supabase/service";

const UNREAD = "Couldn't read this profile. Try again.";

export interface ProfileView {
  /** Without the exact questions: a page gets only their counts. */
  record: Omit<ProfileRecord, "keys">;
  /** Null when the days are hidden. */
  marks: Map<string, Mark> | null;
  /** "prove" is a name nobody has checked. "failed" is a checked one LeetCode didn't answer for this time. */
  leetcode: "none" | "prove" | "yes" | "failed";
  /** Null when the patterns are hidden. */
  chapters: PatternChapter[] | null;
  /** The LeetCode questions couldn't be read, so the pattern counts are too low. */
  partial: boolean;
  /** From LeetCode, most solved first. Null when hidden or not known. */
  topics: LeetCodeDetail["topics"] | null;
  /** From every site that gives them. */
  badges: (SiteStats["badges"][number] & { site: RecordSite })[];
  /** Contests they took part in. Null when it is hidden, or when a site couldn't tell us. */
  contests: number | null;
  /** How each rating moved. Empty for others while the usernames are hidden: a place in a contest gives the name away. */
  history: RatingHistory[];
  /** Null when hidden, not connected, or when GitHub didn't answer. */
  github: GitHubStats | null;
  /** Their own page only: nothing from GitHub is connected yet. */
  addGitHub: boolean;
}

interface ConnectedRow {
  site: ConnectSite;
  handle: string;
  rating: number | null;
  max_rating: number | null;
  stats: SiteStats | null;
}

async function read(client: SupabaseClient, userId: string, asOthers: boolean) {
  const service = getServiceClient();
  if (!service) throw new Error(UNREAD);
  const [answer, account, connected, githubIs] = await Promise.all([
    client.rpc("profile_record", { p_user: userId, p_as_others: asOthers }),
    // The name asks LeetCode for the days below and never leaves this function.
    service.from("profiles").select("leetcode_username,leetcode_verified_at,contest_attended,hidden_parts").eq("id", userId).maybeSingle(),
    service.from("site_accounts").select("site,handle,rating,max_rating,stats").eq("user_id", userId).order("connected_at"),
    githubAccount(service, userId),
  ]);
  if (answer.error || account.error || connected.error) throw new Error(UNREAD, { cause: answer.error ?? account.error ?? connected.error });
  const record = answer.data as ProfileRecord | null;
  if (!record) return null;

  const { leetcode_username: name = null, leetcode_verified_at: checked = null, contest_attended: attended = 0, hidden_parts: hidden = [] } = account.data ?? {};
  const rated = record.ratings?.map((r) => r.site) ?? [];
  const accounts = connected.data as ConnectedRow[];
  const codeforces = accounts.find((a) => a.site === "codeforces");
  // profile_record doesn't know the counted sites. They follow the same switches: a hidden part is null, and stays it.
  const counted = accounts.filter((a) => siteInfo(a.site).counted);
  const none = { easy: 0, medium: 0, hard: 0, unrated: 0 };
  for (const { site, handle, rating, max_rating: best, stats } of counted) {
    const { easy, medium, hard, unrated } = stats ?? none;
    if (!siteInfo(site).noQuestions) record.solved?.push({ site, easy, medium, hard, unrated, waiting: !stats });
    if (rating) record.ratings?.push({ site, rating, best });
    record.sites?.push({ site, handle });
  }
  // The twelve months can touch two years. Half an answer would leave a gap that looks like days off.
  const years = [...new Set([record.from, record.today].map((day) => Number(day.slice(0, 4))))];
  const own = record.hidden !== null;
  const [answers, detail, results, github] = await Promise.all([
    name && checked && record.days ? Promise.all(years.map((year) => fetchYearActivity(name, year))) : [],
    name && checked && (record.solved || record.patterns || record.ratings) ? fetchLeetCodeDetail(name) : null,
    codeforces && rated.includes("codeforces") ? readRatings(codeforces.handle) : [],
    githubIs && (own || !hidden.includes("github")) ? readGitHub(githubIs) : null,
  ]);
  const calendar = answers.length && answers.every((a) => a !== null) ? (Object.assign({}, ...answers) as Record<string, number>) : null;
  const leetcode: ProfileView["leetcode"] = !name ? "none" : !checked ? "prove" : answers.length && !calendar ? "failed" : "yes";
  // AtCoder doesn't let programs read this, and HackerEarth gives a rating without its contests.
  const untold = rated.includes("atcoder") || counted.some((a) => a.rating && !a.stats?.contests.length);
  const elsewhere = counted.reduce((n, a) => n + (a.stats?.contests.length ?? 0), 0);
  const contests = results && record.ratings && !untold ? results.length + elsewhere + (rated.includes("leetcode") ? (detail?.results.length ?? attended) : 0) : null;
  const history: RatingHistory[] = [];
  if (record.ratings && record.sites) {
    if (detail?.results.length) history.push({ site: "leetcode", results: detail.results });
    if (results?.length) history.push({ site: "codeforces", results });
    for (const { site, stats } of counted) if (stats?.contests.length) history.push({ site, results: stats.contests });
  }
  const badges: ProfileView["badges"] = [
    ...(detail?.badges ?? []).map((b) => ({ ...b, site: "leetcode" as const })),
    ...counted.flatMap(({ site, stats }) => (stats?.badges ?? []).map((b) => ({ ...b, site }))),
  ];
  const more = { topics: record.patterns && detail?.topics.length ? detail.topics : null, badges: record.solved ? badges : [], contests, history, github, addGitHub: own && !githubIs };
  return { record, calendar, leetcode, more };
}

/** Someone else's answer comes without the questions. If their patterns are shown, they are read and counted here. */
async function countPatterns(userId: string, shown: boolean, keys: string[] | null): Promise<Pick<ProfileView, "chapters" | "partial">> {
  if (shown && !keys) {
    const answer = await getServiceClient()?.rpc("profile_record", { p_user: userId });
    if (!answer || answer.error) throw new Error(UNREAD, { cause: answer?.error });
    keys = (answer.data as ProfileRecord | null)?.keys ?? null;
  }
  const index = keys?.length ? await questionIndex() : null;
  return { chapters: keys && patternChapters(keys, index?.rows ?? []), partial: index?.partial ?? false };
}

const midnight = (day: string) => Date.parse(`${day}T00:00:00+05:30`);

/** Null when there is no such person, or one of the two has blocked the other. */
export async function getProfileView(client: SupabaseClient, userId: string, asOthers: boolean): Promise<ProfileView | null> {
  const found = await read(client, userId, asOthers);
  if (!found) return null;
  const { calendar, leetcode, more } = found;
  const { keys, ...record } = found.record;
  const { from, today, days } = record;
  const [done, counted] = await Promise.all([
    asOthers ? null : doneHere(client, userId, { from: new Date(midnight(from)).toISOString(), to: new Date(midnight(today) + 86_400_000).toISOString() }),
    countPatterns(userId, record.patterns, keys),
  ]);
  return { record, marks: days && yearMarks({ from, today, days }, calendar, done), leetcode, ...more, ...counted };
}

/** The twelve months as others see them, for the share picture. `year` is null when the days are hidden. */
export async function getProfileYear(client: SupabaseClient, userId: string) {
  const found = await read(client, userId, true);
  if (!found) return null;
  const { name, joined, from, today, days } = found.record;
  const marks = days && yearMarks({ from, today, days }, found.calendar, null);
  return { name, year: marks && { days: marks.size, rows: monthRows(marks, squadDayKeyFromISO(joined), today) } };
}
