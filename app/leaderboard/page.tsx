"use client";

import Link from "next/link";
import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { College, Ratings, SquadsAgainst } from "@/components/leaderboard/Lists";
import { CheckSolves, linkCls, PointsTable } from "@/components/leaderboard/PointsTable";
import { useAuth } from "@/components/providers/AuthProvider";
import { AboutYouSkeleton, BoardRowsSkeleton, LeaderboardSkeleton } from "@/components/skeletons/LeaderboardSkeleton";
import { Fold } from "@/components/ui/Fold";
import { SwitchTabs, sheetCls, sheetPad } from "@/components/ui/Paper";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { EmptyState, ErrorCard, Handoff } from "@/components/ui/States";
import { oneOf, useStoredState } from "@/hooks/useStoredState";
import { useCachedQuery } from "@/lib/cache/query";
import { getMyCollege, getPointsBoard, type BoardScope, type BoardWindow } from "@/lib/data/leaderboard";
import { getMySites } from "@/lib/data/siteAccounts";
import { siteInfo } from "@/lib/siteAccounts";
import { getSquadName } from "@/lib/data/squadActivity";
import { aboutYou } from "@/lib/pointsWords";
import { weekLabel } from "@/lib/recap";
import { cn } from "@/lib/utils";

const parseTab = oneOf<BoardScope>(["squad", "global", "college"]);

export default function LeaderboardPage() {
  // useSearchParams (the chosen tab) needs a Suspense boundary.
  return (
    <Suspense fallback={<LeaderboardSkeleton />}>
      <Leaderboard />
    </Suspense>
  );
}

function useBoard(scope: BoardScope, squadId: string | null, window: BoardWindow, ready: boolean) {
  return useCachedQuery(ready ? ["points-board", scope, squadId, window] : null, async () => ({
    dates: weekLabel(new Date(), window),
    rows: await getPointsBoard(scope, window, squadId),
  }));
}

