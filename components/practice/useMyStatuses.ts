"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { getMyMarkedSolves } from "@/lib/data/externalSolves";
import { getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import type { ProblemStatus } from "@/components/ui/ProblemRow";

/** Your own mark on each question. `ready` is false while signed out or loading, when nothing should be claimed.
 * SQL pages and the question library also ask for the HackerRank and CSES questions you marked.
 * `hackerRank` is the older name for `marked`. */
export function useMyStatuses(opts: { hackerRank?: boolean; marked?: boolean } = {}) {
  const wantMarks = opts.marked ?? opts.hackerRank ?? false;
  const { user } = useAuth();
  const { data } = useCachedQuery(user ? ["my-statuses"] : null, async () => toStatusMap(await getUserStatusesBySlugs(user!.id)));
  const { data: marked } = useCachedQuery(user && wantMarks ? ["external-solves", "marked"] : null, getMyMarkedSolves);
  const solved = (slug: string) => data?.[slug] === "solved" || !!marked?.[slug];
  return {
    user,
    ready: !!data && (!wantMarks || !!marked),
    solved,
    /** The log entries behind a hand mark, to take it back. */
    markIds: (slug: string) => marked?.[slug] ?? [],
    solvedAny: Object.values(data ?? {}).includes("solved"),
    countSolved: (questions: { slug: string }[]) => questions.filter((q) => solved(q.slug)).length,
    glyph: (slug: string): ProblemStatus => (solved(slug) ? "self-reported" : data?.[slug] === "attempted" ? "attempted" : "none"),
  };
}
