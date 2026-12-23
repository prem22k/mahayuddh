"use client";

import React from "react";
import Link from "next/link";
import { getMemberWeekGrid, getSquadName, getSquadStreak } from "@/lib/data/squadActivity";
import { getActiveGoalPattern, getSquadMemberIds } from "@/lib/data/squads";
import { getRecaps } from "@/lib/data/recap";
import { recapRecency, type WeekCounts } from "@/lib/recap";
import { useCachedQuery } from "@/lib/cache/query";
import { Progress, ruled } from "@/components/ui/Paper";

/** Counts for the rail: the squad's activity this (recap) week; see countWeekFeedRows. */
export type WeekStats = WeekCounts;

/**
 * Squad facts the feed rail shows next to the stream. Every field starts (and
 * stays, on a failed read) as null, which the rail renders as "absent" — a
 * rail of zeros on a network hiccup would read as a squad that did nothing.
 */
export interface SquadPulse {
  name: string | null;
  memberCount: number | null;
  /** Oldest → newest, share of members (0–1) who solved that squad-local day. */
  week: number[] | null;
  solvedToday: number | null;
  streakDays: number | null;
  goalPattern: string | null;
  /** undefined while loading; null when the squad has no recap yet. */
  latestRecap: { weekStart: string; weekEnd: string } | null | undefined;
}

const EMPTY: SquadPulse = {
  name: null,
  memberCount: null,
  week: null,
  solvedToday: null,
  streakDays: null,
  goalPattern: null,
  latestRecap: undefined,
};

export function useSquadPulse(squadId: string | null): SquadPulse {
  const query = useCachedQuery(
    squadId ? ["squad-pulse", squadId] : null,
    async (): Promise<SquadPulse> => {
      const sid = squadId as string;
      const [name, goalPattern, recaps, ids] = await Promise.all([
        getSquadName(sid).catch(() => null),
        getActiveGoalPattern(sid).catch(() => null),
        getRecaps(sid, 1).catch(() => []),
        getSquadMemberIds(sid).catch(() => [] as string[]),
      ]);

      const latestRecap = recaps[0]
        ? { weekStart: recaps[0].week_start, weekEnd: recaps[0].week_end }
        : null;

      let week: number[] | null = null;
      let solvedToday: number | null = null;
      let streakDays: number | null = null;

      if (ids.length > 0) {
        const [grid, streak] = await Promise.all([
          getMemberWeekGrid(ids, 7).catch(() => null),
          getSquadStreak(ids).catch(() => null),
        ]);
        if (grid) {
          const rows = ids.map((id) => grid[id] ?? []);
          week = Array.from({ length: 7 }, (_, i) => rows.filter((r) => r[i]).length / ids.length);
          solvedToday = rows.filter((r) => r[6]).length;
        }
        if (streak) {
          streakDays = streak.days;
        }
      }

      return {
        name,
        memberCount: ids.length,
        week,
        solvedToday,
        streakDays,
        goalPattern,
        latestRecap,
      };
    },
    { freshForMs: 10_000 }
  );

  return query.data ?? EMPTY;
}

function shortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Copy for the recap link. "Last week's" only when the recap really is for last week. */
function recapCopy(r: SquadPulse["latestRecap"]): { title: string; sub: string | null } {
  if (r === undefined) return { title: "Weekly recaps", sub: null };
  if (r === null) return { title: "Weekly recap", sub: "Not made yet" };
  const sub = `Week of ${shortDate(r.weekStart)}`;
  switch (recapRecency(r.weekStart)) {
    case "current":
      return { title: "This week's recap", sub };
    case "last":
      return { title: "Last week's recap is ready", sub };
    default:
      return { title: "Latest recap", sub };
  }
}

function squadLabel(name: string | null) {
  return name ?? "your squad";
}

const railLink =
  "inline-flex min-h-[44px] items-center text-sm font-semibold leading-5 text-pattern underline-offset-[3px] hover:underline";

/** The feed sheet's side page: the squad's week as a ruled table. Sits under the posts below lg. */
export function SquadWeekRail({
  squadId,
  pulse,
  stats,
}: {
  squadId: string | null;
  pulse: SquadPulse;
  stats: WeekStats;
}) {
  const recap = recapCopy(pulse.latestRecap);
  const rows: { label: string; value: string }[] = [
    { label: "Solves", value: String(stats.solves) },
    { label: "Challenges", value: `${stats.challengesSent} sent, ${stats.challengesDone} done` },
    { label: "Approaches", value: String(stats.approaches) },
    { label: "Asked for help", value: String(stats.stuck) },
  ];
  const consistency =
    pulse.week && pulse.week.length > 0
      ? Math.round((pulse.week.reduce((a, b) => a + b, 0) / pulse.week.length) * 100)
      : null;
  const members = pulse.memberCount ?? 0;

  return (
    <aside
      aria-label="Squad weekly summary"
      className="border-t border-hairline-strong bg-surface-raised px-4 py-6 max-lg:rounded-b-lg sm:px-8 lg:rounded-r-lg lg:border-l lg:border-t-0 lg:px-6 lg:py-8"
    >
      <h2 className="type-title text-text-primary [overflow-wrap:anywhere]">This week in {squadLabel(pulse.name)}</h2>
      <dl className={`mt-3 ${ruled}`}>
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-3 py-2.5">
            <dt className="text-sm text-text-secondary">{r.label}</dt>
            <dd className="text-[15px] font-semibold leading-6 text-text-primary tnum">{r.value}</dd>
          </div>
        ))}
      </dl>

      {pulse.week && consistency != null && (
        <div className="mt-4">
          <p className="flex items-baseline justify-between text-sm text-text-secondary">
            <span>Days solved, last 7</span>
            <span className="font-semibold text-text-primary tnum">{consistency}%</span>
          </p>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {pulse.week.map((share, i) => {
              const daysAgo = 6 - i;
              const solved = Math.round(share * members);
              return (
                <div
                  key={i}
                  title={`${daysAgo === 0 ? "Today" : daysAgo === 1 ? "Yesterday" : `${daysAgo} days ago`}: ${solved} of ${members} solved`}
                  className={share > 0 ? "h-3 rounded-[2px] bg-verified" : "h-3 rounded-[2px] bg-surface-overlay"}
                  style={share > 0 ? { opacity: 0.35 + 0.65 * share } : undefined}
                />
              );
            })}
          </div>
        </div>
      )}

      {squadId && members > 0 && pulse.solvedToday != null && (
        <div className="mt-6">
          <h3 className="text-[15px] font-semibold leading-6 text-text-primary">
            {pulse.streakDays != null && pulse.streakDays > 0 ? `${pulse.streakDays}-day squad streak` : "No streak yet"}
          </h3>
          <p className="mt-0.5 text-sm leading-5 text-text-secondary">
            Every member solves one question today to {pulse.streakDays ? "keep" : "start"} the squad streak.
            {pulse.goalPattern && (
              <>
                {" "}Squad goal: <span className="font-semibold text-text-primary">{pulse.goalPattern}</span>.
              </>
            )}
          </p>
          <Progress value={pulse.solvedToday} total={members} label="Members who solved today" className="mt-2" />
          <p className="mt-1 text-sm text-text-secondary tnum">
            {pulse.solvedToday} of {members} solved
          </p>
        </div>
      )}

      {squadId && (
        <div className="mt-4 border-t border-hairline pt-1">
          <Link href={`/squad/${squadId}/recaps`} className={railLink}>
            {recap.title}
          </Link>
          {recap.sub && <p className="text-[13px] leading-5 text-text-secondary">{recap.sub}</p>}
        </div>
      )}
    </aside>
  );
}
