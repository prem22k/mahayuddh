"use client";

import React, { Suspense, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { InviteLink } from "@/components/squad/InviteLink";
import { copyText } from "@/lib/clipboard";
import { useRewindYear } from "@/hooks/useRewindYear";
import { useAuth } from "@/components/providers/AuthProvider";
import { SquadSkeleton } from "@/components/skeletons/SquadSkeleton";
import { ModalShell } from "@/components/ui/ModalShell";
import { SquadStreakPass, type StreakPassMember } from "@/components/squad/SquadStreakPass";
import { SquadGoalPanel } from "@/components/squad/SquadGoal";
import { CreateSquadForm, JoinSquadForm, GoalForm } from "@/components/squad/SquadForms";
import { formatDayMonthYear, formatWeekRange } from "@/components/squad/dates";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { CopyFailed } from "@/components/ui/CopyFailed";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import { ErrorCard } from "@/components/ui/States";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SheetHeading, SwitchTabs, ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import {
  getMySquads,
  getSquadDetail,
  switchActiveSquad,
  leaveSquad,
  completeSquadGoal,
  setSquadVisibility,
} from "@/lib/data/squads";
import { getSquadChallengeRows } from "@/lib/data/challenges";
import { getPointsBoard } from "@/lib/data/leaderboard";
import { getSquadLists } from "@/lib/data/sheets";
import { pointsWord } from "@/lib/pointsWords";
import {
  getSquadStreak,
  getMemberWeekGrid,
} from "@/lib/data/squadActivity";
import { longestActiveChain } from "@/lib/chains";
import {
  squadWeekDayNums,
  squadDayKeyFromDayNum,
  squadDayLabel,
} from "@/lib/squadDays";
import { dataErrorMessage } from "@/lib/data/errors";
import {
  computeGoalProgress,
  getActiveGoals,
  getSeasons,
  computeSeasonMetrics,
  GoalProgress,
} from "@/lib/data/goals";
import { getRecaps } from "@/lib/data/recap";
import { RITUALS } from "@/lib/rituals";
import { Squad, SquadGoal, SquadMember, SquadSeason, SquadVisibility } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const NO_SQUADS: Squad[] = [];
const NO_MEMBERS: SquadMember[] = [];
const NO_GOALS: GoalProgress[] = [];
const NO_GRID: Record<string, boolean[]> = {};
const NO_SEASONS: SquadSeason[] = [];

type Tab = "today" | "goal" | "members";

// useSearchParams (the tab) needs a Suspense boundary to prerender.
export default function SquadPage() {
  return (
    <Suspense fallback={<SquadSkeleton />}>
      <SquadHub />
    </Suspense>
  );
}

function SquadHub() {
  const router = useRouter();
  const rewindYear = useRewindYear();
  const { user, profile, refreshProfile } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const [selectedSquadId, setSelectedSquadId] = useState<string | null>(null);

  const mySquadsQuery = useCachedQuery(
    userId ? ["my-squads"] : null,
    () => getMySquads(userId as string, profile?.active_squad_id ?? null)
  );
  const squads = mySquadsQuery.data?.squads ?? NO_SQUADS;

  const activeId =
    selectedSquadId && squads.some((s) => s.id === selectedSquadId)
      ? selectedSquadId
      : profile?.active_squad_id && squads.some((s) => s.id === profile.active_squad_id)
        ? profile.active_squad_id
        : (squads[0]?.id ?? null);

  const squadDetail = useCachedQuery(
    activeId ? ["squad-detail", activeId] : null,
    () => getSquadDetail(activeId as string)
  );
  const activeSquad = squadDetail.data?.squad ?? null;
  const members = squadDetail.data?.members ?? NO_MEMBERS;
  // Admins decide who outside the squad can see it (set_squad_visibility
  // checks the same thing server-side).
  const isSquadAdmin =
    members.some((m) => m.user_id === user?.id && m.role === "admin") ||
    (!!user && activeSquad?.created_by === user.id);
  const memberIds = useMemo(() => members.map((m) => m.user_id), [members]);
  const memberKey = memberIds.join(",");

  const squadActivityQuery = useCachedQuery(
    activeId && memberIds.length > 0 ? ["squad-activity", activeId, memberKey] : null,
    async () => {
      const [streak, weekGrid] = await Promise.all([
        getSquadStreak(memberIds),
        getMemberWeekGrid(memberIds, 7),
      ]);
      return { streak, weekGrid };
    },
    { freshForMs: 10_000 }
  );
  const streak = squadActivityQuery.data?.streak ?? null;
  const weekGrid = squadActivityQuery.data?.weekGrid ?? NO_GRID;
  const activityError =
    squadActivityQuery.error && !squadActivityQuery.data
      ? "Couldn't load squad activity. Try again."
      : null;

  const seasonsQuery = useCachedQuery(
    activeId ? ["seasons", activeId] : null,
    () => getSeasons(activeId as string)
  );
  const seasons = seasonsQuery.data ?? NO_SEASONS;
  const season = useMemo(() => seasons.find((x) => x.status === "active") ?? null, [seasons]);

  const recapsQuery = useCachedQuery(
    activeId ? ["recaps", activeId, 1] : null,
    () => getRecaps(activeId as string, 1)
  );
  const latestRecap = recapsQuery.data?.[0] ?? null;

  const lists = useCachedQuery(userId ? ["squad-lists"] : null, getSquadLists).data?.filter((l) => l.squads.some((s) => s.id === activeId));

  const squadStatsQuery = useCachedQuery(
    activeId && memberIds.length > 0
      ? ["squad-stats", activeId, memberKey, season?.id ?? "none"]
      : null,
    async () => {
      const [points, activeGoals, seasonMetrics, chainRows] = await Promise.all([
        // Member rows show proven points only; a tick by hand gives none.
        getPointsBoard("squad", "week", activeId as string).catch(() => null),
        getActiveGoals(activeId as string).catch(() => []),
        season ? computeSeasonMetrics(season, memberIds).catch(() => null) : Promise.resolve(null),
        getSquadChallengeRows(activeId as string).catch(() => []),
      ]);
      const progress = await Promise.all(
        activeGoals.map((g) => computeGoalProgress(g, members).catch(() => null))
      );
      const goalProgress = progress.filter((p): p is GoalProgress => p !== null);
      const hotChain = longestActiveChain(chainRows);
      return { points, goalProgress, seasonMetrics, hotChain };
    }
  );
  const points = squadStatsQuery.data?.points;
  const goalProgress = squadStatsQuery.data?.goalProgress ?? NO_GOALS;
  const seasonMetrics = squadStatsQuery.data?.seasonMetrics ?? null;
  const hotChain = squadStatsQuery.data?.hotChain ?? null;

  const search = useSearchParams();
  const rawTab = search.get("tab");
  const tab: Tab = rawTab === "goal" || rawTab === "members" ? rawTab : "today";
  const setTab = (next: Tab) => router.replace(next === "today" ? "/squad" : `/squad?tab=${next}`, { scroll: false });

  const [modal, setModal] = useState<"create" | "join" | "goal" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  // Inline, not actionError: a failed toggle should not replace the page.
  const [visibilityBusy, setVisibilityBusy] = useState(false);
  const [visibilityError, setVisibilityError] = useState<string | null>(null);
  /** False after a copy the browser refused. */
  const [copied, setCopied] = useState<boolean | null>(null);

  const inviteLink = (s: Squad | null) =>
    s?.invite_code && typeof window !== "undefined" ? `${window.location.origin}/squad/join/${s.invite_code}` : "";

  const handleCopyInvite = async () => {
    if (!activeSquad) return;
    const ok = await copyText(inviteLink(activeSquad));
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(null), 2000);
  };

  /** A squad was just created or joined: show it. */
  const adoptSquad = async (id: string) => {
    setModal(null);
    setSelectedSquadId(id);
    await refreshProfile();
    await invalidate("my-squads", "squad-detail", "home-squad", "active-squad-members", "squad-lists");
  };

  const handleSwitch = async (id: string) => {
    try {
      await switchActiveSquad(id);
      setSelectedSquadId(id);
      await refreshProfile();
      await invalidate("my-squads", "squad-detail", "home-squad", "active-squad-members");
    } catch (err) {
      setActionError(dataErrorMessage(err, "Couldn't switch squad. Try again."));
    }
  };

  const handleLeave = async () => {
    if (!activeId || !user) return;
    if (!window.confirm("Leave this squad? Your solves, notes and lists stay yours, and it stops seeing the lists you shared.")) return;
    try {
      await leaveSquad(activeId, user.id);
      setSelectedSquadId(null);
      // The database moves active_squad_id off the squad you left (another one
      // you're in, or none); the profile has to be re-read to see it.
      await refreshProfile();
      await invalidate("my-squads", "squad-detail", "home-squad", "active-squad-members", "squad-lists", "sheet-with-catalog");
    } catch (err) {
      setActionError(dataErrorMessage(err, "Couldn't leave squad. Try again."));
    }
  };

  const handleGoalSaved = async () => {
    setModal(null);
    await squadDetail.refresh();
    await squadStatsQuery.refresh();
    await invalidate("squad-stats", "squad-detail", "home-squad", "wall");
  };

  // Real last-7-day labels, oldest -> newest, aligned with the week grid.
  // Squad-local (IST) buckets — same day definition as getMemberWeekGrid.
  // useMemo stays above every early return (rules of hooks).
  const weekDays = useMemo(() => {
    return squadWeekDayNums(7).map((dayNum) => ({
      key: squadDayKeyFromDayNum(dayNum),
      label: squadDayLabel(dayNum),
    }));
  }, []);

  const handleVisibility = async (next: SquadVisibility) => {
    if (!activeSquad || next === activeSquad.visibility) return;
    setVisibilityBusy(true);
    setVisibilityError(null);
    try {
      await setSquadVisibility(activeSquad.id, next);
      await invalidate("my-squads", "squad-detail", "squad-points");
    } catch (err) {
      setVisibilityError(dataErrorMessage(err, "Couldn't change who sees the squad. Try again."));
    } finally {
      setVisibilityBusy(false);
    }
  };

  const loading = mySquadsQuery.isLoading || (Boolean(activeId) && squadDetail.isLoading);
  // Without the user the squad query has not started, so it is not "no squad" yet.
  if (!userId || loading) return <SquadSkeleton />;

  const loadError =
    actionError ||
    ((mySquadsQuery.error && !mySquadsQuery.data) || (squadDetail.error && !squadDetail.data)
      ? dataErrorMessage(mySquadsQuery.error || squadDetail.error, "Couldn't load your squad. Check your connection and retry.")
      : null);

  const handleRetryLoad = () => {
    setActionError(null);
    void mySquadsQuery.refresh();
    void squadDetail.refresh();
    void squadActivityQuery.refresh();
    void seasonsQuery.refresh();
    void recapsQuery.refresh();
    void squadStatsQuery.refresh();
  };

  const [firstGoal, ...moreGoals] = goalProgress;
  const goalHint = moreGoals.length
    ? `${goalProgress.length} running`
    : firstGoal
      ? `${firstGoal.done} of ${firstGoal.target}`
      : season
        ? "Season running"
        : "None yet";
  const todayLabel = weekDays[weekDays.length - 1]?.label ?? "";
  const passMembers: StreakPassMember[] = members.map((m) => ({
    id: m.user_id,
    name: (m.profile?.username || "Member").split(" ")[0],
    full: m.profile?.username || "Member",
    mine: m.user_id === user?.id,
  }));
  const solvedToday = members.filter((m) => weekGrid[m.user_id]?.[weekDays.length - 1]).length;
  const memberWord = members.length === 1 ? "member" : "members";

  const completeGoal = async (goal: SquadGoal) => {
    if (!window.confirm(`Mark "${goal.title}" complete for the whole squad?`)) return;
    try {
      await completeSquadGoal(goal.id, goal.squad_id);
      await squadDetail.refresh();
      await squadStatsQuery.refresh();
      await invalidate("squad-stats", "squad-detail", "home-squad", "wall");
    } catch {
      setActionError("Couldn't mark the goal complete. Try again.");
    }
  };

  const modals = (
    <>
      {modal === "create" && (
        <ModalShell label="Create squad" onClose={() => setModal(null)} closeButton>
          <h2 className="type-title mb-1 text-text-primary">Create a squad</h2>
          <p className="mb-4 text-[15px] leading-6 text-text-secondary">2–7 friends works best. You&apos;ll get an invite code to share.</p>
          <CreateSquadForm onDone={adoptSquad} />
        </ModalShell>
      )}
      {modal === "join" && (
        <ModalShell label="Join squad" onClose={() => setModal(null)} closeButton>
          <h2 className="type-title mb-4 text-text-primary">Join with an invite code</h2>
          <JoinSquadForm onDone={adoptSquad} />
        </ModalShell>
      )}
      {modal === "goal" && activeId && (
        <ModalShell label="Set squad goal" onClose={() => setModal(null)} closeButton>
          <h2 className="type-title mb-1 text-text-primary">Set a squad goal</h2>
          <p className="mb-4 text-[15px] leading-6 text-text-secondary">
            Several goals can run at once. Each one counts solves inside its own window, from its start date.
          </p>
          <GoalForm squadId={activeId} onSaved={handleGoalSaved} />
        </ModalShell>
      )}
    </>
  );

  const errors = (
    <>
      {loadError && <ErrorCard message={loadError} onRetry={handleRetryLoad} />}
      {activityError && <ErrorCard message={activityError} onRetry={() => void squadActivityQuery.refresh()} />}
    </>
  );

  // A failed load is not the same as having no squad.
  if (!activeSquad && loadError) {
    return <div className="mx-auto max-w-[1040px]">{errors}</div>;
  }

  if (!activeSquad) {
    return (
      <div className="mx-auto max-w-[1040px] space-y-4">
        <h1 className="sr-only">Squad</h1>
        {errors}
        <div className="overflow-hidden rounded-lg border border-hairline-strong bg-surface shadow-lifted">
          <div className="border-b border-hairline-strong px-4 py-6 sm:px-8">
            <SheetHeading title="You're not in a squad yet" note="A squad is a few friends who practise together and keep one streak. Solo practice keeps working either way." />
          </div>
          <div className="md:grid md:grid-cols-2">
            <section aria-labelledby="make-h" className={sheetPad}>
              <h2 id="make-h" className="type-title text-text-primary">Make a squad</h2>
              <p className="mb-4 mt-1 text-[15px] leading-6 text-text-secondary">2–7 friends works best. You&apos;ll get an invite code to share.</p>
              <CreateSquadForm onDone={adoptSquad} />
            </section>
            <section aria-labelledby="join-h" className={cn(sheetPad, "border-t border-hairline-strong bg-surface-raised md:border-l md:border-t-0")}>
              <h2 id="join-h" className="type-title text-text-primary">Join with a code</h2>
              <p className="mb-4 mt-1 text-[15px] leading-6 text-text-secondary">A friend in a squad can give you its code.</p>
              <JoinSquadForm onDone={adoptSquad} />
            </section>
          </div>
        </div>
      </div>
    );
  }

  const linkRow = (href: string, title: string, detail?: string) => (
    <li>
      <Link href={href} className="group flex min-h-[44px] flex-col justify-center py-3">
        <span className="break-words text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] group-hover:underline">{title}</span>
        {detail && <span className="text-sm leading-5 text-text-secondary tnum">{detail}</span>}
      </Link>
    </li>
  );

  const invite = (className: string) => (
    <section aria-label="Invite your people" className={className}>
      <h2 className="type-title text-text-primary">Invite your friends</h2>
      <p className="mt-1 text-sm leading-5 text-text-secondary">Send the link, or tell them the code.</p>
      <div className="my-3 flex items-center justify-between gap-3 border-y border-hairline py-2">
        <p className="min-w-0 text-sm text-text-secondary">
          Squad code <strong className="ml-1 text-[15px] text-text-primary tnum">{activeSquad.invite_code}</strong>
        </p>
        <Button variant="ghost" className="min-h-[44px] shrink-0" onClick={handleCopyInvite}>
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
      {copied === false && (
        <div className="mb-3">
          <CopyFailed url={inviteLink(activeSquad)} />
        </div>
      )}
      <InviteLink squadId={activeSquad.id} squadName={activeSquad.name} />
    </section>
  );

  return (
    <div className="mx-auto max-w-[1040px] space-y-4">
      {errors}
      <div>
        <SwitchTabs
          label="Squad"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "today", label: "Today", hint: squadActivityQuery.data ? `${solvedToday} of ${members.length} solved` : "Who solved" },
            { value: "goal", label: "Goal", hint: goalHint },
            { value: "members", label: "Members", hint: `${members.length} ${memberWord}` },
          ]}
        />
        <div className={cn(sheetCls, "overflow-hidden")}>
          <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-hairline-strong px-4 py-5 sm:px-8">
            <div className="min-w-0 max-w-full">
              <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary [overflow-wrap:anywhere] md:text-[34px] md:leading-[40px]">
                {activeSquad.name}
              </h1>
              <p className="mt-1 text-sm leading-5 text-text-secondary tnum">
                {members.length} {memberWord}, {activeSquad.visibility}, started {formatDayMonthYear(activeSquad.created_at)}
              </p>
            </div>
            {squads.length > 1 && tab !== "members" && (
              <Button variant="secondary" className="min-h-[44px]" onClick={() => setTab("members")}>
                Switch squad
              </Button>
            )}
          </header>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === "today" && (
              <>
                {/* Alone in a squad, getting a friend in comes before anything else. */}
                {members.length === 1 && (
                  <div className="border-b border-hairline-strong">{invite(cn(sheetPad, "max-w-[520px]"))}</div>
                )}
                <SquadStreakPass
                  squadName={activeSquad.name}
                  streakLabel="squad streak"
                  members={passMembers}
                  weekDays={weekDays}
                  weekGrid={weekGrid}
                  streak={streak}
                  activityError={activityError}
                  onSolve={() => router.push("/home")}
                  side={
                    <nav aria-label="Squad links">
                      <h2 className="type-title mb-3 text-text-primary">What you&apos;ve done</h2>
                      <ul className={ruled}>
                        {rewindYear && linkRow(`/squad/${activeSquad.id}/rewind`, `Your squad's ${rewindYear}`, "The whole year in one notebook")}
                        {linkRow(`/squad/${activeSquad.id}/wall`, "Squad wall", "Milestones you've reached")}
                        {linkRow(
                          `/squad/${activeSquad.id}/recaps`,
                          "Weekly recaps",
                          latestRecap ? `Last: ${formatWeekRange(latestRecap.week_start, latestRecap.week_end)}` : undefined
                        )}
                        {hotChain &&
                          linkRow(
                            `/c/${hotChain.leafId}`,
                            `Challenge chain: ${hotChain.problemTitle}`,
                            `${hotChain.hops} ${hotChain.hops === 1 ? "hop" : "hops"}, still open`
                          )}
                      </ul>
                    </nav>
                  }
                />
                {lists && (
                  <section aria-labelledby="lists-h" className={cn(sheetPad, "border-t border-hairline-strong")}>
                    <SheetHeading id="lists-h" title="Question lists" note={lists.length ? "Open one to see who solved what." : "Make a list, or paste the links your college sent, then share it with this squad."} />
                    {lists.length ? (
                      <ul className={cn("mt-3", ruled)}>
                        {lists.map((l) => (
                          <React.Fragment key={l.id}>{linkRow(`/sheets/${l.slug}?tab=squad&squad=${activeId}`, l.title, l.created_by === user?.id ? "From you" : `From ${l.by}`)}</React.Fragment>
                        ))}
                      </ul>
                    ) : (
                      <Link href="/practice/sheets" className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline">
                        Make a list
                      </Link>
                    )}
                  </section>
                )}
                <section aria-labelledby="week-h" className={cn(sheetPad, "border-t border-hairline-strong")}>
                  <h2 id="week-h" className="type-title mb-3 text-text-primary">The squad&apos;s week</h2>
                  <ul className={ruled}>
                    {RITUALS.map((r) => {
                      const isToday = r.day === todayLabel;
                      return (
                        <li key={r.day}>
                          <Link href={r.href} className="group flex min-h-[44px] items-baseline gap-3 py-3">
                            <span className="w-10 shrink-0 text-[15px] font-semibold text-text-primary">{r.day}</span>
                            <span className="min-w-0 flex-1">
                              <span className={cn("text-[15px] font-semibold text-pattern underline-offset-[3px] group-hover:underline", isToday && "rounded-xs bg-primary-tint px-1")}>
                                {r.label}
                              </span>
                              <span className="block text-sm leading-5 text-text-secondary">{r.intent}</span>
                            </span>
                            {isToday && <span className="shrink-0 text-sm text-text-secondary">Today</span>}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </>
            )}

            {tab === "goal" && (
              <SquadGoalPanel
                goals={goalProgress}
                loading={squadStatsQuery.isLoading}
                squadId={activeSquad.id}
                season={season}
                seasonMetrics={seasonMetrics}
                onSetGoal={() => setModal("goal")}
                onComplete={(goal) => void completeGoal(goal)}
              />
            )}

            {tab === "members" && (
              <>
                <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px]">
                  <section aria-label="Squad members" className={cn(sheetPad, "min-w-0")}>
                    <h2 className="type-title mb-3 text-text-primary">Members</h2>
                    {members.length === 0 ? (
                      <p className="text-[15px] leading-6 text-text-secondary">No members yet.</p>
                    ) : (
                      <ul className={ruled}>
                        {members.map((m) => {
                          const name = m.profile?.username || "Member";
                          const mine = m.user_id === user?.id;
                          return (
                            <li key={m.user_id} className="flex min-h-[44px] items-center gap-3 py-3">
                              <PersonLink username={m.profile?.username} picture>
                                <Avatar name={name} src={m.profile?.avatar_url ?? null} size="md" />
                              </PersonLink>
                              <div className="min-w-0 flex-1">
                                <p className="text-[15px] font-semibold leading-6 text-text-primary [overflow-wrap:anywhere]">
                                  <PersonLink username={m.profile?.username} className={cn(tallName, mine && "rounded-xs bg-primary-tint px-1")}>
                                    {name}
                                  </PersonLink>
                                  {m.role === "admin" && <span className="ml-2 text-sm font-normal text-text-secondary">Admin</span>}
                                </p>
                                <p className="text-sm leading-5 text-text-secondary tnum">
                                  {points && `${pointsWord(points.find((r) => r.user_id === m.user_id)?.points ?? 0)} this week, `}
                                  {m.profile?.streak ?? 0}-day LeetCode streak
                                </p>
                              </div>
                              {mine ? (
                                <span className="shrink-0 text-sm text-text-secondary">You</span>
                              ) : (
                                <Link
                                  href={`/challenges?to=${m.user_id}`}
                                  className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
                                >
                                  Challenge
                                </Link>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>

                  <div className="border-t border-hairline-strong bg-surface-raised lg:border-l lg:border-t-0">
                    {invite("px-4 py-6 sm:px-8 md:py-8 lg:px-6")}
                    <section aria-label="Who can see this squad" className="border-t border-hairline-strong px-4 py-6 sm:px-8 lg:px-6">
                      <h2 className="type-title text-text-primary">Who can see this squad</h2>
                      {isSquadAdmin ? (
                        <>
                          <fieldset disabled={visibilityBusy} className="mt-3 disabled:opacity-60">
                            <SegmentedControl
                              label="Who can see this squad"
                              value={activeSquad.visibility}
                              onChange={(next) => void handleVisibility(next)}
                              className="h-auto [&>button]:min-h-[44px] [&>button]:text-sm md:[&>button]:min-h-9"
                              options={[
                                { value: "private", label: "Private" },
                                { value: "public", label: "Public" },
                              ]}
                            />
                          </fieldset>
                          <p className="mt-2 text-sm leading-5 text-text-secondary">
                            {activeSquad.visibility === "private"
                              ? "Outsiders see only the name and leaderboard rank."
                              : "Anyone can see members, goals, recaps and the wall."}
                          </p>
                          {visibilityError && (
                            <p role="alert" className="mt-2 text-sm text-error">
                              {visibilityError}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="mt-1 text-sm leading-5 text-text-secondary">
                          This squad is {activeSquad.visibility}. Only an admin can change it.
                        </p>
                      )}
                    </section>
                  </div>
                </div>

                <section aria-labelledby="squads-h" className={cn(sheetPad, "border-t border-hairline-strong")}>
                  <h2 id="squads-h" className="type-title mb-3 text-text-primary">Your squads</h2>
                  <ul className={ruled}>
                    {squads.map((s) => (
                      <li key={s.id} className="flex min-h-[44px] items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold leading-6 text-text-primary [overflow-wrap:anywhere]">{s.name}</p>
                          {s.member_count != null && (
                            <p className="text-sm leading-5 text-text-secondary tnum">
                              {s.member_count} {s.member_count === 1 ? "member" : "members"}
                            </p>
                          )}
                        </div>
                        {s.id === activeId ? (
                          <span className="shrink-0 text-sm text-text-secondary">Showing now</span>
                        ) : (
                          <Button variant="secondary" className="min-h-[44px] shrink-0" onClick={() => void handleSwitch(s.id)}>
                            Switch
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Button variant="secondary" className="min-h-[44px]" onClick={() => setModal("create")}>
                      New squad
                    </Button>
                    <Button variant="secondary" className="min-h-[44px]" onClick={() => setModal("join")}>
                      Join with code
                    </Button>
                    <Button variant="danger" className="min-h-[44px] sm:ml-auto" onClick={() => void handleLeave()}>
                      Leave squad
                    </Button>
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
      {modals}
    </div>
  );
}
