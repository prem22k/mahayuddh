"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { getMyPrimerProgress } from "@/lib/data/primerProgress";
import { learnKey } from "@/lib/learnProgress";

/** Which course lessons the reader has finished. Signed out, none are. */
export function useLearnProgress() {
  const { user } = useAuth();
  const { data } = useCachedQuery(user ? ["primer-progress"] : null, () => getMyPrimerProgress());
  return {
    user,
    isDone: (track: string, lesson: string) => !!data?.[learnKey(track, lesson)]?.read_at,
  };
}
