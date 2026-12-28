"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { sheetPad } from "@/components/ui/Paper";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import { formatDayMonth } from "@/components/squad/dates";
import type { SquadStreak } from "@/lib/data/squadActivity";

export interface StreakPassMember {
  id: string;
  /** First word of the username: what the "to go" line shows. */
  name: string;
  full: string;
  mine: boolean;
}

/**
 * The Today tab: the squad streak, who still has to solve, and the last seven
 * squad-local days per member, with a side page. Everything is read from the
 * same week grid and streak walk the page already loads; nothing is filled in
 * when it is missing.
 */
export function SquadStreakPass({
  squadName,
  streakLabel,
  members,
  weekDays,
  weekGrid,
  streak,
  activityError,
  onSolve,
  side,
}: {
  squadName: string;
  /**
   * Words after the number. Comes from the page so the hub keeps the shared
   * streak and the members' LeetCode streaks labeled apart (product rule).
   */
  streakLabel: string;
  members: StreakPassMember[];
  /** Oldest -> newest; the last entry is today. */
  weekDays: { key: string; label: string }[];
  weekGrid: Record<string, boolean[]>;
  streak: SquadStreak | null;
  activityError: string | null;
  onSolve: () => void;
  side: React.ReactNode;
}) {
  const todayIdx = weekDays.length - 1;
  const solvedToday = (id: string) => weekGrid[id]?.[todayIdx] ?? false;
  const solvedCount = members.filter((m) => solvedToday(m.id)).length;
  const unsolved = members.filter((m) => !solvedToday(m.id)).map((m) => (m.mine ? "you" : m.name));
  const everyoneSolved = members.length > 0 && unsolved.length === 0;
  const running = (streak?.days ?? 0) > 0;
  const shown = unsolved.slice(0, 2);
  const more = unsolved.length - shown.length;

  const line = activityError
    ? "Couldn't load today's solves."
    : streak == null
      ? "Loading streak…"
      : members.length === 0
        ? "No members yet."
        : everyoneSolved
          ? `${solvedCount} of ${members.length} solved today. Everyone is done.`
          : `${solvedCount} of ${members.length} solved today. Still to go: ${shown.join(", ")}${more > 0 ? ` and ${more} more` : ""}.`;

  // What today's solve does to the run, from the same walk the number uses.
  const lockLine =
    streak && members.length > 0
      ? everyoneSolved
        ? `Day ${streak.days} is saved for ${squadName}.`
        : `Solving saves day ${streak.days + 1} for ${squadName}.`
      : null;

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className={cn(sheetPad, "min-w-0")}>
        <h2 className="type-title text-text-primary">
          <span className="tnum">{streak ? `${streak.days}-day` : activityError ? "No" : "…"}</span> {streakLabel}
        </h2>
        <p className="mt-1 break-words text-[15px] leading-6 text-text-secondary">
          {line}
          {running && streak ? ` Going since ${formatDayMonth(streak.since)}.` : ""}
        </p>

        {members.length > 0 && (
          <table className="mt-5 w-full table-fixed border-y border-hairline text-sm">
            <caption className="sr-only">Who solved on each of the last seven days</caption>
            <thead>
              <tr className="border-b border-hairline text-[13px] leading-[18px] text-text-secondary">
                <th scope="col" className="py-2 text-left font-semibold">
                  Member
                </th>
                {weekDays.map((d, i) => (
                  <th key={d.key} scope="col" className={cn("w-7 py-2 text-center font-normal sm:w-12", i === todayIdx && "font-semibold text-text-primary")}>
                    <span className="sm:hidden" aria-hidden>{d.label.charAt(0)}</span>
                    <span className="max-sm:sr-only">{i === todayIdx ? "Today" : d.label}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {members.map((m) => (
                <tr key={m.id}>
                  <th scope="row" className="py-3 pr-2 text-left text-[15px] font-semibold text-text-primary" title={m.full}>
                    <PersonLink username={m.mine ? null : m.full} className={cn(tallName, "flex w-fit max-w-full", m.mine && "rounded-xs bg-primary-tint px-1")}>
                      <span className="truncate">{m.mine ? "You" : m.full}</span>
                    </PersonLink>
                  </th>
                  {weekDays.map((d, di) => {
                    const filled = weekGrid[m.id]?.[di] ?? false;
                    const isToday = di === todayIdx;
                    const word = filled ? "solved" : isToday ? "not yet" : "no solve";
                    return (
                      <td key={d.key} className="py-3 text-center" title={`${m.full}, ${isToday ? "today" : d.label}: ${word}`}>
                        {filled ? (
                          <Check aria-hidden className="mx-auto h-4 w-4 text-verified" strokeWidth={2.5} />
                        ) : isToday ? (
                          <span aria-hidden className="mx-auto block h-3 w-3 rounded-full border-2 border-text-tertiary" />
                        ) : (
                          <span aria-hidden className="text-text-tertiary">–</span>
                        )}
                        <span className="sr-only">{word}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="mt-6 flex flex-col gap-x-5 gap-y-2 sm:flex-row sm:items-center">
          {/* Alone in the squad, the page's gold button is the invite above. */}
          <Button size="lg" variant={members.length === 1 ? "secondary" : "primary"} className="shrink-0" onClick={onSolve}>
            Solve today&apos;s question
          </Button>
          {lockLine && <p className="min-w-0 break-words text-sm leading-5 text-text-secondary">{lockLine}</p>}
        </div>
      </div>
      <div className="min-w-0 border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 md:py-8 lg:border-l lg:border-t-0 lg:px-6">
        {side}
      </div>
    </div>
  );
}
