"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PatternChip } from "@/components/ui/Badge";
import { Progress, SheetHeading, sheetPad } from "@/components/ui/Paper";
import { Skeleton } from "@/components/ui/States";
import { formatDayMonth } from "@/components/squad/dates";
import type { GoalProgress, SeasonMetrics } from "@/lib/data/goals";
import type { SquadGoal, SquadSeason } from "@/types/database";

/** The Goal tab: the running goals on the page, the season on the side page when there is one. */
export function SquadGoalPanel({
  goals,
  loading,
  squadId,
  season,
  seasonMetrics,
  onSetGoal,
  onComplete,
}: {
  goals: GoalProgress[];
  loading: boolean;
  squadId: string;
  season: SquadSeason | null;
  seasonMetrics: SeasonMetrics | null;
  onSetGoal: () => void;
  onComplete: (goal: SquadGoal) => void;
}) {
  const seasonMet =
    season?.objective_target != null && seasonMetrics != null && seasonMetrics.solves >= season.objective_target;

  return (
    <div className={season ? "lg:grid lg:grid-cols-[minmax(0,1fr)_320px]" : undefined}>
      <section aria-label="Squad goal" className={sheetPad}>
        {loading ? (
          <div role="status" aria-label="Loading goal" className="space-y-3">
            <Skeleton className="h-7 w-2/3 rounded-xs" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <Skeleton className="h-5 w-40 rounded-xs" />
          </div>
        ) : goals.length > 0 ? (
          <>
            <ul className="divide-y divide-hairline-strong">
              {goals.map((g) => (
                <li key={g.goal.id} className="py-6 first:pt-0">
                  <h2 className="type-title break-words text-text-primary">{g.goal.title}</h2>
                  {g.goal.pattern && (
                    <div className="mt-1.5">
                      <PatternChip label={g.goal.pattern} />
                    </div>
                  )}
                  <Progress value={Math.min(g.done, g.target)} total={g.target} label={`${g.goal.title} progress`} className="mt-5" />
                  <p className="mt-2 flex flex-wrap justify-between gap-x-4 text-[15px] leading-6 tnum">
                    <span className="font-semibold text-text-primary">
                      {g.done} of {g.target} solves ({g.pct}%)
                    </span>
                    <span className="text-text-secondary">
                      {g.daysRemaining != null
                        ? `${g.daysRemaining} ${g.daysRemaining === 1 ? "day" : "days"} left`
                        : "No deadline"}
                    </span>
                  </p>
                  <p className="mt-4 border-t border-hairline pt-3 text-sm leading-5 text-text-secondary">
                    {g.participants} of {g.memberCount} members have added to it.
                    {g.nudge && <span className="mt-1 block">{g.nudge}</span>}
                  </p>
                  <Button variant="secondary" className="mt-5 min-h-[44px]" onClick={() => onComplete(g.goal)}>
                    Mark complete
                  </Button>
                </li>
              ))}
            </ul>
            <Button variant="ghost" className="min-h-[44px]" onClick={onSetGoal}>
              Set another goal
            </Button>
          </>
        ) : (
          <>
            <SheetHeading title="No goal yet" note="Set one to give the squad a shared target. Progress shows up here as members solve." />
            <Button className="mt-5 min-h-[44px]" onClick={onSetGoal}>
              Set a goal
            </Button>
          </>
        )}
      </section>

      {season && (
        <section aria-label="Season" className="border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 md:py-8 lg:border-l lg:border-t-0">
          <h2 className="type-title break-words text-text-primary">{season.name}</h2>
          <p className="mt-1 text-sm leading-5 text-text-secondary tnum">
            Started {formatDayMonth(season.starts_at)}
            {season.ends_at ? `, ends ${formatDayMonth(season.ends_at)}` : ""}
            {seasonMet && <span className="font-semibold text-verified">. Objective met</span>}
          </p>
          {season.objective_target != null && (
            <p className="mt-4 flex items-baseline justify-between gap-3 text-[15px] leading-6">
              <span className="min-w-0 text-text-secondary">
                Objective{season.objective_pattern ? `: ${season.objective_pattern}` : ""}
              </span>
              <span className="shrink-0 font-semibold text-text-primary tnum">
                {seasonMetrics?.solves ?? 0} of {season.objective_target}
              </span>
            </p>
          )}
          {season.objective ? (
            <p className="mt-2 break-words text-sm leading-5 text-text-secondary">{season.objective}</p>
          ) : season.objective_target == null ? (
            <p className="mt-2 text-sm leading-5 text-text-secondary">
              {seasonMetrics ? `${seasonMetrics.solves} solves this season` : "Season progress loads with your solves."}
            </p>
          ) : null}
          {seasonMetrics && (
            <p className="mt-3 border-t border-hairline pt-3 text-sm leading-5 text-text-secondary tnum">
              {seasonMetrics.solves} solves, {seasonMetrics.challengesSent} challenges sent,{" "}
              {seasonMetrics.challengesCompleted} completed, {seasonMetrics.approachesWritten} approaches,{" "}
              {seasonMetrics.activeMembers} active
            </p>
          )}
          {/* The summary is per season; there is no season index. */}
          <Link
            href={`/squad/${squadId}/seasons/${season.id}`}
            className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
          >
            See season summary
          </Link>
        </section>
      )}
    </div>
  );
}
