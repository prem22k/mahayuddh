import { createClient, currentUser } from "@/lib/supabase/client";
import { DataError } from "@/lib/data/errors";
import { track } from "@/lib/analytics";

export interface PrimerProgress {
  primer_slug: string;
  read_at: string | null;
  mastered_at: string | null;
}

/**
 * Your read and mastered state for every primer you've touched, by slug.
 *
 * A plain object, not a Map: the query cache compares results by hashing
 * them, every Map hashes alike, and a refetch after "Mark as read" was
 * treated as unchanged, so the page never re-rendered.
 */
export async function getMyPrimerProgress(): Promise<Record<string, PrimerProgress>> {
  const supabase = createClient();
  const user = await currentUser();
  if (!user) return {};
  const { data, error } = await supabase
    .from("primer_progress")
    .select("primer_slug,read_at,mastered_at")
    .eq("user_id", user.id);
  if (error) throw new DataError("primers", "Couldn't load your lesson progress. Retry.", { cause: error });
  return Object.fromEntries(((data ?? []) as PrimerProgress[]).map((p) => [p.primer_slug, p]));
}

/** Returns the lessons stamped for the first time. */
async function stamp(slugs: string[], column: "read_at" | "mastered_at"): Promise<string[]> {
  const supabase = createClient();
  const user = await currentUser();
  if (!user) return [];
  const now = new Date().toISOString();
  // First time only: an existing timestamp is kept, so "read" and "mastered"
  // record when it first happened.
  const { data: stamped } = await supabase
    .from("primer_progress")
    .select("primer_slug")
    .eq("user_id", user.id)
    .in("primer_slug", slugs)
    .not(column, "is", null);
  const had = new Set((stamped ?? []).map((p) => p.primer_slug));
  const first = slugs.filter((slug) => !had.has(slug));
  if (first.length === 0) return [];
  const { error } = await supabase
    .from("primer_progress")
    .upsert(first.map((slug) => ({ user_id: user.id, primer_slug: slug, [column]: now, updated_at: now })), { onConflict: "user_id,primer_slug" });
  if (error) throw new DataError("primers", "Couldn't save that. Retry.", { cause: error });
  return first;
}

/** Mark a primer read: at the end of the page, or from the button. */
export async function markPrimerRead(slug: string): Promise<boolean> {
  const first = (await stamp([slug], "read_at")).length > 0;
  if (first) track("primer_completed", { primer_slug: slug });
  return first;
}

/** Record the first time the mastery rule held for these primers. True when any is new. */
export async function markPrimersMastered(slugs: string[]): Promise<boolean> {
  const first = await stamp(slugs, "mastered_at");
  for (const slug of first) track("pattern_mastered", { primer_slug: slug });
  return first.length > 0;
}
