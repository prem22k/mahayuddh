"use client";

import React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { AvatarStack } from "@/components/ui/Avatar";
import { PersonLink } from "@/components/ui/PersonLink";
import { cn } from "@/lib/utils";

/**
 * The Arena's left page: today's question. The page owns every fetch and
 * handler; these only lay out what it already knows.
 */

export function TodayTitle({ title, slug, difficulty, pattern, patternHref, badge }: { title: string; slug: string; difficulty: string; pattern: string; patternHref?: string; badge?: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-text-primary md:text-[36px]">
        <Link href={`/practice/${slug}`} className="hover:text-pattern max-md:inline-flex max-md:min-h-[44px] max-md:items-center">
          {title}
        </Link>
      </h2>
      <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm leading-5 text-text-secondary tnum">
        {badge}
        <DifficultyBadgeNew difficulty={difficulty} />
        <PatternChip label={pattern} href={patternHref ?? `/patterns/${encodeURIComponent(pattern)}`} />
      </p>
    </div>
  );
}

/** Why today's question was picked, closed until asked for. */
export function WhyThisOne({ reasons }: { reasons: string[] }) {
  if (reasons.length === 0) return null;
  return (
    <details className="group">
      <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline md:min-h-0 [&::-webkit-details-marker]:hidden">
        Why this one?
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
      </summary>
      <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-6 text-text-primary marker:text-pattern">
        {reasons.map((r) => (
          <li key={r} className="pl-1">
            {r}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Who in the squad has solved it, and the time to beat. */
export function SquadSolvedLine({
  hasSquad,
  avatars,
  solverNames,
  total,
  fastest,
}: {
  hasSquad: boolean;
  /** Today's solvers when there are any, otherwise the squad. */
  avatars: { name: string; src?: string | null }[];
  solverNames: string[];
  total: number;
  fastest: { time: string; name: string; verified: boolean } | null;
}) {
  const names = solverNames.slice(0, solverNames.length > 3 ? 2 : 3);
  const more = solverNames.length - names.length;
  const list = new Intl.ListFormat("en").formatToParts([...names, ...(more > 0 ? [`${more} more`] : [])]).map(({ value }, i) =>
    names.includes(value) ? <PersonLink key={i} username={value}>{value}</PersonLink> : value
  );
  return (
    <div className="flex items-center gap-3">
      {avatars.length > 0 && <AvatarStack people={avatars} className="shrink-0 *:ring-surface" />}
      <p className="text-[15px] leading-6 text-text-secondary">
        {!hasSquad
          ? "You're practising on your own. Invite friends and you'll all get the same question."
          : solverNames.length === 0
            ? "Nobody in your squad has solved it yet. Be the first."
            : <>{list} solved it, {solverNames.length} of {total} so far.</>}
        {fastest && (
          <>
            {" "}
            Time to beat:{" "}
            <span className={cn("font-semibold tnum", fastest.verified ? "text-verified" : "text-text-primary")}>{fastest.time}</span> by <PersonLink username={fastest.name}>@{fastest.name}</PersonLink>.
          </>
        )}
      </p>
    </div>
  );
}

/** The left page when there's no question: the list failed to load, or there's nothing to pick from. */
export function TodayUnavailable({ title, body, action }: { title: string; body: string; action: React.ReactNode }) {
  return (
    <div className="flex min-h-[220px] flex-col justify-center gap-4" role="status">
      <div>
        <h2 className="type-title text-text-primary">{title}</h2>
        <p className="mt-1 max-w-[52ch] text-[15px] leading-6 text-text-secondary">{body}</p>
      </div>
      <div>{action}</div>
    </div>
  );
}
