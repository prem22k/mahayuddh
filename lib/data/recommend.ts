import { createClient, currentUser } from "@/lib/supabase/client";
import { DataError } from "@/lib/data/errors";
import { getCatalogBySlugs } from "@/lib/data/problems";
import {
  acceptRate,
  explainRates,
  signalBreakdown,
  type AcceptRate,
  type LoggedRecommendation,
  type SignalBreakdown,
} from "@/lib/recommendationLog";
import {
  buildSignalsFromEvents,
  recommendNextBattle,
  type RecommendOptions,
  type Recommendation,
  type RecommendationCandidate,
} from "@/lib/recommend";
import type { ProblemEvent } from "@/types/database";

/**
 * Recommendation engine data (Step 24, Bible §24).
 *
 * The engine itself is pure (lib/recommend.ts). This module only assembles the
 * inputs from rows that already exist — §24 forbids an ML model and a
 * black-box score, and a black box would also be untestable in this repo's
 * style, so the aggregation lives where a unit test can reach it.
 */

export type RecSurface = "home" | "practice_hub" | "problem";

/**
 * Problems to consider: the caller's current sheet, unsolved first.
 *
 * Scoped to one list on purpose. Recommending from the whole 3000-problem
 * catalog would surface problems from a curriculum they are not following, and
 * the why-bullets would be about patterns they have no reason to be in.
 */
export async function getRecommendation(
  opts: { sheetSlug?: string | null; goalPattern?: string | null; limit?: number } = {},
  options: RecommendOptions = {}
): Promise<Recommendation | null> {
  const supabase = createClient();
  const user = await currentUser();
  if (!user) return null;

  const [listed, history] = await Promise.all([
    // list_problems knows its list by id only, so the slug is matched on the list itself.
    supabase
      .from("list_problems")
      .select("title_slug,category,custom_lists!inner(slug)")
      .eq("custom_lists.slug", opts.sheetSlug ?? "neetcode-150")
      .order("order_index", { ascending: true })
      .limit(400),
    supabase
      .from("problem_events")
      .select("problem_slug,kind,created_at,duration_sec")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(5000),
  ]);
  if (listed.error) throw new DataError("recommend", "Couldn't load your sheet. Retry.", { cause: listed.error });
  if (history.error) throw new DataError("recommend", "Couldn't read your history. Retry.", { cause: history.error });

  const listRows = listed.data as unknown as { title_slug: string; category: string }[];
  const events = (history.data as Pick<ProblemEvent, "problem_slug" | "kind" | "created_at" | "duration_sec">[]).map((e) => ({
    ...e,
    problem_slug: e.problem_slug.toLowerCase(),
  }));
  const slugs = Array.from(new Set(listRows.map((r) => r.title_slug)));
  // Not an error: an unknown or empty sheet means there is nothing to recommend from yet.
  if (slugs.length === 0) return null;

  const [statuses, catalog] = await Promise.all([
    supabase.from("user_problem_status").select("problem_slug,status").eq("user_id", user.id).in("problem_slug", slugs),
    getCatalogBySlugs([...slugs, ...events.map((e) => e.problem_slug)]),
  ]);
  if (statuses.error) throw new DataError("recommend", "Couldn't load your progress. Retry.", { cause: statuses.error });
  const status = new Map(
    (statuses.data as { problem_slug: string; status: string }[]).map((r) => [r.problem_slug.toLowerCase(), r.status])
  );

  // Only unsolved problems are candidates: suggesting a solved problem is the
  // single most obviously broken thing a "next battle" engine can do.
  const unsolved = slugs.filter((s) => status.get(s.toLowerCase()) !== "solved");
  if (unsolved.length === 0) return null;

  const bySlug = new Map(catalog.map((p) => [p.title_slug.toLowerCase(), p]));
  const categoryBySlug = new Map(listRows.map((r) => [r.title_slug.toLowerCase(), r.category]));

  const candidates: RecommendationCandidate[] = [];
  for (const slug of unsolved.slice(0, opts.limit ?? 400)) {
    const key = slug.toLowerCase();
    const row = bySlug.get(key);
    if (!row) continue;
    // Topics AND the sheet category: the same problem can be catalogued as
    // "Graphs" on a sheet and "Depth-First Search" in the topic list, and
    // dropping either would throw away a real prerequisite signal.
    const patterns = Array.from(
      new Set([...(row.topics ?? []), categoryBySlug.get(key) ?? ""].filter(Boolean))
    );
    candidates.push({
      titleSlug: row.title_slug,
      title: row.title,
      difficulty: (row.difficulty === "Easy" || row.difficulty === "Hard" ? row.difficulty : "Medium") as
        | "Easy"
        | "Medium"
        | "Hard",
      patterns,
    });
  }

  // Patterns come from the catalogue's topics: an event carries none of its own.
  // A question that isn't in the catalogue still counts for itself, with no pattern.
  const patternsBySlug = new Map(catalog.filter((p) => p.topics?.length).map((p) => [p.title_slug.toLowerCase(), p.topics]));
  const { patterns, problems } = buildSignalsFromEvents(events.map((e) => ({ ...e, patternsBySlug })));

  return recommendNextBattle(
    {
      candidates,
      patterns,
      problems,
      goalPattern: opts.goalPattern ?? null,
    },
    options
  );
}

