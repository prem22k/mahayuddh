"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import type { ProblemStatus } from "@/components/ui/ProblemRow";

/** Your own mark on each question. `ready` is false while signed out or loading, when nothing should be claimed. */
export function useMyStatuses() {
  const { user } = useAuth();
  const { data } = useCachedQuery(user ? ["my-statuses"] : null, async () => toStatusMap(await getUserStatusesBySlugs(user!.id)));
  const solved = (slug: string) => data?.[slug] === "solved";
  return {
    user,
    ready: !!data,
    solved,
    solvedAny: Object.values(data ?? {}).includes("solved"),
    countSolved: (questions: { slug: string }[]) => questions.filter((q) => solved(q.slug)).length,
    glyph: (slug: string): ProblemStatus => (solved(slug) ? "self-reported" : data?.[slug] === "attempted" ? "attempted" : "none"),
  };
}
