"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Crumbs } from "@/components/learn/Crumbs";
import { ruled, sheetPad } from "@/components/ui/Paper";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { SquadWallSkeleton } from "@/components/skeletons/SquadWallSkeleton";
import { VerifiedBadge } from "@/components/ui/Badge";
import { ShareRow } from "@/components/ui/ShareRow";
import { getWall } from "@/lib/data/wall";
import { getRecaps } from "@/lib/data/recap";
import { getSeasons } from "@/lib/data/goals";
import { recapShareText } from "@/lib/recap";
import type { ShareArtifact } from "@/lib/share";
import { dataErrorMessage } from "@/lib/data/errors";
import { relativeDays } from "@/lib/format";
import { MONTHS } from "@/components/squad/dates";
import type { MilestoneKind, SquadMilestone, SquadRecap, SquadSeason } from "@/types/database";
import { useCachedQuery } from "@/lib/cache/query";

/** getWall's default cap, so the count can say "50+" honestly. */
const WALL_LIMIT = 50;

const NO_MILESTONES: SquadMilestone[] = [];
const NO_RECAPS: SquadRecap[] = [];
const NO_SEASONS: SquadSeason[] = [];

/**
 * Squad wall (Step 20, Bible §32).
 *
 * A ruled timeline of milestones, not a trophy case. Entries are written by
 * database triggers on the events that earn them, so the wall cannot be edited
 * into looking better than it was.
 */
