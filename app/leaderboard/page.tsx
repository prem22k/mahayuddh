"use client";

import Link from "next/link";
import React, { Suspense, useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { syncErrorMessage } from "@/lib/syncError";
import { getPublicProfile, syncUserProfileStats } from "@/lib/data/profiles";
import {
  getLeaderboard,
  getSquadLeaderboard,
  getPreviousSnapshotRanks,
  rankChangeLabel,
  snapshotRanks,
  type BoardRow,
  type SquadBoardRow,
} from "@/lib/data/leaderboard";
import {
  isWindowed,
  metricUnit,
  rankingBasis,
  type LeaderboardMetric,
  type LeaderboardWindow,
} from "@/lib/leaderboardLabels";
import { useAuth } from "@/components/providers/AuthProvider";
import { ConnectLeetCodeModal } from "@/components/modals/ConnectLeetCodeModal";
import { UserStatsDossierModal } from "@/components/profile/UserStatsDossierModal";
import { BoardRowsSkeleton, LeaderboardSkeleton } from "@/components/skeletons/LeaderboardSkeleton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SwitchTabs, sheetCls, sheetPad } from "@/components/ui/Paper";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { getSquadName } from "@/lib/data/squadActivity";
import { dataErrorMessage } from "@/lib/data/errors";
import { cn } from "@/lib/utils";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import {
  oneOf,
  parseBool,
  parseNonNegativeInt,
  parseString,
  useStoredState,
} from "@/hooks/useStoredState";

const PAGE = 25;
const LONG_BOARD = 8;

const WINDOWS: { value: LeaderboardWindow; label: string }[] = [
  { value: "week", label: "Last 7 days" },
  { value: "month", label: "Last 30 days" },
  { value: "all", label: "All time" },
];
const linkCls =
  "inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline";
const inputCls =
  "h-11 min-w-0 rounded-md border border-hairline-strong bg-surface px-3 text-[15px] text-text-primary placeholder:text-text-tertiary";
const thCls = "py-2 text-left align-bottom text-sm font-semibold leading-5 text-text-secondary";

const METRIC_IDS: readonly LeaderboardMetric[] = [
  "verified",
  "solves",
  "streak",
  "hard",
  "rating",
  "improved",
  "pattern",
];

const METRIC_LABELS: Record<LeaderboardMetric, string> = {
  verified: "Verified solves",
  solves: "Solves",
  streak: "Streak",
  hard: "Hard solved",
  rating: "Contest rating",
  improved: "Most improved",
  pattern: "By pattern",
};

function deltaTone(label: string): string {
  if (label.startsWith("↑")) return "text-verified";
  if (label.startsWith("↓")) return "text-error";
  return "text-text-secondary";
}

export type LeaderboardTab = "squad" | "global" | "squads";

const parseTab = oneOf<LeaderboardTab>(["squad", "global", "squads"]);
const parseMetric = oneOf(METRIC_IDS);
const parseWindow = oneOf<LeaderboardWindow>(["week", "month", "all"]);

const NO_ROWS: BoardRow[] = [];
const NO_SQUAD_ROWS: SquadBoardRow[] = [];
const NO_COUNTS = new Map<string, number>();

export default function LeaderboardPage() {
  // useSearchParams (the chosen tab) needs a Suspense boundary.
  return (
    <Suspense fallback={<LeaderboardSkeleton />}>
      <Leaderboard />
    </Suspense>
  );
}

function Leaderboard() {
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const invalidate = useInvalidate();

  // The board opens the way it was left: tab, metric, window and filters are
  // remembered in this browser.
  const [chosenTab, storeTab] = useStoredState<LeaderboardTab>("mahayuddh_lb_tab", "squad", parseTab);
  const [metric, storeMetric] = useStoredState<LeaderboardMetric>("mahayuddh_lb_metric", "verified", parseMetric);
  const [timeWindow, storeWindow] = useStoredState<LeaderboardWindow>("mahayuddh_lb_window", "week", parseWindow);
  const [hideUnconnected, setHideUnconnected] = useStoredState("mahayuddh_lb_linked_only", false, parseBool);
  const [appliedPattern, storeAppliedPattern] = useStoredState("mahayuddh_lb_pattern", "", parseString);
  const [patternDraft, setPatternDraft] = useState<string | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);

  // Syncing state
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  // Connect handle input state
  const [inputHandle, setInputHandle] = useState("");
  const [isConnectingHandle, setIsConnectingHandle] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  const squadId = profile?.active_squad_id ?? null;
  // A squadless visitor gets Global as soon as the profile is known, not after
  // the board loads, so the Squad tab never flips under a loaded board. Their
  // saved choice is kept for when they join one, and tapping Squad still shows
  // the "join a squad" prompt. A visitor who chose Squads stays on Squads.
  // A tab in the address wins over both.
  const tab =
    tabParam && parseTab(tabParam)
      ? (tabParam as LeaderboardTab)
      : !authLoading && !squadId && chosenTab === "squad"
        ? "global"
        : chosenTab;
  // The page is kept for this browser tab only: back from a profile lands on
  // the same page, a new visit starts at the top. Any change of board (tab or
  // filter) starts at the top too.
  const [page, setPage] = useStoredState("mahayuddh_lb_page", 0, parseNonNegativeInt, "session");
  const setTab = (next: LeaderboardTab) => {
    if (next !== tab) setPage(0);
    storeTab(next);
    router.replace(`/leaderboard?tab=${next}`, { scroll: false });
  };

  const isSquadsTab = tab === "squads";
  const patternInput = patternDraft ?? appliedPattern;
  const pattern = metric === "pattern" && appliedPattern.trim() ? appliedPattern.trim() : null;
  // "By pattern" with nothing entered yet asks for a pattern rather than
  // reporting that nobody has solved one.
  const awaitingPattern = metric === "pattern" && !appliedPattern.trim();
  const boardReady = !isSquadsTab && !awaitingPattern && (tab !== "squad" || !!squadId);

  // Both tabs read the same SQL board, so every visible filter actually ranks.
  const boardQuery = useCachedQuery(
    boardReady
      ? ["leaderboard", tab, tab === "squad" ? squadId : null, metric, timeWindow, pattern, hideUnconnected, page]
      : null,
    () =>
      getLeaderboard({
        scope: tab as "squad" | "global",
        metric,
        window: timeWindow,
        pattern,
        linkedOnly: hideUnconnected,
        limit: PAGE,
        offset: page * PAGE,
      })
  );

  // Squads ranked against each other by LeetCode-verified solves per member.
  const squadBoardQuery = useCachedQuery(
    isSquadsTab ? ["squad-leaderboard", timeWindow, page] : null,
    () =>
      getSquadLeaderboard({
        window: timeWindow,
        limit: PAGE,
        offset: page * PAGE,
      })
  );

  const rows = boardQuery.data?.rows ?? NO_ROWS;
  const squadRows = squadBoardQuery.data?.rows ?? NO_SQUAD_ROWS;
  const total = (isSquadsTab ? squadBoardQuery.data?.total : boardQuery.data?.total) ?? 0;
  const hasNext = (page + 1) * PAGE < total;
  const loading = isSquadsTab
    ? squadBoardQuery.isLoading
    : boardQuery.isLoading || (authLoading && tab === "squad" && !squadId);
  const activeQuery = isSquadsTab ? squadBoardQuery : boardQuery;
  const error =
    activeQuery.error && activeQuery.data === undefined
      ? dataErrorMessage(
          activeQuery.error,
          isSquadsTab ? "Couldn't load the squad board." : "Couldn't load the leaderboard."
        )
      : null;

  // The viewer's own row comes from the same board, so the sticky bar can say
  // their rank even when they are pages away from it.
  const selfReady = !isSquadsTab && !!user && !awaitingPattern && (tab !== "squad" || !!squadId);
  const selfQuery = useCachedQuery(
    selfReady
      ? ["leaderboard-self", tab, tab === "squad" ? squadId : null, metric, timeWindow, pattern, hideUnconnected]
      : null,
    () =>
      getLeaderboard({
        scope: tab as "squad" | "global",
        metric,
        window: timeWindow,
        pattern,
        linkedOnly: hideUnconnected,
        onlyUser: user?.id ?? null,
        limit: 1,
      })
  );
  const selfRow = selfQuery.data?.rows[0] ?? null;

  // A remembered page past the end (people left the board since) steps back to
  // the first page instead of showing an empty board with no way out.
  const currentCount = isSquadsTab ? squadRows.length : rows.length;
  useEffect(() => {
    if (page > 0 && activeQuery.data && currentCount === 0) setPage(0);
  }, [page, activeQuery.data, currentCount, setPage]);

  const squadNameQuery = useCachedQuery(
    squadId ? ["squad-name", squadId] : null,
    () => getSquadName(squadId as string)
  );
  const squadName = squadNameQuery.data ?? null;

  const inspectedQuery = useCachedQuery(
    inspectedId ? ["public-profile", inspectedId] : null,
    () => getPublicProfile(inspectedId as string)
  );
  const inspectedProfile = inspectedQuery.data ?? null;

  const handleSyncMyStats = async () => {
    if (!user || !profile?.leetcode_username) return;
    setIsSyncing(true);
    setSyncSuccess(false);
    setConnectError(null);

    try {
      const synced = await syncUserProfileStats(user.id, profile.leetcode_username);
      if (!synced) {
        setConnectError("Could not sync LeetCode stats. Check the handle and try again.");
        return;
      }
      await refreshProfile();
      // Either tab, plus the viewer's own row, can move after a sync.
      await invalidate("leaderboard", "leaderboard-self", "my-statuses", "squad-leaderboard");
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    } catch (e) {
      console.error("Failed to sync:", e);
      const msg =
        e instanceof Response
          ? await syncErrorMessage(e, "Could not sync LeetCode stats. Please try again.")
          : "Could not sync LeetCode stats. Please try again.";
      setConnectError(msg);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConnectHandle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !inputHandle.trim()) return;
    setIsConnectingHandle(true);
    setConnectError(null);

    try {
      const updated = await syncUserProfileStats(user.id, inputHandle.trim());
      if (updated) {
        await refreshProfile();
        await invalidate("leaderboard", "leaderboard-self", "my-statuses", "squad-leaderboard");
        setInputHandle("");
      } else {
        setConnectError("Could not find LeetCode account. Check username spelling.");
      }
    } catch (e) {
      console.error("Failed to connect handle:", e);
      const msg =
        e instanceof Response
          ? await syncErrorMessage(e, "Sync failed. Please try again.")
          : "Sync failed. Please try again.";
      setConnectError(msg);
    } finally {
      setIsConnectingHandle(false);
    }
  };

  const changeMetric = (next: LeaderboardMetric) => {
    if (next === metric) return;
    storeMetric(next);
    setPage(0);
  };

  const changeWindow = (next: LeaderboardWindow) => {
    if (next === timeWindow) return;
    storeWindow(next);
    setPage(0);
  };

  const applyPattern = () => {
    storeAppliedPattern(patternInput.trim());
    setPatternDraft(null);
    setPage(0);
  };

  // Snapshot identity: squad views are per-squad (ranks would collide across
  // squads under a bare "squad"), and each metric/window/pattern is its own
  // history.
  const scopeKey = tab === "squad" && squadId ? `squad:${squadId}` : "global";
  // The snapshot route only accepts [a-z0-9:_-], so the pattern goes in as a slug.
  const patternSlug = (pattern ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
  const snapshotMetric =
    metric === "pattern" ? `${metric}:${timeWindow}:${patternSlug}` : `${metric}:${timeWindow}`;

  // Movement compares this page against the latest frozen board. A failed read
  // leaves the column honestly at "—".
  const pageIdsKey = rows.map((r) => r.user_id).sort().join(",");
  const prevRanksQuery = useCachedQuery(
    tab === "squad" && rows.length > 0
      ? ["previous-snapshot-ranks", scopeKey, snapshotMetric, pageIdsKey]
      : null,
    () => {
      const ids = pageIdsKey.split(",").filter(Boolean);
      return getPreviousSnapshotRanks(scopeKey, snapshotMetric, ids);
    }
  );
  const prevRanks = prevRanksQuery.data?.ranks ?? NO_COUNTS;
  const prevReadOk = prevRanksQuery.data !== undefined;
  const prevDate = prevRanksQuery.data?.snapshotDate ?? null;

  // Freeze the whole squad board once it fits on this first page. A failed
  // write leaves the movement column without a comparison, which is honest.
  useEffect(() => {
    if (tab !== "squad" || page !== 0 || hasNext || rows.length === 0) return;
    void snapshotRanks(
      scopeKey,
      snapshotMetric,
      // -1 is the snapshot route's "no rating", so an unrated member is not a 0.
      rows.map((row) => ({ user_id: row.user_id, rank: row.rank, value: row.value ?? -1 }))
    );
  }, [tab, page, hasNext, rows, scopeKey, snapshotMetric]);

  const metricLabel = isSquadsTab ? "Verified solves per member" : METRIC_LABELS[metric];
  const showChange = tab === "squad";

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
          { value: "squads", label: "Squads", hint: "Squad against squad" },
        ]}
      />
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={sheetCls}>
        {/* The same controls rank both people boards: the server applies them all. */}
        <div className="border-b border-hairline-strong px-4 py-4 sm:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-x-8">
            {!isSquadsTab && (
              <label className="flex flex-col gap-1 text-sm text-text-secondary md:flex-row md:items-center md:gap-2">
                Rank by
                <select value={metric} onChange={(e) => changeMetric(e.target.value as LeaderboardMetric)} className={inputCls}>
                  {METRIC_IDS.map((id) => (
                    <option key={id} value={id}>
                      {METRIC_LABELS[id]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(isSquadsTab || isWindowed(metric)) && (
              <div className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
                <span className="text-sm text-text-secondary">Time window</span>
                <SegmentedControl
                  label="Time window"
                  value={timeWindow}
                  onChange={changeWindow}
                  className="max-md:h-auto [&>button]:whitespace-nowrap"
                  options={WINDOWS}
                />
              </div>
            )}
            {/* Ranks people, so it has nothing to filter on the squad board. */}
            {!isSquadsTab && (
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-text-secondary md:ml-auto">
                <input
                  type="checkbox"
                  checked={hideUnconnected}
                  onChange={() => {
                    setHideUnconnected(!hideUnconnected);
                    setPage(0);
                  }}
                  className="h-4 w-4 accent-text-primary"
                />
                Only people with LeetCode linked
              </label>
            )}
          </div>

          {!isSquadsTab && metric === "pattern" && (
            <div className="mt-3 flex items-center gap-2">
              <input
                value={patternInput}
                onChange={(e) => setPatternDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applyPattern();
                }}
                aria-label="Pattern to rank by, for example Graphs"
                placeholder="Pattern, e.g. Graphs"
                className={cn(inputCls, "flex-1 md:max-w-xs")}
              />
              <Button variant="secondary" onClick={applyPattern} className="h-11">
                Apply
              </Button>
            </div>
          )}

          {/* The ranking basis is stated, always. */}
          <p className="mt-3 text-sm leading-5 text-text-secondary">
            {isSquadsTab
              ? `Ranked by LeetCode-verified solves per member${timeWindow === "week" ? " in the last 7 days" : timeWindow === "month" ? " in the last 30 days" : ""}. Private squads show only their name and rank.`
              : rankingBasis(metric, timeWindow, appliedPattern)}
          </p>
        </div>

        <div aria-live="polite" className="sr-only">
          {isSquadsTab
            ? `Ranked by verified solves per member; ${total} squads.`
            : `Ranked by ${METRIC_LABELS[metric]}; ${total} ${tab === "squad" ? "squad members" : "people"}.`}
        </div>

        <div className="px-4 py-4 sm:px-8 md:py-6">
          {tab === "squad" && !squadId && !authLoading ? (
            <EmptyState
              heading="You're not in a squad yet"
              body="Join or create a squad and this page ranks the people you practise with."
              action={
                <Link href="/squad" className={linkCls}>
                  Go to Squad
                </Link>
              }
            />
          ) : awaitingPattern ? (
            <EmptyState heading="Which pattern?" body="Type a pattern, for example Graphs or Dynamic Programming, and press Apply." />
          ) : loading ? (
            <BoardRowsSkeleton />
          ) : error ? (
            <ErrorCard message={error} onRetry={() => void (isSquadsTab ? squadBoardQuery.refresh() : boardQuery.refresh())} />
          ) : currentCount === 0 ? (
            <EmptyState
              heading="Nothing to rank yet"
              body={`${
                isSquadsTab
                  ? "No squad has verified solves in this window yet."
                  : tab === "squad"
                    ? "Nobody in your squad has anything recorded for this yet."
                    : "Nobody has anything recorded for this yet."
              }${(isSquadsTab || isWindowed(metric)) && timeWindow !== "all" ? " Try a longer time window." : ""}`}
            />
          ) : (
            <table className="w-full border-b border-hairline">
              <thead>
                <tr className="border-b border-hairline-strong">
                  <th scope="col" className={cn(thCls, "w-12 pl-2 pr-4")}>
                    Place
                  </th>
                  <th scope="col" className={thCls}>
                    {isSquadsTab ? "Squad" : "Name"}
                  </th>
                  <th scope="col" className={cn(thCls, "pl-2 text-right")}>
                    {metricLabel}
                  </th>
                  {showChange && (
                    <th scope="col" className={cn(thCls, "hidden pl-6 text-right md:table-cell")}>
                      Change
                    </th>
                  )}
                  {!isSquadsTab && (
                    <th scope="col" className="w-px">
                      <span className="sr-only">Challenge</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {isSquadsTab
                  ? squadRows.map((row) => (
                      <tr key={row.squad_id ?? `${row.rank}:${row.name}`} className={cn("h-16", row.is_mine && "bg-primary-tint")}>
                        <td className="pl-2 text-[15px] font-semibold text-text-primary tnum">{row.rank}</td>
                        <td className="w-full max-w-0 py-2">
                          <span className="flex min-w-0 items-center gap-3">
                            <Avatar name={row.name} src={row.avatar_url} size="md" className="max-sm:hidden" />
                            <span className="min-w-0">
                              {row.squad_id && (row.is_public || row.is_mine) ? (
                                <Link
                                  href={`/squad/${row.squad_id}/wall`}
                                  className="flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0"
                                >
                                  <span className="truncate">{row.name}</span>
                                </Link>
                              ) : (
                                <span className="block truncate text-[15px] font-semibold leading-6 text-text-primary">{row.name}</span>
                              )}
                              <span className="block truncate text-sm leading-5 text-text-secondary tnum">
                                {[
                                  row.is_mine ? "Your squad" : null,
                                  row.is_public ? null : "Private",
                                  row.member_count != null ? `${row.member_count} ${row.member_count === 1 ? "member" : "members"}` : null,
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap pl-2 pr-2 text-right text-[17px] font-semibold text-text-primary tnum">{row.value}</td>
                      </tr>
                    ))
                  : rows.map((row) => {
                      const isCurrentUser = row.user_id === user?.id;
                      const unit = metricUnit(metric, timeWindow, row.leetcode_verified, appliedPattern, row.value);
                      const noValue = row.value == null;
                      const delta = rankChangeLabel(prevRanks.get(row.user_id), row.rank, prevReadOk);
                      const deltaTitle = prevDate
                        ? `Rank change since ${prevDate}`
                        : prevReadOk
                          ? "First snapshot: no earlier rank yet"
                          : "No movement data yet";
                      return (
                        <tr key={row.user_id} className={cn("h-16", isCurrentUser && "bg-primary-tint")}>
                          <td className="pl-2 text-[15px] font-semibold text-text-primary tnum">{row.rank}</td>
                          <td className="w-full max-w-0 py-2">
                            <button
                              type="button"
                              onClick={() => setInspectedId(row.user_id)}
                              aria-label={isCurrentUser ? "Open your stats" : `Open ${row.username}'s stats`}
                              className="group flex min-h-[44px] w-full min-w-0 items-center gap-3 text-left"
                            >
                              <Avatar name={row.username} src={row.avatar_url} size="md" className="max-sm:hidden" />
                              <span className="min-w-0">
                                <span className="block truncate text-[15px] font-semibold leading-6 text-text-primary group-hover:underline">
                                  {row.username}
                                  {isCurrentUser && " (you)"}
                                </span>
                                {row.leetcode_username && (
                                  <span className="flex min-w-0 items-center gap-1 text-sm leading-5 text-text-secondary">
                                    <span className="truncate">@{row.leetcode_username}</span>
                                    {row.leetcode_verified ? (
                                      <span role="img" aria-label="Verified LeetCode owner" title="Verified LeetCode owner" className="inline-flex shrink-0">
                                        <BadgeCheck className="h-3.5 w-3.5 text-verified" strokeWidth={1.5} aria-hidden />
                                      </span>
                                    ) : (
                                      // The check mark is the signal; the stats and profile say "unverified" in words.
                                      <span className="sr-only">, not verified</span>
                                    )}
                                  </span>
                                )}
                              </span>
                            </button>
                          </td>
                          <td className="pl-2 text-right">
                            <span className="text-[17px] font-semibold text-text-primary tnum">{noValue ? "–" : row.value}</span>
                            {!noValue && <span className="ml-1.5 hidden whitespace-nowrap text-sm text-text-secondary md:inline">{unit.long}</span>}
                            {!noValue && <span className="block text-[13px] leading-4 text-text-secondary md:hidden">{unit.short}</span>}
                            {showChange && (
                              <span className={cn("block text-[13px] leading-4 tnum md:hidden", deltaTone(delta))}>{delta}</span>
                            )}
                          </td>
                          {showChange && (
                            <td className={cn("hidden pl-6 text-right text-sm tnum md:table-cell", deltaTone(delta))} title={deltaTitle}>
                              {delta}
                            </td>
                          )}
                          <td className="pl-3 pr-2 text-right md:pl-8">
                            {!isCurrentUser && (
                              <Link href={`/challenges?to=${row.user_id}`} aria-label={`Challenge ${row.username}`} className={linkCls}>
                                Challenge
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          )}

          {!error && (boardReady || isSquadsTab) && (page > 0 || hasNext) && (
            <div className="flex items-center justify-between gap-2 pt-4">
              <Button variant="secondary" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="h-11">
                Previous
              </Button>
              <span className="text-sm text-text-secondary tnum">Page {page + 1}</span>
              <Button variant="secondary" onClick={() => setPage(page + 1)} disabled={!hasNext} className="h-11">
                Next
              </Button>
            </div>
          )}
        </div>

        {/* Short boards show your row anyway; long ones keep your place in view. */}
        {!isSquadsTab && !loading && !error && !awaitingPattern && selfRow && total > LONG_BOARD && (
          <div className="sticky bottom-4 flex items-center justify-between gap-3 border-y border-hairline-strong bg-primary-tint px-4 py-2 sm:px-8">
            <p className="min-w-0 text-[15px] leading-6 text-text-primary tnum">
              <span className="font-semibold">You are number {selfRow.rank}</span>
              {selfRow.value != null &&
                `, ${selfRow.value} ${metricUnit(metric, timeWindow, selfRow.leetcode_verified, appliedPattern, selfRow.value).long}`}
            </p>
            {profile?.leetcode_username && (
              <a href={`https://leetcode.com/${profile.leetcode_username}/`} target="_blank" rel="noopener noreferrer" className={cn(linkCls, "shrink-0")}>
                LeetCode
              </a>
            )}
          </div>
        )}

        <div className={cn(sheetPad, "space-y-4 border-t border-hairline-strong")}>
          {profile?.leetcode_username && (
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" className="h-11" onClick={handleSyncMyStats} disabled={isSyncing}>
                {syncSuccess ? "Synced" : isSyncing ? "Syncing…" : "Sync my stats"}
              </Button>
              <Button variant="ghost" className="h-11" onClick={() => setIsConnectModalOpen(true)}>
                Get my full history
              </Button>
              {connectError && (
                <p role="alert" className="w-full text-sm text-error">
                  {connectError}
                </p>
              )}
            </div>
          )}

          {/* Below the board: it depends on the profile, which lands after the board is drawn. */}
          {!authLoading && !profile?.leetcode_username && (
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
              <div>
                <h2 className="type-title text-text-primary">Link your LeetCode</h2>
                <p className="mt-1 text-[15px] leading-6 text-text-secondary">
                  Optional. It adds your contest rating and verified solves. You are already on the board without it.
                </p>
              </div>
              <form onSubmit={handleConnectHandle} className="flex shrink-0 flex-wrap items-center gap-2">
                <input
                  type="text"
                  aria-label="Your LeetCode username"
                  value={inputHandle}
                  onChange={(e) => setInputHandle(e.target.value)}
                  placeholder="Your LeetCode username"
                  className={cn(inputCls, "flex-1 md:w-56 md:flex-none")}
                  required
                />
                <Button type="submit" variant="secondary" className="h-11" loading={isConnectingHandle} disabled={!inputHandle.trim()}>
                  Connect
                </Button>
                {connectError && (
                  <p role="alert" className="w-full text-sm text-error">
                    {connectError}
                  </p>
                )}
              </form>
            </div>
          )}

          <p className="text-sm leading-5 text-text-secondary">
            Verified solves come from LeetCode sync.
            {!isSquadsTab && " Streak, hard solved and contest rating are current values, so the time window applies only to the others."}
          </p>
        </div>
      </div>

      <UserStatsDossierModal
        isOpen={!!inspectedId && !!inspectedProfile}
        onClose={() => setInspectedId(null)}
        profile={inspectedProfile}
      />

      <ConnectLeetCodeModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnected={async () => {
          await refreshProfile();
          await invalidate("leaderboard", "leaderboard-self", "my-statuses");
        }}
      />
    </div>
  );
}
