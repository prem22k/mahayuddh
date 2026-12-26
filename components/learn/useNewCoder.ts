"use client";

import { useSyncExternalStore } from "react";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { getMyPrimerProgress } from "@/lib/data/primerProgress";
import { getMySites } from "@/lib/data/siteAccounts";
import { learnKey } from "@/lib/learnProgress";
import { newCoder } from "@/lib/newCoder";
import { onStartPoint, readStartPoint } from "@/lib/startPoint";

const PREFIX = learnKey("basics", "");

/**
 * Whether this reader is still learning to write code, so a page can open at
 * the beginning by default. `answer` is null while an account is loading.
 */
export function useNewCoder() {
  const { profile } = useAuth();
  const { user, ready, solvedAny } = useMyStatuses();
  const { data } = useCachedQuery(user ? ["primer-progress"] : null, () => getMyPrimerProgress());
  const sites = useCachedQuery(user ? ["my-sites"] : null, getMySites);
  const start = useSyncExternalStore(onStartPoint, readStartPoint, () => null);
  const read = Object.keys(data ?? {}).filter((k) => k.startsWith(PREFIX) && data?.[k]?.read_at);
  const loading = !!user && (!ready || !data || sites.isLoading);
  return {
    lessonsRead: read.length,
    answer: loading
      ? null
      : newCoder({
          start,
          solvedAny: solvedAny || !!sites.data?.some((s) => s.solved > 0),
          linkedLeetCode: !!profile?.leetcode_username,
          lessonsRead: read.length,
          finishedBasics: read.includes(learnKey("basics", "first-ten")),
        }),
  };
}
