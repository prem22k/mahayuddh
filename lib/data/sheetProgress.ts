import { createClient } from "@/lib/supabase/client";
import { CURATED_SHEETS } from "@/lib/data/curatedSheetsData";
import { getUserStatusesBySlugs } from "@/lib/data/sheets";

/** The three pinned sheets the shell and the Practice hub show. */
export const PINNED_SHEETS = [
  { slug: "neetcode-150", title: "NeetCode 150", about: "150 questions across every common pattern. A good main list." },
  { slug: "blind-75", title: "Blind 75", about: "The 75 asked most often. Pick this one if you're short on time." },
  { slug: "striver-sde", title: "Striver SDE", about: "Popular for placements in India, from arrays to dynamic programming." },
] as const;

export type SheetProgress = { total: number; solved: number };

// Caching belongs to the client cache (lib/cache), which keys this per user
// as "pinned-sheet-progress", keeps it fresh for five minutes across
// navigations, and can be invalidated after a solve or a LeetCode sync. This
// module used to keep its own five-minute copy too, which no invalidation
// could reach: the sidebar kept old percentages after a sync or a solve. Only
// concurrent calls are shared now.
let inflight: { userId: string; promise: Promise<Record<string, SheetProgress | null>> } | null = null;

/**
 * Measured progress for the pinned sheets: list size plus the user's own
 * solved marks. A sheet whose fetch fails maps to null so callers render it
 * without a number rather than a made-up one.
 */
export async function getPinnedSheetProgress(
  userId: string
): Promise<Record<string, SheetProgress | null>> {
  if (inflight && inflight.userId === userId) return inflight.promise;
  const promise = (async () => {
    const [statuses, { data }] = await Promise.all([
      getUserStatusesBySlugs(userId).catch(() => null),
      createClient()
        .from("list_problems")
        .select("title_slug,custom_lists!inner(slug)")
        .in("custom_lists.slug", PINNED_SHEETS.map((s) => s.slug)),
    ]);
    const solved = new Set((statuses ?? []).filter((s) => s.status === "solved").map((s) => s.problem_slug));
    const rows = (data ?? []) as unknown as { title_slug: string; custom_lists: { slug: string } }[];
    return Object.fromEntries(
      PINNED_SHEETS.map(({ slug }) => {
        const listed = rows.filter((r) => r.custom_lists.slug === slug);
        // Same rule as getListWithProblems: a short answer means the list we ship with the app.
        const ours = CURATED_SHEETS.find((s) => s.slug === slug)?.problems ?? [];
        const questions = listed.length < ours.length ? ours : listed;
        return [slug, statuses && { total: questions.length, solved: questions.filter((q) => solved.has(q.title_slug)).length }];
      })
    );
  })().finally(() => {
    if (inflight?.promise === promise) inflight = null;
  });
  inflight = { userId, promise };
  return promise;
}
