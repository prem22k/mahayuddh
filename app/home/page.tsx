"use client";

import React, { useState, useEffect, useMemo } from "react";
import { NextLesson, StartQuestion } from "@/components/learn/StartHere";
import { useNewCoder } from "@/components/learn/useNewCoder";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  getSquadMembers,
  getSquadDays,
  getTodayOnSlug,
  getOwnFailedAttempt,
  getFirstIncomingChallenge,
  type SquadActivityMember,
  type TodaySlugTime,
} from "@/lib/data/squadActivity";
import { getAllProblems, getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import { getIncomingSuggestionCount } from "@/lib/data/suggestions";
import { getSlugSquadActivity } from "@/lib/data/squads";
import { getRecentFeed } from "@/lib/data/feed";
import { getOpenReviews } from "@/lib/data/review";
import { getActiveGoals, getGoalsProgress, GoalProgress } from "@/lib/data/goals";
import { getBattlesForSlug } from "@/lib/data/battles";
import {
  getProblemHistory,
  getSquadDailyInputs,
  cacheDailyBattle,
  getCachedDailyBattle,
} from "@/lib/data/dailyBattles";
import {
  pickDailyBattle,
  pickSquadDailyBattle,
  formatDuration,
  ProblemHistory,
} from "@/lib/dailyBattle";
import { squadTodayKey } from "@/lib/squadDays";
import { taught } from "@/lib/hints";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSolving, useSolvingTimer } from "@/components/providers/SolvingProvider";
import { Button } from "@/components/ui/Button";
import { VerifiedBadge, SelfReportedBadge } from "@/components/ui/Badge";
import { ErrorCard } from "@/components/ui/States";
import { ArenaSkeleton } from "@/components/skeletons/ArenaSkeleton";
import { SquadSolvedLine, TodayTitle, TodayUnavailable, WhyThisOne } from "@/components/arena/Today";
import { PersonLink } from "@/components/ui/PersonLink";
import { UpNext } from "@/components/arena/UpNextCard";
import { ruled } from "@/components/ui/Paper";
import { useShellCounts } from "@/components/layout/useShellCounts";
import { SquadFeed } from "@/components/arena/SquadFeed";
import { RewindDesk, useRewindOnHome } from "@/components/rewind/Waiting";
import { ChallengeRowItem, GoalRow, LinkRow, PolicyRow, ReviewRowItem, StreakRow, WaitingSkeleton } from "@/components/arena/WaitingOnYou";
import { parseProblemStatusEvent, applyStatusChange } from "@/lib/problemStatusEvent";
import { ListProblem, TriState, FeedEvent } from "@/types/database";
import { useCachedQuery } from "@/lib/cache/query";

function fmtClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Ranking for the up-next shelf: Easy first, then Medium, then Hard.
const DIFFICULTY_RANK: Record<string, number> = { Easy: 0, Medium: 1, Hard: 2 };