// ── Logging (§24: store recommendation + accepted/rejected) ──────────────────
//
// One presentation is ONE ROW. `shown` is updated to `accepted` or `dismissed`
// rather than joined by a second insert. The first version inserted both, so
// three shown and one accepted read as 1/4 instead of 1/3 — a metric that is
// wrong by construction cannot validate a weight, which was the whole reason
// for having a log.

/**
 * Record that a recommendation was shown. Never awaited by the caller: logging
 * is best-effort and must not delay or fail the surface showing it.
 */
export async function logRecommendationShown(
  rec: Recommendation,
  surface: RecSurface
): Promise<void> {
  const supabase = createClient();
  const user = await currentUser();
  if (!user) return;

  // user_id is NOT optional here. The insert policy is
  // `auth.uid() = user_id`, and with user_id NULL that comparison is NULL rather
  // than true, so the row is rejected 403 — silently, because the only handling
  // was a console.warn. Step 24's whole point is "store recommendation +
  // accepted/rejected to validate signal weights before any AI", and
  // recommendation_log had accumulated exactly 0 rows: every recommendation had
  // been shown to every user and none of it recorded. getRecommendationStats
  // reads this table, so that surface was reading an always-empty one.
  const { error } = await supabase.from("recommendation_log").insert({
    user_id: user.id,
    problem_slug: rec.problem.titleSlug.toLowerCase(),
    problem_title: rec.problem.title,
    difficulty: rec.problem.difficulty,
    pattern: rec.problem.patterns[0] ?? null,
    why_json: rec.why,
    signal_ids: rec.signals.map((s) => s.id),
    decision: "shown",
    surface,
  });
  if (error) console.warn("logRecommendationShown failed:", error.message);
}

/**
 * Record the decision against the presentation it refers to.
 *
 * Updates the most recent still-'shown' row for this problem and surface, and
 * falls back to inserting if none is found — which happens if the page was
 * reloaded between being shown the card and pressing the button, and losing
 * that decision would silently skew the rate.
 */
export async function logRecommendationDecision(
  rec: Recommendation,
  surface: RecSurface,
  decision: "accepted" | "rejected" | "dismissed"
): Promise<void> {
  const supabase = createClient();
  const user = await currentUser();
  if (!user) return;

  const { data: existing } = await supabase
    .from("recommendation_log")
    .select("id")
    .eq("user_id", user.id)
    .eq("problem_slug", rec.problem.titleSlug.toLowerCase())
    .eq("surface", surface)
    .eq("decision", "shown")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing?.id) {
    const { error } = await supabase
      .from("recommendation_log")
      .update({ decision, updated_at: new Date().toISOString() })
      .eq("id", existing.id);
    if (error) console.warn("logRecommendationDecision failed:", error.message);
    return;
  }

  const { error } = await supabase.from("recommendation_log").insert({
    user_id: user.id,
    problem_slug: rec.problem.titleSlug.toLowerCase(),
    problem_title: rec.problem.title,
    difficulty: rec.problem.difficulty,
    pattern: rec.problem.patterns[0] ?? null,
    why_json: rec.why,
    signal_ids: rec.signals.map((s) => s.id),
    decision,
    surface,
  });
  if (error) console.warn("logRecommendationDecision insert failed:", error.message);
}

/**
 * What the log says so far, so the weights can be checked instead of argued
 * about (§24).
 */
export async function getRecommendationStats(): Promise<{
  overall: AcceptRate | null;
  perSignal: SignalBreakdown[];
  summary: string;
}> {
  const supabase = createClient();
  const user = await currentUser();
  if (!user) return { overall: null, perSignal: [], summary: "Log in to see this." };

  const { data } = await supabase
    .from("recommendation_log")
    .select("decision,signal_ids,surface,problem_slug,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(500);

  const rows = (data ?? []) as LoggedRecommendation[];
  const overall = acceptRate(rows);
  const perSignal = signalBreakdown(rows);
  return { overall, perSignal, summary: explainRates(overall, perSignal) };
}
