"use client";

import React from "react";
import Link from "next/link";
import { useCachedQuery } from "@/lib/cache/query";
import { hasOwnEvents } from "@/lib/data/problemEvents";
import { yearBoundsUTC } from "@/lib/rewindSeason";
import { REWIND_SEEN, useRewindYear } from "@/hooks/useRewindYear";
import { parseNonNegativeInt, useStoredState } from "@/hooks/useStoredState";

/** The year waiting to be opened, or null: out of season, already read, or nothing in it. */
export function useRewindWaiting(userId: string | null, leetcodeProven: boolean): number | null {
  const year = useRewindYear();
  const [seen] = useStoredState(REWIND_SEEN, 0, parseNonNegativeInt);
  const unread = userId && seen !== year ? year : null;
  const { data: active } = useCachedQuery(unread && !leetcodeProven ? ["rewind-ready", unread] : null, () => hasOwnEvents(yearBoundsUTC(unread!)), {
    freshForMs: 60 * 60_000,
  });
  return leetcodeProven || active ? unread : null;
}

/** The closed notebook, lying at the top of the list until it has been read. */
export function RewindWaiting({ year }: { year: number }) {
  return (
    <Link href="/rewind" className="group flex items-center gap-5">
      <svg viewBox="0 0 60 92" className="h-[92px] w-[60px] shrink-0 -rotate-6 transition-transform duration-200 group-hover:-rotate-2" aria-hidden>
        <path d="M6 3h48a5 5 0 0 1 5 5v77a5 5 0 0 1-5 5H6z" fill="var(--color-surface)" stroke="var(--color-hairline-strong)" />
        <path d="M3 1h48a5 5 0 0 1 5 5v77a5 5 0 0 1-5 5H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="var(--color-primary)" />
        <path d="M3 1h6v87H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="var(--color-text-primary)" />
        <rect x="15" y="14" width="35" height="24" rx="1.5" fill="var(--color-surface)" />
        <rect x="16.5" y="15.500" width="32" height="21" rx=".5" fill="none" stroke="var(--color-text-primary)" strokeWidth=".7" />
        <text x="32.500" y="30.500" textAnchor="middle" fontFamily="var(--font-display)" fontSize="13" fontWeight="600" fill="var(--color-pattern)">
          {year}
        </text>
      </svg>
      <span className="min-w-0">
        <span className="type-title block text-text-primary">Your {year} is ready</span>
        <span className="mt-0.5 block text-[15px] leading-6 text-text-secondary">Every day you showed up, in one notebook.</span>
        <span className="mt-1 block text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] group-hover:underline">Open it</span>
      </span>
    </Link>
  );
}
