/** SERVER-ONLY. What someone has written for everyone to read, for /u/[username]. */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Approach, Primer } from "@/types/database";

export type PublicApproach = Pick<Approach, "id" | "problem_slug" | "pattern" | "core_idea" | "created_at"> & {
  fork_count: number | null;
  /** From our list of questions. Null when it isn't in it. */
  question: { title: string; difficulty: string | null; question_id: string | number | null } | null;
};
export type PublicLesson = Pick<Primer, "id" | "slug" | "pattern" | "title" | "recognize_when" | "starter_slugs">;

/** shortcut: the newest 50 of each, page them once someone has written more. */
const MOST = 50;

/** The filters are written out, so it's plain here that a squad's own approach can never be in it. */
export async function getTeaching(client: SupabaseClient, userId: string): Promise<{ approaches: PublicApproach[]; lessons: PublicLesson[] }> {
  const [written, lessons] = await Promise.all([
    client
      .from("approaches")
      .select("id,problem_slug,pattern,core_idea,created_at,fork_count")
      .eq("user_id", userId)
      .eq("visibility", "public")
      .order("updated_at", { ascending: false })
      .limit(MOST),
    client
      .from("primers")
      .select("id,slug,pattern,title,recognize_when,starter_slugs")
      .eq("author_id", userId)
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(MOST),
  ]);
  const approaches = (written.data ?? []) as Omit<PublicApproach, "question">[];
  const slugs = [...new Set(approaches.map((a) => a.problem_slug.toLowerCase()))];
  const found = slugs.length ? await client.from("problems").select("title_slug,title,difficulty,question_id").in("title_slug", slugs) : null;
  const error = written.error ?? lessons.error ?? found?.error;
  if (error) throw new Error("Couldn't read what they've written. Try again.", { cause: error });
  const questions = new Map((found?.data ?? []).map(({ title_slug, ...q }) => [String(title_slug), q as PublicApproach["question"]]));
  return {
    approaches: approaches.map((a) => ({ ...a, question: questions.get(a.problem_slug.toLowerCase()) ?? null })),
    lessons: (lessons.data ?? []) as PublicLesson[],
  };
}
