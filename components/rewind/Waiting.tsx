"use client";

import React from "react";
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

/** A small gold notebook, for the menu. */
export function NotebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 18 18" {...props} strokeWidth={0} aria-hidden>
      <path d="M4 1.500h9.500a1.500 1.500 0 0 1 1.500 1.500v12a1.500 1.500 0 0 1-1.500 1.500H4z" fill="var(--color-primary)" />
      <path d="M3.500 1.500h2.200v15H3.500a.5.5 0 0 1-.5-.5V2a.5.5 0 0 1 .5-.5z" fill="var(--color-text-primary)" />
      <path d="M7.700 4.200h5.300v3.800H7.700z" fill="var(--color-surface)" />
    </svg>
  );
}