function Leaderboard() {
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const { user, profile, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;
  const activeSquadId = profile?.active_squad_id ?? null;

  const [chosenTab, storeTab] = useStoredState<BoardScope>("mahayuddh_lb_tab", "squad", parseTab);
  const [week, setWeek] = useState<BoardWindow>("week");
  const college = useCachedQuery(["my-college"], getMyCollege);
  const hasCollege = (college.data?.people ?? 0) >= 5;

  // A tab in the address wins. Without a squad the page opens on Everyone, unless the address asks for the squad.
  let tab = parseTab(tabParam) ?? chosenTab;
  if (tab === "college" && !hasCollege && !college.isLoading) tab = "squad";
  if (tab === "squad" && !authLoading && !activeSquadId && tabParam !== "squad") tab = "global";
  const setTab = (next: BoardScope) => {
    storeTab(next);
    router.replace(`/leaderboard?tab=${next}`, { scroll: false });
  };

  const squadId = tab === "squad" ? activeSquadId : null;
  const noSquad = tab === "squad" && !activeSquadId && !authLoading;
  const ready = tab === "squad" ? !!activeSquadId : tab === "college" ? hasCollege : true;
  const thisWeek = useBoard(tab, squadId, "week", ready);
  const lastWeek = useBoard(tab, squadId, "last_week", ready);
  const shown = week === "week" ? thisWeek : lastWeek;
  const other = week === "week" ? lastWeek : thisWeek;

  const squadName = useCachedQuery(activeSquadId ? ["squad-name", activeSquadId] : null, () => getSquadName(activeSquadId as string)).data;
  const sites = useCachedQuery(["my-sites"], getMySites);
  const checkedLeetCode = profile?.leetcode_verified_at ? profile.leetcode_username : null;
  const unchecked = !!profile?.leetcode_username && !profile.leetcode_verified_at;
  // The others say how many questions were solved but not which, so they can't give points.
  const pointed = sites.data?.filter((s) => !siteInfo(s.site).counted);
  const connected = !!checkedLeetCode || !!pointed?.length;

  const mine = (rows: { user_id: string; points: number }[]) => rows.find((r) => r.user_id === userId)?.points ?? 0;
  const about =
    profile && (profile.leetcode_username || sites.data) && thisWeek.data && lastWeek.data
      ? aboutYou({
          window: week,
          thisWeek: mine(thisWeek.data.rows),
          lastWeek: mine(lastWeek.data.rows),
          unchecked,
          connected,
        })
      : null;

  return (
    <div className="mx-auto max-w-[1040px]">
      {/* The top bar already says Leaderboard. */}
      <h1 className="sr-only">Leaderboard</h1>
      <SwitchTabs
        label="Whose ranking"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "squad", label: "Your squad", hint: squadName ?? "People you practise with" },
          { value: "global", label: "Everyone", hint: "All of Mahayuddh" },
          ...(hasCollege ? [{ value: "college" as const, label: "Your college", hint: college.data?.college ?? undefined }] : []),
        ]}
      />
      <div className={cn(sheetCls, "overflow-hidden")}>
        <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={cn(sheetPad, "min-w-0")}>
            {noSquad ? (
              <EmptyState
                heading="You're not in a squad yet"
                body="Join or create a squad and this page ranks the people you practise with."
                action={
                  <Link href="/squad" className={linkCls}>
                    Go to Squad
                  </Link>
                }
              />
            ) : (
              <>
                {about ? (
                  <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
                    <div className="min-w-0">
                      <p className="type-display-md text-text-primary tnum">{about.line}</p>
                      <p className="mt-1 text-[15px] leading-6 text-text-secondary tnum">{about.note}</p>
                    </div>
                    <Link
                      href={about.action.href}
                      className="inline-flex min-h-[44px] shrink-0 items-center rounded-md bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover active:bg-primary-pressed"
                    >
                      {about.action.label}
                    </Link>
                  </div>
                ) : shown.error && !shown.data ? null : other.error && !other.data ? (
                  <ErrorCard message="Couldn't load your points." onRetry={() => void other.refresh()} />
                ) : sites.error && !sites.data ? (
                  <ErrorCard message="Couldn't load your connected sites." onRetry={() => void sites.refresh()} />
                ) : (
                  <AboutYouSkeleton />
                )}

                <div className="mb-3 mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <SegmentedControl
                    label="Which week"
                    value={week}
                    onChange={setWeek}
                    className="max-md:h-auto [&>button]:whitespace-nowrap"
                    options={[
                      { value: "week", label: "This week" },
                      { value: "last_week", label: "Last week" },
                    ]}
                  />
                  {shown.data && (
                    <p className="text-sm leading-5 text-text-secondary tnum">
                      {shown.data.dates}
                      {week === "week" && ". A new week starts on Monday."}
                    </p>
                  )}
                </div>

                <Handoff loading={!shown.data && !shown.error} skeleton={<BoardRowsSkeleton />}>
                  {shown.data ? (
                    <>
                      {tab === "squad" && shown.data.rows.every((r) => r.points === 0) && (
                        <p className="mb-2 text-[15px] leading-6 text-text-secondary">
                          {week === "last_week"
                            ? "Nobody had points last week."
                            : `Nobody has points yet this week.${connected && !unchecked ? " One easy question puts you first." : ""}`}
                        </p>
                      )}
                      <PointsTable rows={shown.data.rows} userId={userId} />
                    </>
                  ) : (
                    <ErrorCard message="Couldn't load the leaderboard. Try again." onRetry={() => void shown.refresh()} />
                  )}
                </Handoff>

                {connected && <CheckSolves leetcode={checkedLeetCode} sites={pointed} />}
                {squadId && <SquadsAgainst window={week} />}
              </>
            )}

            <div className="mt-8">
              <Fold label="How points work">
                <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-text-secondary">
                  <li>Easy is 1 point, medium 3, hard 5, on LeetCode, Codeforces and AtCoder.</li>
                  <li>A question counts once, in the week you first solved it.</li>
                  <li>We count only what we can see on your account. What you tick by hand gives no points.</li>
                  <li>
                    Codeforces and AtCoder don&apos;t say easy, medium or hard, so we go by each question&apos;s rating. One without a rating
                    gives 1 point.
                  </li>
                  <li>Your full LeetCode history has no dates, so those solves give no points.</li>
                </ul>
              </Fold>
            </div>
          </div>

          <div className="border-t border-hairline-strong bg-surface-raised xl:border-l xl:border-t-0">
            {!noSquad && <Ratings scope={tab} squadId={squadId} userId={userId} ready={ready} />}
            <College query={college} onFewer={() => tab === "college" && setTab(activeSquadId ? "squad" : "global")} />
          </div>
        </div>
      </div>
    </div>
  );
}