export default function SquadWallPage() {
  const params = useParams<{ id: string }>();
  const squadId = params.id ?? "";

  const wallQuery = useCachedQuery(
    squadId ? ["wall", squadId, WALL_LIMIT] : null,
    () => getWall(squadId, WALL_LIMIT)
  );
  const recapsQuery = useCachedQuery(
    squadId ? ["recaps", squadId, 1] : null,
    () => getRecaps(squadId, 1)
  );
  const seasonsQuery = useCachedQuery(
    squadId ? ["seasons", squadId] : null,
    () => getSeasons(squadId)
  );

  const items = wallQuery.data?.milestones ?? NO_MILESTONES;
  const squadName = wallQuery.data?.name ?? "Squad";
  const recaps = recapsQuery.data ?? NO_RECAPS;
  const seasons = seasonsQuery.data ?? NO_SEASONS;

  // Wall-share fix (Wave D): /squad/[id]/wall sits behind auth, so sharing its
  // URL hands a logged-out visitor a login wall. The share targets the latest
  // PUBLIC artifact instead — newest recap first, then newest season — both of
  // which render for strangers. When neither exists yet, there is no ShareRow
  // at all rather than a link that dead-ends at auth.
  const shareTarget = useMemo<{
    path: string;
    artifact: ShareArtifact;
    text: string;
  } | null>(() => {
    const latestRecap = recaps[0] ?? null;
    const latestSeason = seasons[0] ?? null;
    if (latestRecap) {
      return {
        path: `/squad/${squadId}/recaps/${latestRecap.id}`,
        artifact: { kind: "recap", id: latestRecap.id, squadId },
        text: recapShareText({ squadName, body: latestRecap.body_json, url: "" }).trim(),
      };
    } else if (latestSeason) {
      return {
        path: `/squad/${squadId}/seasons/${latestSeason.id}`,
        artifact: { kind: "season", id: latestSeason.id, squadId },
        text: `${squadName}: ${latestSeason.name}${latestSeason.objective ? `: ${latestSeason.objective}` : ""}`,
      };
    }
    return null;
  }, [recaps, seasons, squadId, squadName]);

  const groups = useMemo(() => {
    const byMonth = new Map<string, SquadMilestone[]>();
    const thisYear = new Date().getFullYear();
    for (const m of items) {
      const d = new Date(m.occurred_at);
      // The year only shows when it isn't this one ("October", "October 2025").
      const key = Number.isNaN(d.getTime())
        ? "Undated"
        : d.toLocaleDateString("en-GB", {
            month: "long",
            ...(d.getFullYear() === thisYear ? {} : { year: "numeric" }),
          });
      const list = byMonth.get(key) ?? [];
      list.push(m);
      byMonth.set(key, list);
    }
    return [...byMonth.entries()];
  }, [items]);

  const latest = items[0];

  if (wallQuery.isLoading) return <SquadWallSkeleton />;

  const loadError =
    wallQuery.error && !wallQuery.data
      ? dataErrorMessage(wallQuery.error, "Couldn't load the wall. Retry.")
      : null;

  if (loadError) {
    return (
      <div className="mx-auto max-w-[760px]">
        <ErrorCard
          message={loadError}
          onRetry={() => {
            void wallQuery.refresh();
            void recapsQuery.refresh();
            void seasonsQuery.refresh();
          }}
        />
      </div>
    );
  }

  if (wallQuery.data?.hidden) {
    return (
      <div className="mx-auto w-full max-w-[760px]">
        <div className="rounded-lg border border-hairline-strong bg-surface px-4 shadow-lifted sm:px-8">
          <EmptyState
            heading="This squad is private"
            body="Only its members can see its wall. Its name and rank are on the squad leaderboard."
            action={
              <Link href="/leaderboard" className={linkCls}>
                Squad leaderboard
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  // getWall caps the query; at the cap there may be more than we can count.
  const countLabel = `${items.length}${items.length >= WALL_LIMIT ? "+" : ""} ${items.length === 1 ? "milestone" : "milestones"}`;

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
      <header>
        <Crumbs trail={[[squadName, "/squad"]]} />
        <h1 className="mt-1 font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary [overflow-wrap:anywhere] md:text-[34px] md:leading-[40px]">
          {squadName}&rsquo;s wall
        </h1>
      </header>

      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline-strong px-4 py-4 sm:px-8">
          <p className="text-[15px] leading-6 text-text-secondary tnum">
            {items.length > 0 ? `${countLabel}. Every one happened; verified ones are marked.` : "What your squad has reached."}
          </p>
          {latest && shareTarget && (
            <ShareRow
              compact
              path={shareTarget.path}
              artifact={shareTarget.artifact}
              text={`${squadName}: ${latest.title}`}
              label="Share"
            />
          )}
        </div>

        <div className={sheetPad}>
          {items.length === 0 ? (
            <EmptyState
              heading="Nothing on the wall yet"
              body="Milestones show up here as your squad hits them, like a first solve, a first challenge, 50 squad solves, or a finished goal."
              action={
                <Link href="/squad?tab=goal" className={linkCls}>
                  Set a squad goal
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col gap-8" aria-label="Milestones">
              {groups.map(([month, ms]) => (
                <section key={month}>
                  <h2 className="type-title mb-3 text-text-primary">{month}</h2>
                  <ol className={ruled}>
                    {ms.map((m) => (
                      <li key={m.id} className="flex items-baseline gap-4 py-3.5">
                        <time
                          dateTime={m.occurred_at}
                          title={relativeDays(daysBetweenFor(m.occurred_at))}
                          className="w-14 shrink-0 text-sm text-text-secondary tnum"
                        >
                          {formatShortDay(m.occurred_at)}
                        </time>
                        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                          <p className="text-[15px] font-semibold leading-6 text-text-primary">
                            <span className={m.id === latest.id ? "rounded-xs bg-primary-tint px-1" : undefined}>{m.title}</span>
                            {isVerified(m) && <VerifiedBadge className="ml-2 align-middle" />}
                          </p>
                          {m.detail && <p className="text-sm leading-5 text-text-secondary">{m.detail}</p>}
                          <p className="text-[13px] leading-[18px] text-text-secondary">
                            {KIND_LABEL[m.kind] ?? "Milestone"}, {relativeDays(daysBetweenFor(m.occurred_at))}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-hairline-strong px-4 py-3 sm:px-8">
            <Link href="/squad?tab=goal" className={linkCls}>
              Set a squad goal
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

const linkCls = "inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";

/** Wall chips per trigger kind; the kinds are written by the database. */
const KIND_LABEL: Partial<Record<MilestoneKind, string>> = {
  first_member: "New member",
  first_challenge: "Challenge",
  first_solve: "First solve",
  milestone_solves: "Solve milestone",
  milestone_solves_100: "Solve milestone",
  milestone_challenges: "Challenge milestone",
  season_complete: "Squad season",
  goal_complete: "Squad goal",
};

/** "11 Oct" */
function formatShortDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function isVerified(m: SquadMilestone): boolean {
  const hay = `${m.title} ${m.detail ?? ""}`.toLowerCase();
  return hay.includes("verified");
}

function daysBetweenFor(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86_400_000));
}
