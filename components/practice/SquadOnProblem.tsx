"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SheetHeading } from "@/components/ui/Paper";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import { Skeleton } from "@/components/ui/States";
import { getActiveSquadMembers } from "@/lib/data/squads";
import { getSquadProblemStatuses } from "@/lib/data/sheets";
import { useCachedQuery } from "@/lib/cache/query";
import { daysBetween, formatDuration, relativeDays } from "@/lib/format";
import type { ProblemEvent, TriState } from "@/types/database";

const SOLVE_KINDS = new Set(["solved", "revisited", "challenge_completed"]);

// Stable empty values: a fresh Map per render would re-run every memo.
const NO_STATUSES = new Map<string, { status: TriState; at: string }>();

interface MemberRow {
  id: string;
  name: string;
  self: boolean;
  status: TriState;
  bestSec: number | null;
  verified: boolean;
  caption: string | null;
}

/**
 * "Your squad on this question". Real rows only: the active
 * squad's members, their status on this slug, and their best measured time
 * from the public event log. No squad → an honest prompt, never sample people.
 */
export function SquadOnProblem({
  slug,
  userId,
  username,
  selfStatus,
  selfBestSec,
  selfVerified,
  events,
}: {
  slug: string;
  userId: string | null;
  username: string | null;
  selfStatus: TriState;
  selfBestSec: number | null;
  selfVerified: boolean;
  /** Every visible event on this slug (any user); filtered to members here. */
  events: ProblemEvent[];
}) {
  // Squad rows load through the cache (lib/cache/query.tsx): the active
  // squad's members and their statuses on this slug load together and are
  // shown together, so one query returns both. Members stay null until the
  // first load lands — exactly the old `members === null` skeleton state.
  const squadQ = useCachedQuery(
    userId ? ["active-squad-on-problem", slug] : null,
    async () => {
      const others = await getActiveSquadMembers();
      const rows = others.length ? await getSquadProblemStatuses([slug], others.map((m) => m.id)).catch(() => []) : [];
      return {
        members: others,
        statuses: new Map(
          rows.map((r) => [r.user_id, { status: r.status as TriState, at: r.solved_at }])
        ),
      };
    },
    { freshForMs: 10_000 }
  );
  const members = squadQ.data?.members ?? null;
  const statuses = squadQ.data?.statuses ?? NO_STATUSES;

  const rows = useMemo<MemberRow[]>(() => {
    if (!members) return [];
    const others: MemberRow[] = members.map((m) => {
      const mine = events.filter((e) => e.user_id === m.id);
      const solves = mine.filter((e) => SOLVE_KINDS.has(e.kind));
      const timed = solves
        .map((e) => e.duration_sec)
        .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
      const st = statuses.get(m.id);
      const status: TriState =
        st?.status === "solved" || solves.length > 0
          ? "solved"
          : st?.status === "attempted" || mine.length > 0
            ? "attempted"
            : "unsolved";
      const lastAt = mine.length ? mine[mine.length - 1].created_at : st?.at ?? null;
      const solvedAt =
        st?.status === "solved" ? st.at : solves.length ? solves[solves.length - 1].created_at : null;
      return {
        id: m.id,
        name: m.username,
        self: false,
        status,
        bestSec: timed.length ? Math.min(...timed) : null,
        verified: solves.some((e) => (e.metadata as { source?: string })?.source === "leetcode"),
        caption:
          status === "solved" && solvedAt
            ? `Solved ${relativeDays(daysBetween(solvedAt))}`
            : status === "attempted" && lastAt
              ? `Last tried ${relativeDays(daysBetween(lastAt))}`
              : null,
      };
    });
    // Your own row reads the same sources as everyone else's (status row and
    // event log), topped up with your battles, so it never disagrees with the
    // timeline on the same page.
    const ownEvents = userId ? events.filter((e) => e.user_id === userId) : [];
    const ownSolves = ownEvents.filter((e) => SOLVE_KINDS.has(e.kind));
    const ownTimed = ownSolves
      .map((e) => e.duration_sec)
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    const selfSolved = selfStatus === "solved" || ownSolves.length > 0;
    const selfBest =
      selfBestSec ?? (ownTimed.length ? Math.min(...ownTimed) : null);
    const self: MemberRow = {
      id: userId ?? "self",
      name: username ?? "You",
      self: true,
      status: selfSolved
        ? "solved"
        : selfStatus === "attempted" || ownEvents.length > 0
          ? "attempted"
          : "unsolved",
      bestSec: selfSolved ? selfBest : null,
      verified:
        selfVerified ||
        ownSolves.some((e) => (e.metadata as { source?: string })?.source === "leetcode"),
      caption: selfSolved ? (selfBest != null ? "Your best" : "Solved") : null,
    };
    const rank = (r: MemberRow) =>
      r.status === "solved" ? (r.bestSec != null ? 0 : 1) : r.status === "attempted" ? 2 : 3;
    const all = [self, ...others].sort(
      (a, b) => rank(a) - rank(b) || (a.bestSec ?? 0) - (b.bestSec ?? 0)
    );
    // "Fastest" only means something when there are two times to compare.
    const timedCount = all.filter((r) => r.bestSec != null).length;
    if (timedCount >= 2 && all[0].bestSec != null && !all[0].self) {
      all[0] = { ...all[0], caption: "Fastest in your squad" };
    }
    return all;
  }, [members, statuses, events, userId, username, selfStatus, selfBestSec, selfVerified]);

  const solved = rows.filter((r) => r.status === "solved").length;
  const solo = members != null && members.length === 0;

  return (
    <section aria-labelledby="squad-problem-heading" className="flex flex-col gap-3">
      <SheetHeading
        id="squad-problem-heading"
        title="Your squad on this question"
        note={members && !solo ? `${solved} of ${rows.length} solved it.` : undefined}
      />
      {!userId ? (
        <p className="text-[15px] leading-6 text-text-secondary">Log in to see how your squad did.</p>
      ) : squadQ.error && squadQ.data === undefined ? (
        <p role="alert" className="text-[15px] leading-6 text-text-secondary">
          Couldn&apos;t load your squad. Reload to try again.
        </p>
      ) : !members ? (
        <div className="space-y-2" aria-hidden>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : solo ? (
        <p className="text-[15px] leading-6 text-text-secondary">
          Join a squad to see who else has solved this, and how fast.{" "}
          <Link
            href="/squad"
            className="inline-flex min-h-[44px] items-center font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0"
          >
            Find a squad
          </Link>
        </p>
      ) : (
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-hairline text-sm text-text-secondary">
              <th scope="col" className="py-2 font-medium">Person</th>
              <th scope="col" className="w-[36%] py-2 font-medium">Status</th>
              <th scope="col" className="w-20 py-2 text-right font-medium">Best</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline border-b border-hairline">
            {rows.map((r) => (
              <tr key={r.id} className={cn(r.self && "bg-primary-tint")}>
                <th scope="row" className="py-3 pl-2 pr-2 font-normal">
                  <PersonLink username={r.self ? null : r.name} className={cn(tallName, "flex w-fit max-w-full text-[15px] font-semibold leading-6 text-text-primary")}>
                    <span className="truncate">{r.self ? "You" : r.name}</span>
                  </PersonLink>
                  {r.caption && <span className="block text-sm text-text-secondary">{r.caption}</span>}
                </th>
                <td className="py-3 text-sm">
                  {r.status === "solved" ? (
                    <>
                      <span className="text-verified">Solved</span>
                      {!r.verified && <span className="block text-text-secondary">Self-reported</span>}
                    </>
                  ) : (
                    <span className="text-text-secondary">{r.status === "attempted" ? "Tried" : "Not yet"}</span>
                  )}
                </td>
                <td className="py-3 pr-2 text-right text-[15px] text-text-primary tnum">
                  {formatDuration(r.bestSec) ?? <span className="text-text-tertiary">-</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
