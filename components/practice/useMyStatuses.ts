"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { getMyHackerRankSolves } from "@/lib/data/externalSolves";
import { getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import type { ProblemStatus } from "@/components/ui/ProblemRow";

/** Your own mark on each question. `ready` is false while signed out or loading, when nothing should be claimed.
 * SQL pages also ask for the HackerRank questions you marked. */
export function useMyStatuses({ hackerRank = false } = {}) {
  const { user } = useAuth();
  const { data } = useCachedQuery(user ? ["my-statuses"] : null, async () => toStatusMap(await getUserStatusesBySlugs(user!.id)));
  const { data: marked } = useCachedQuery(user && hackerRank ? ["external-solves", "hackerrank"] : null, getMyHackerRankSolves);
  const solved = (slug: string) => data?.[slug] === "solved" || !!marked?.[slug];
  return {
    user,
    ready: !!data && (!hackerRank || !!marked),
    solved,
    /** The log entries behind a HackerRank mark, to take it back. */
    markIds: (slug: string) => marked?.[slug] ?? [],
    solvedAny: Object.values(data ?? {}).includes("solved"),
    countSolved: (questions: { slug: string }[]) => questions.filter((q) => solved(q.slug)).length,
    glyph: (slug: string): ProblemStatus => (solved(slug) ? "self-reported" : data?.[slug] === "attempted" ? "attempted" : "none"),
  };
}