function relDayLabel(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

/** True when the member logged a solve on the newest (today's) grid column. */
function solvedTodayIn(grid: Record<string, boolean[]>, id: string): boolean {
  const row = grid[id];
  return row && row.length > 0 ? row[row.length - 1] === true : false;
}

// Stable empty values: a fresh [] or {} per render would re-run every memo.
const NO_PROBLEMS: ListProblem[] = [];
const NO_STATUSES: Record<string, TriState> = {};
const NO_STRINGS: string[] = [];
const NO_FEED: FeedEvent[] = [];
const NO_HISTORY = new Map<string, ProblemHistory>();
const NO_MEMBERS: SquadActivityMember[] = [];
const NO_TIMES: Record<string, TodaySlugTime> = {};
const NO_IDS = new Set<string>();
const NO_GRID: Record<string, boolean[]> = {};

export default function ArenaPage() {
  const router = useRouter();
  const { profile, user, refreshProfile, loading: authLoading } = useAuth();
  const newCoder = useNewCoder();
  const { activeProblem, startSolving } = useSolving();
  const { seconds } = useSolvingTimer();
  void refreshProfile;
  const userId = user?.id ?? null;
  const squadId = profile?.active_squad_id ?? null;

  const rewind = useRewindOnHome(userId, !!profile?.leetcode_verified_at);
  const { squadName } = useShellCounts();

  // Every read below goes through the client cache (lib/cache/query.tsx): a
  // revisit renders from cache at once and refreshes in the background; the
  // skeleton only shows on the very first load.

  // The catalog is shared with every page that lists problems.
  const allProblems = useCachedQuery(["all-problems"], getAllProblems, { freshForMs: 10 * 60_000 });
  const myStatuses = useCachedQuery(userId ? ["my-statuses"] : null, async () =>
    toStatusMap(await getUserStatusesBySlugs(userId as string))
  );
  const problems = allProblems.data ?? NO_PROBLEMS;
  const statusMap = myStatuses.data ?? NO_STATUSES;
  const baseLoading = allProblems.isLoading || myStatuses.isLoading;
  const loadError =
    allProblems.error || myStatuses.error ? "Couldn't load today's battle. Try again." : null;
  const handleRetryLoad = () => {
    void allProblems.refresh();
    void myStatuses.refresh();
  };

  const incomingCount =
    useCachedQuery(userId ? ["incoming-suggestion-count"] : null, () =>
      getIncomingSuggestionCount(userId as string)
    ).data ?? 0;
  const reviewReasons =
    useCachedQuery(userId ? ["open-reviews"] : null, async () =>
      (await getOpenReviews()).map((x) => x.reason)
    ).data ?? NO_STRINGS;

  const squadInfo = useCachedQuery(squadId ? ["home-squad", squadId] : null, async () => {
    const sid = squadId as string;
    const [members, feed, goals] = await Promise.all([
      getSquadMembers(sid).catch(() => NO_MEMBERS),
      getRecentFeed({ squadId: sid, limit: 3 }).catch(() => NO_FEED),
      getActiveGoals(sid).catch(() => [] as Awaited<ReturnType<typeof getActiveGoals>>),
    ]);
    const memberIds = members.map((m) => m.id);
    const [goal = null] = await getGoalsProgress(goals.slice(0, 1), memberIds).catch(() => [] as GoalProgress[]);
    return { goalPattern: goals[0]?.pattern ?? null, members, memberIds, feed, goal };
  });
  const goalPattern = squadInfo.data?.goalPattern ?? null;
  const squadMembers = squadInfo.data?.members ?? NO_MEMBERS;
  const squadMemberIds = squadInfo.data?.memberIds ?? NO_STRINGS;
  const memberKey = squadMemberIds.join(",");
  const feed = squadInfo.data?.feed ?? NO_FEED;
  const goal = squadInfo.data?.goal ?? null;

  // A solve anywhere in the app updates the cached statuses in place.
  const setMyStatuses = myStatuses.setData;
  useEffect(() => {
    const handleStatusChange = (e: Event) => {
      const parsed = parseProblemStatusEvent(e);
      if (!parsed) return;
      void setMyStatuses((current) => applyStatusChange(current ?? {}, parsed.slug, parsed.status));
    };
    window.addEventListener("problem-status-changed", handleStatusChange);
    return () => window.removeEventListener("problem-status-changed", handleStatusChange);
  }, [setMyStatuses]);

  // Daily pick history (failure-rate signals need events, not just status).
  const historyQuery = useCachedQuery(
    userId && problems.length > 0 ? ["problem-history", problems.length] : null,
    () => getProblemHistory(problems.map((p) => p.title_slug))
  );
  const history = !userId ? NO_HISTORY : (historyQuery.data ?? null);

  // One shared pick per squad: score only squad-level inputs so every member
  // arrives at the same problem. Viewer status/history only shape personal text.
  const uniqueSlugs = useMemo(
    () => Array.from(new Set(problems.map((p) => p.title_slug.toLowerCase()))),
    [problems]
  );
  const squadPickEnabled = squadId !== null && squadMemberIds.length >= 2;
  const squadDailyInputs = useCachedQuery(
    squadPickEnabled && problems.length > 0
      ? ["squad-daily-inputs", squadId, squadTodayKey(), memberKey]
      : null,
    () => getSquadDailyInputs(squadId as string, uniqueSlugs)
  );
  const squadInputs =
    squadPickEnabled && squadDailyInputs.error == null ? squadDailyInputs.data : undefined;
  const squadDailyLoading =
    squadId !== null &&
    (squadInfo.isLoading || (squadPickEnabled && problems.length > 0 && squadDailyInputs.isLoading));
  // A solo pick is scored from your statuses, so solving it would swap in
  // another one. Read today's stored pick first and keep it.
  const pinned = useCachedQuery(userId && !squadPickEnabled ? ["daily-pick", userId, squadTodayKey()] : null, () =>
    getCachedDailyBattle(userId)
  );
  const pinnedSlug = pinned.data?.problemSlug;
  // The first pick of the day is stored and kept, so it has to see your history.
  const soloHistoryLoading = userId !== null && !squadPickEnabled && !pinnedSlug && historyQuery.isLoading;
  const loading = baseLoading || squadDailyLoading || pinned.isLoading || soloHistoryLoading;

  const computed = useMemo(() => {
    if (problems.length === 0 || pinned.isLoading || soloHistoryLoading) return null;
    if (squadPickEnabled && squadId !== null && squadDailyInputs.error == null) {
      // Wait for the shared inputs instead of computing (and showing) a solo
      // pick that would be replaced a moment later.
      if (!squadInputs) return null;
      return pickSquadDailyBattle({
        problems,
        squadId,
        dayKey: squadTodayKey(),
        memberCount: squadInputs.memberCount,
        solvedBy: squadInputs.solvedBy,
        goalPattern,
        myStatus: statusMap,
        myHistory: history ?? undefined,
      });
    }
    // No squad, a squad of one, or the squad inputs failed: solo still works.
    return pickDailyBattle({
      problems,
      statusMap,
      userId: user?.id ?? undefined,
      squadSlugs: undefined,
      goalPattern,
      history: history ?? undefined,
      dateStr: squadTodayKey(),
      pinnedSlug,
    });
  }, [
    problems,
    statusMap,
    user,
    goalPattern,
    history,
    squadId,
    squadPickEnabled,
    squadInputs,
    squadDailyInputs.error,
    pinned.isLoading,
    pinnedSlug,
    soloHistoryLoading,
  ]);

  const activity =
    useCachedQuery(
      computed && squadMemberIds.length > 0
        ? ["slug-squad-activity", computed.problem.title_slug, memberKey]
        : null,
      () => getSlugSquadActivity(computed?.problem.title_slug as string, squadMemberIds)
    ).data ?? null;

  // Squad activity from problem_events: fastest times, solves, streak, grid.
  // No pick (the problem list failed or is empty): the rail still needs the
  // squad, streak and grid, so only the pick-specific reads are skipped.
  const activitySlug = computed?.problem.title_slug?.toLowerCase() ?? null;
  const slugToday = useCachedQuery(
    squadId && activitySlug && squadMemberIds.length > 0 ? ["home-squad-activity", squadId, activitySlug, memberKey] : null,
    () => getTodayOnSlug(activitySlug as string, squadMemberIds)
  );
  const squadActivity = useCachedQuery(
    squadId && squadMemberIds.length > 0 ? ["home-squad-activity", squadId, "days", memberKey] : null,
    () => getSquadDays(squadMemberIds)
  );
  const todayTimes = slugToday.data?.times ?? NO_TIMES;
  const solvedTodayIds = slugToday.data?.solved ?? NO_IDS;
  const squadStreak = squadActivity.data?.streak ?? null;
  const weekGrid = squadActivity.data?.grid ?? NO_GRID;
  const activityError = squadActivity.error || slugToday.error ? "Couldn't load squad activity. Try again." : null;
  const retryActivity = () => Promise.all([squadActivity.refresh(), slugToday.refresh()]);

  // Up next (Wave D first-run): the easiest unsolved starter, never today's
  // pick and never a Hard wall for a new user. Falls back to the easiest
  // overall when everything is solved, and to Two Sum before lists load.
  const upNextList = useMemo(() => {
    const pick = computed?.problem.title_slug?.toLowerCase() ?? null;
    const withoutPick = problems.filter((p) => p.title_slug.toLowerCase() !== pick);
    const unsolved = withoutPick.filter(
      (p) => statusMap[p.title_slug.toLowerCase()] !== "solved"
    );
    const easiestFirst = (rows: ListProblem[]) =>
      [...rows].sort(
        (a, b) =>
          (DIFFICULTY_RANK[a.difficulty] ?? 1) - (DIFFICULTY_RANK[b.difficulty] ?? 1) ||
          a.order_index - b.order_index
      );
    const list = (unsolved.length > 0 ? easiestFirst(unsolved) : easiestFirst(withoutPick)).slice(0, 5);
    if (list.length > 0) return list;
    return [
      {
        id: "fallback-two-sum",
        list_id: "fallback",
        title: "Two Sum",
        title_slug: "two-sum",
        difficulty: "Easy",
        category: "Arrays & Hashing",
        order_index: 1,
      } as ListProblem,
    ];
  }, [problems, statusMap, computed?.problem.title_slug]);
  const [upNextIndex, setUpNextIndex] = useState(0);
  const upNext = upNextList[upNextIndex % upNextList.length] ?? null;
  const upNextSlug = (upNext?.title_slug ?? "two-sum").toLowerCase();
  const upNextTitle = upNext?.title ?? "Two Sum";
  const upNextDifficulty = upNext?.difficulty ?? "Easy";
  const upNextPattern = upNext?.category ?? "Arrays & Hashing";

  // Caller's most recent failed attempt on the up-next problem (revenge line).
  const failedAttempt =
    useCachedQuery(userId && !loading ? ["own-failed-attempt", upNextSlug] : null, () => getOwnFailedAttempt(upNextSlug))
      .data ?? null;

  // Oldest open challenge addressed to the caller.
  const incoming = useCachedQuery(userId ? ["first-incoming-challenge"] : null, () =>
    getFirstIncomingChallenge(userId as string)
  );
  const incomingChallenge = incoming.data ?? null;
  const incomingLoaded = userId != null && (incoming.data !== undefined || incoming.error != null);

  useEffect(() => {
    if (!loading && !authLoading && computed && user?.id) {
      cacheDailyBattle(user.id, { ...computed, squadContext: profile?.active_squad_id ? activity : null });
      // Not after a failed read: that pick may be one you already solved.
      if (!squadPickEnabled && !loadError) void pinned.setData({ problemSlug: computed.problem.title_slug.toLowerCase(), why: computed.why });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [computed?.problem.title_slug, user?.id, loading, authLoading]);

  // Resolved battle facts. Only real rows: with no pick the Pass renders an
  // honest error/empty card instead (see pickUnavailable below).
  const pickSlug = computed?.problem.title_slug?.toLowerCase() ?? "";
  const pickTitle = computed?.problem.title ?? "";
  const pickDifficulty = computed?.problem.difficulty ?? "";
  const pickPattern = computed?.problem.category ?? "";
  const reasons = computed?.why ?? [];

  const usingSquadPick = squadPickEnabled && squadInputs != null;
  const solvedToday = pickSlug
    ? usingSquadPick
      ? userId != null && solvedTodayIds.has(userId)
      : statusMap[pickSlug] === "solved"
    : false;

  const lastSolveSec =
    useCachedQuery(solvedToday && pickSlug ? ["last-solve-sec", pickSlug] : null, async () => {
      const rows = await getBattlesForSlug(pickSlug, 20);
      const secs = rows
        .filter((b) => b.outcome === "solved" && b.duration_sec != null)
        .map((b) => b.duration_sec as number);
      return secs.length ? Math.min(...secs) : null;
    }).data ?? null;

  const isRunningThis = !!pickSlug && activeProblem?.slug?.toLowerCase() === pickSlug;

  const hasSquad = squadId !== null && squadMemberIds.length > 0;
  const memberById = useMemo(
    () => new Map(squadMembers.map((m) => [m.id, m] as const)),
    [squadMembers]
  );
  const fastestEntry = useMemo(() => {
    let best: { id: string; bestSec: number } | null = null;
    for (const [id, t] of Object.entries(todayTimes)) {
      if (t.bestSec == null) continue;
      if (!best || t.bestSec < best.bestSec) best = { id, bestSec: t.bestSec };
    }
    return best;
  }, [todayTimes]);
  const fastestTimeLabel = fastestEntry ? (formatDuration(fastestEntry.bestSec) ?? "") : "";
  const fastest =
    fastestEntry && fastestTimeLabel
      ? {
          time: fastestTimeLabel,
          name: memberById.get(fastestEntry.id)?.username ?? "teammate",
          verified: todayTimes[fastestEntry.id]?.verified ?? false,
        }
      : null;
  const solvers = squadMembers.filter((m) => solvedTodayIds.has(m.id));
  // Avatars: today's solvers of the pick; the squad when nobody has yet.
  const avatarPeople = (solvers.length > 0 ? solvers : squadMembers)
    .slice(0, 3)
    .map((m) => ({ name: m.username, src: m.avatar_url }));
  // Streak card reads the streak's own signal (any solve today, squad-local
  // day) from the week grid, not today's pick.
  const callerSolvedToday = user ? solvedTodayIn(weekGrid, user.id) : false;
  const streakMembers = squadMembers.map((m) => ({
    id: m.id,
    name: m.username,
    solved: solvedTodayIn(weekGrid, m.id),
  }));
  const rankedToday = useMemo(
    () =>
      Object.entries(todayTimes)
        .map(([id, t]) => ({ id, bestSec: t.bestSec }))
        .filter((r): r is { id: string; bestSec: number } => r.bestSec != null)
        .sort((a, b) => a.bestSec - b.bestSec),
    [todayTimes]
  );
  const callerRank = user ? rankedToday.findIndex((r) => r.id === user.id) + 1 : 0;
  const rankLine =
    callerRank === 1
      ? "Fastest in your squad today"
      : callerRank === 2
        ? "Second fastest in your squad today"
        : callerRank === 3
          ? "Third fastest in your squad today"
          : callerRank > 3
            ? `#${callerRank} fastest in your squad today`
            : "Solved today";
  const callerVerified = user ? (todayTimes[user.id]?.verified ?? false) : false;
  const heroTime =
    lastSolveSec != null ? (formatDuration(lastSolveSec) ?? "Solved") : "Solved";
  const challengeTime = lastSolveSec != null ? formatDuration(lastSolveSec) : null;
  const revengeLabel =
    failedAttempt?.durationSec != null ? formatDuration(failedAttempt.durationSec) : null;
  const revenge = failedAttempt
    ? { time: revengeLabel, when: failedAttempt.when ? relDayLabel(failedAttempt.when) : null }
    : null;
  const challengeDue =
    incomingChallenge?.dueAt != null
      ? new Date(incomingChallenge.dueAt).toLocaleDateString(undefined, { weekday: "short" })
      : null;
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const reviewCount = reviewReasons.length;
  // One per rail card that is actually waiting on the caller.
  const openLoops = !incomingLoaded
    ? null
    : (incomingChallenge ? 1 : 0) +
      (hasSquad && squadStreak != null && !callerSolvedToday ? 1 : 0) +
      (goal && goal.remaining > 0 ? 1 : 0) +
      (reviewCount > 0 ? 1 : 0);

  const handleStart = () => {
    if (!computed) return;
    startSolving(
      { id: computed.problem.order_index, title: pickTitle, slug: pickSlug, difficulty: pickDifficulty, category: pickPattern },
      `https://leetcode.com/problems/${pickSlug}/`
    );
  };

  if (loading || authLoading || rewind === undefined) return <ArenaSkeleton />;

  const waiting = (
    <aside
      aria-labelledby="waiting-h"
      className="border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 lg:border-l lg:border-t-0 lg:px-7 lg:py-9"
    >
      <h2 id="waiting-h" className="type-title text-text-primary">
        {openLoops === 0 ? "All caught up" : "Waiting on you"}
      </h2>
      {activityError && (
        <div className="mt-3">
          <ErrorCard message={activityError} onRetry={() => void retryActivity()} />
        </div>
      )}
      <ul className={`mt-3 ${ruled}`}>
        <PolicyRow joined={user?.created_at} />
        {!incomingLoaded ? (
          <WaitingSkeleton />
        ) : (
          incomingChallenge && (
            <ChallengeRowItem
              waiting={incomingCount}
              challenge={{
                fromName: incomingChallenge.fromName,
                problemTitle: incomingChallenge.problemTitle,
                beat: incomingChallenge.beatSec != null ? formatDuration(incomingChallenge.beatSec) : null,
                due: challengeDue,
              }}
            />
          )
        )}
        {hasSquad ? (
          <>
            <StreakRow days={squadStreak ? squadStreak.days : null} error={activityError != null} members={streakMembers} callerId={user?.id ?? null} />
            <GoalRow
              goal={goal ? { title: goal.goal.title, done: goal.done, target: goal.target, daysRemaining: goal.daysRemaining } : null}
            />
          </>
        ) : (
          <LinkRow href="/squad" title="Invite your friends" body="Get the same question every day and keep a streak together." />
        )}
        <ReviewRowItem count={reviewCount} />
        {rewind && !rewind.onDesk && <LinkRow href="/rewind" title={`Your ${rewind.year}`} body="Everything you did this year, in one notebook." />}
        {!profile?.last_synced_at && (
          <LinkRow href="/settings?tab=practice" title="Connect LeetCode" body="Your solves are checked and come in on their own." />
        )}
      </ul>
    </aside>
  );

  const heading = (note: string) => (
    <p className="text-[15px] leading-6 text-text-secondary">
      <span className="font-semibold text-text-primary">Today&apos;s question</span>, {todayLabel}. {note}
    </p>
  );
  const help = taught(pickSlug);
  const about = {
    title: pickTitle,
    slug: pickSlug,
    difficulty: pickDifficulty,
    pattern: help?.title ?? pickPattern,
    patternHref: help?.hints.split("#")[0],
  };

  const today = !computed ? (
    loadError ? (
      <TodayUnavailable
        title="Today's question couldn't load"
        body="The list of questions didn't come through. Check your connection and try again."
        action={
          <Button variant="secondary" className="h-11" onClick={handleRetryLoad}>
            Try again
          </Button>
        }
      />
    ) : (
      <TodayUnavailable
        title="No question today"
        body="Your lists have no questions to pick from yet."
        action={
          <Button variant="secondary" className="h-11" onClick={() => router.push("/practice")}>
            Open Practice
          </Button>
        }
      />
    )
  ) : solvedToday ? (
    <>
      {heading("Done. The next one comes at midnight.")}
      <TodayTitle {...about} badge={callerVerified ? <VerifiedBadge /> : <SelfReportedBadge />} />
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="type-numeral-xl text-text-primary">{heroTime}</span>
        <span className={callerRank > 0 ? "text-[15px] font-semibold leading-6 text-verified" : "text-[15px] leading-6 text-text-secondary"}>{rankLine}</span>
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button className="h-11" onClick={() => router.push(`/practice/${pickSlug}#explain`)}>
          Write how you solved it
        </Button>
        <Link href={`/challenges?problem=${pickSlug}&title=${encodeURIComponent(pickTitle)}`} className={quietLink}>
          {challengeTime ? `Dare a friend to beat ${challengeTime}` : "Challenge a friend"}
        </Link>
        <Link href={`/practice/${pickSlug}/compare`} className={quietLink}>
          Compare with your squad
        </Link>
      </div>
    </>
  ) : isRunningThis ? (
    <>
      {heading("Your timer is running.")}
      <TodayTitle {...about} />
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="type-numeral-xl text-text-primary">{fmtClock(seconds)}</span>
        {fastest && (
          <span className="text-[15px] leading-6 text-text-secondary">
            Time to beat: <span className="font-semibold text-text-primary tnum">{fastest.time}</span> by{" "}
            <PersonLink username={fastest.name}>@{fastest.name}</PersonLink>
          </span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button className="h-11" onClick={() => router.push(`/practice/${pickSlug}`)}>
          Back to the question
        </Button>
        <Link href={help?.hints ?? "/stuck"} className={quietLink}>
          {help ? "Get hints" : "I\u2019m stuck"}
        </Link>
      </div>
    </>
  ) : (
    <>
      {heading("A new one comes at midnight.")}
      <TodayTitle {...about} />
      <SquadSolvedLine hasSquad={hasSquad} avatars={avatarPeople} solverNames={solvers.map((m) => m.username)} total={squadMemberIds.length} fastest={fastest} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button size="lg" className="font-semibold max-sm:w-full" onClick={handleStart}>
          Start the timer and solve it
        </Button>
        <a href={`https://leetcode.com/problems/${pickSlug}/`} target="_blank" rel="noopener noreferrer" className={quietLink}>
          Only open it on LeetCode
        </a>
        {help && (
          <Link href={help.hints} className={quietLink}>
            Get hints
          </Link>
        )}
      </div>
      <WhyThisOne reasons={reasons} />
    </>
  );

  const board = (
    <div className="overflow-hidden rounded-lg border border-hairline-strong bg-surface shadow-lifted">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_336px]">
        <section aria-label="Today's question" data-tour="today" className="flex flex-col justify-center gap-6 px-4 py-7 sm:px-8 lg:px-10 lg:py-11">
          {today}
        </section>
        {waiting}
      </div>
      <div className="grid gap-x-12 gap-y-9 border-t border-hairline-strong px-4 py-7 sm:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:px-10 lg:py-9">
        <UpNext
          slug={upNextSlug}
          title={upNextTitle}
          difficulty={upNextDifficulty}
          pattern={taught(upNextSlug)?.title ?? upNextPattern}
          revenge={revenge}
          canSkip={upNextList.length > 1}
          onStart={() =>
            startSolving({
              id: upNext?.order_index ?? 1,
              title: upNextTitle,
              slug: upNextSlug,
              difficulty: upNextDifficulty,
              category: upNextPattern,
            })
          }
          onSkip={() => setUpNextIndex((i) => i + 1)}
        />
        <SquadFeed events={feed.slice(0, 3)} />
      </div>
    </div>
  );

  return (
    <div className="isolate mx-auto flex max-w-[1040px] flex-col gap-5">
      {/* The top bar already says Home. */}
      <h1 className="sr-only">Home</h1>

      {rewind?.onDesk && (
        <RewindDesk
          year={rewind.year}
          read={rewind.read}
          name={profile?.username ?? ""}
          squad={squadId && squadName && squadMemberIds.length > 1 ? { id: squadId, name: squadName } : null}
          onHide={rewind.hide}
        />
      )}
      {newCoder.answer === "unsure" && <StartQuestion />}
      {newCoder.answer === "yes" && <NextLesson lessonsRead={newCoder.lessonsRead} />}

      {/* With no question the page itself carries the error; otherwise a later
          step of the load failed and the banner stays. */}
      {loadError && computed && <ErrorCard message={loadError} onRetry={handleRetryLoad} />}

      {newCoder.answer === "yes" ? (
        <details className="group/today">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 text-[15px] font-semibold leading-6 text-pattern [&::-webkit-details-marker]:hidden">
            Today&apos;s question and your squad
            <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open/today:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
          </summary>
          <div className="mt-2">{board}</div>
        </details>
      ) : (
        board
      )}
    </div>
  );
}

const quietLink = "inline-flex min-h-[44px] items-center text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline";
