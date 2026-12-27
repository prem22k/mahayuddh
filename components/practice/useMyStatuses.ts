"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { getMyMarkedSolves } from "@/lib/data/externalSolves";
import { getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import { getMyProvenSolves } from "@/lib/data/siteAccounts";
import type { ProblemStatus } from "@/components/ui/ProblemRow";

/** Your own mark on each question. `ready` is false while signed out or loading, when nothing should be claimed.
 * SQL pages and the question library also ask for questions on other sites: those you marked, and those a connected site says you solved. */
export function useMyStatuses(opts: { marked?: boolean } = {}) {
  const wantMarks = opts.marked ?? false;
  const { user } = useAuth();
  const statuses = useCachedQuery(user ? ["my-statuses"] : null, async () => toStatusMap(await getUserStatusesBySlugs(user!.id)));
  const marks = useCachedQuery(user && wantMarks ? ["external-solves", "marked"] : null, getMyMarkedSolves);
  const siteSolves = useCachedQuery(user && wantMarks ? ["site-solves"] : null, getMyProvenSolves);
  const { data } = statuses;
  const { data: marked } = marks;
  const { data: provenKeys } = siteSolves;
  /** A connected site says so, which no mark of your own can change. */
  const proven = (slug: string) => !!provenKeys?.[slug];
  const solved = (slug: string) => data?.[slug] === "solved" || !!marked?.[slug] || proven(slug);
  return {
    user,
    ready: !!data && (!wantMarks || (!!marked && !!provenKeys)),
    /** A read that never arrived, so `ready` won't turn true without a retry. */
    failed: [statuses, marks, siteSolves].some((q) => !!q.error && !q.data),
    retry: () => void Promise.all([statuses.refresh(), marks.refresh(), siteSolves.refresh()]),
    solved,
    proven,
    /** The log entries behind a hand mark, to take it back. */
    markIds: (slug: string) => marked?.[slug] ?? [],
    solvedAny: Object.values(data ?? {}).includes("solved"),
    countSolved: (questions: { slug: string }[]) => questions.filter((q) => solved(q.slug)).length,
    glyph: (slug: string): ProblemStatus => (proven(slug) ? "verified" : solved(slug) ? "self-reported" : data?.[slug] === "attempted" ? "attempted" : "none"),
  };
}
