"use client";

import dynamic from "next/dynamic";
import { useCachedQuery } from "@/lib/cache/query";
import { hasOwnEvents } from "@/lib/data/problemEvents";
import { yearBoundsUTC } from "@/lib/rewindSeason";
import { REWIND_SEEN, useRewindYear } from "@/hooks/useRewindYear";
import { parseNonNegativeInt, useStoredState } from "@/hooks/useStoredState";

export const RewindDesk = dynamic(() => import("./Desk"), { ssr: false, loading: () => <div className="h-[212px] md:h-[262px]" /> });

/** This year's rewind on Home, in season. Null when there's nothing to show; undefined until we know, so the page doesn't jump. */
export function useRewindOnHome(userId: string | null, leetcodeProven: boolean) {
  const season = useRewindYear();
  const year = userId ? season : null;
  const [seen] = useStoredState(REWIND_SEEN, 0, parseNonNegativeInt);
  const [hidden, setHidden] = useStoredState("mahayuddh_rewind_hidden", 0, parseNonNegativeInt);
  const own = useCachedQuery(year && !leetcodeProven ? ["rewind-ready", year] : null, () => hasOwnEvents(yearBoundsUTC(year!)), {
    freshForMs: 60 * 60_000,
  });
  if (own.isLoading) return undefined;
  if (!year || !(leetcodeProven || own.data)) return null;
  return { year, read: seen === year, onDesk: hidden !== year, hide: () => setHidden(year) };
}
