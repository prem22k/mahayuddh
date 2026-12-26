import { createClient } from "@/lib/supabase/client";
import type { Contest } from "@/lib/contestTimetable";
import { DataError } from "./errors";

/** Contests that haven't started, soonest first. */
export async function getUpcomingContests(): Promise<Contest[]> {
  const { data, error } = await createClient()
    .from("contests")
    .select("title,starts_at,platform,url,duration_min")
    .gt("starts_at", new Date().toISOString())
    .order("starts_at")
    .limit(100);
  if (error) throw new DataError("contests", "We couldn't load the timetable. Try again.", { cause: error });
  return (data ?? []) as Contest[];
}
