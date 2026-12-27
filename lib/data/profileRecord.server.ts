/**
 * SERVER-ONLY. The read behind /profile, /u/[username] and the share picture.
 *
 * What others may see is decided in the database (profile_record), never here:
 * a part its owner hides doesn't reach this server at all.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { doneHere } from "@/lib/data/rewind.server";
import { questionIndex } from "@/lib/data/questions.server";
import { fetchYearActivity } from "@/lib/leetcode";
import { monthRows, patternChapters, yearMarks, type Mark, type PatternChapter, type ProfileRecord } from "@/lib/profileRecord";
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
}

async function read(client: SupabaseClient, userId: string, asOthers: boolean) {
  const service = getServiceClient();
  if (!service) throw new Error(UNREAD);
  const [answer, account] = await Promise.all([
    client.rpc("profile_record", { p_user: userId, p_as_others: asOthers }),
    // The name asks LeetCode for the days below and never leaves this function.
    service.from("profiles").select("leetcode_username,leetcode_verified_at").eq("id", userId).maybeSingle(),
  ]);
  if (answer.error || account.error) throw new Error(UNREAD, { cause: answer.error ?? account.error });
  const record = answer.data as ProfileRecord | null;
  if (!record) return null;

  const { leetcode_username: name = null, leetcode_verified_at: checked = null } = (account.data ?? {}) as Record<string, string | null>;
  // The twelve months can touch two years. Half an answer would leave a gap that looks like days off.
  const years = [...new Set([record.from, record.today].map((day) => Number(day.slice(0, 4))))];
  const answers = name && checked && record.days ? await Promise.all(years.map((year) => fetchYearActivity(name, year))) : [];
  const calendar = answers.length && answers.every((a) => a !== null) ? (Object.assign({}, ...answers) as Record<string, number>) : null;
  const leetcode: ProfileView["leetcode"] = !name ? "none" : !checked ? "prove" : answers.length && !calendar ? "failed" : "yes";
  return { record, calendar, leetcode };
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
  const { calendar, leetcode } = found;
  const { keys, ...record } = found.record;
  const { from, today, days } = record;
  const [done, counted] = await Promise.all([
    asOthers ? null : doneHere(client, userId, { from: new Date(midnight(from)).toISOString(), to: new Date(midnight(today) + 86_400_000).toISOString() }),
    countPatterns(userId, record.patterns, keys),
  ]);
  return { record, marks: days && yearMarks({ from, today, days }, calendar, done), leetcode, ...counted };
}

/** The twelve months as others see them, for the share picture. `year` is null when the days are hidden. */
export async function getProfileYear(client: SupabaseClient, userId: string) {
  const found = await read(client, userId, true);
  if (!found) return null;
  const { name, joined, from, today, days } = found.record;
  const marks = days && yearMarks({ from, today, days }, found.calendar, null);
  return { name, year: marks && { days: marks.size, rows: monthRows(marks, squadDayKeyFromISO(joined), today) } };
}
