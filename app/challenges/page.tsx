"use client";

import React, { Suspense, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { copyText } from "@/lib/clipboard";
import {
  getSuggestions,
  markSuggestionCompleted,
  dismissSuggestion,
  acceptSuggestion,
  remindSuggestion,
} from "@/lib/data/suggestions";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { logFeedEvent } from "@/lib/data/feed";
import { getSquadProfiles } from "@/lib/data/profiles";
import { orderChainOldestFirst } from "@/lib/chains";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSolving } from "@/components/providers/SolvingProvider";
import { problemUrl } from "@/components/ui/ProblemLink";
import { ChallengeListSkeleton, ChallengesSkeleton } from "@/components/skeletons/ChallengesSkeleton";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { cn } from "@/lib/utils";
import { SwitchTabs, ruled, sheetCls } from "@/components/ui/Paper";
import { SendChallengeModal } from "@/components/modals/SendChallengeModal";
import type { ProblemMeta } from "@/components/challenges/ChallengePass";
import { ChallengeRow, type RowAction } from "@/components/challenges/ChallengeRow";
import type { OverflowItem } from "@/components/practice/OverflowMenu";
import { Suggestion, Profile, Difficulty } from "@/types/database";
import { track } from "@/lib/analytics";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

type TabKey = "for_you" | "sent" | "done" | "all";
const TABS: { value: TabKey; label: string }[] = [
  { value: "for_you", label: "For you" },
  { value: "sent", label: "Sent" },
  { value: "done", label: "Finished" },
  { value: "all", label: "All" },
];
const EMPTY: Record<TabKey, { heading: string; body: string }> = {
  for_you: { heading: "Nothing waiting for you", body: "When a squad mate challenges you, it shows up here." },
  sent: { heading: "You haven't sent any yet", body: "Send a question to someone in your squad and see if they can solve it." },
  done: { heading: "Nothing finished yet", body: "Challenges that have been solved are kept here." },
  all: { heading: "No challenges yet", body: "Send a question to someone in your squad, or wait for one of theirs." },
};

// Stable empty values: a fresh [] per render would re-run every memo.
const NO_SUGGESTIONS: Suggestion[] = [];
const NO_PROFILES: Profile[] = [];
const NO_CATALOG_ROWS: Awaited<ReturnType<typeof getCatalogBySlugs>> = [];

/** What the composer opens with: a fresh challenge, a URL prefill, or a pass-on. */
interface ComposerSeed {
  initialTo?: string;
  initialProblem?: { slug: string; title: string; difficulty: Difficulty };
  initialBeatSec?: number | null;
  passParent?: Suggestion | null;
}

export default function SuggestionsPage() {
  // useSearchParams (the chosen tab) needs a Suspense boundary.
  return (
    <Suspense fallback={<ChallengesSkeleton />}>
      <Challenges />
    </Suspense>
  );
}

function Challenges() {
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const { user, profile } = useAuth();
  const { startSolving } = useSolving();
  const invalidate = useInvalidate();
  const [composer, setComposer] = useState<ComposerSeed | null>(null);
  const [remindId, setRemindId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  // ?to= / ?problem= / ?pass= prefill, applied once the data it may need is loaded.
  const [urlPrefill, setUrlPrefill] = useState<(ComposerSeed & { passId?: string }) | null>(null);

  // Every read below goes through the client cache (lib/cache/query.tsx): a
  // revisit renders from cache at once and refreshes in the background; the
  // skeleton only shows on the very first load.
  const suggestionsQuery = useCachedQuery(["suggestions"], getSuggestions, { freshForMs: 10_000 });
  const suggestions = suggestionsQuery.data ?? NO_SUGGESTIONS;

  const profilesQuery = useCachedQuery(["squad-profiles"], () => getSquadProfiles());
  const profiles = profilesQuery.data ?? NO_PROFILES;
  // Profiles must be in before the composer mounts, or its recipient default is empty.
  const profilesReady = profilesQuery.data !== undefined;

  const loading = suggestionsQuery.isLoading;
  const loadError =
    (suggestionsQuery.error && suggestionsQuery.data === undefined) ||
    (profilesQuery.error && profilesQuery.data === undefined)
      ? "Couldn't load challenges. Check your connection and try again."
      : null;
  const handleRetry = () => {
    void suggestionsQuery.refresh();
    void profilesQuery.refresh();
  };

  // Honor ?to=<user_id> (leaderboard), ?problem=&title=&difficulty=&time=
  // (post-solve "Challenge someone" on Today's Battle) and ?pass=<id> (the
  // /c/ page's "Pass it on") — the prefill path exists so no next action is
  // ever a dead form.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const to = params.get("to");
    const slug = params.get("problem");
    const title = params.get("title");
    const passId = params.get("pass");
    const seed: ComposerSeed & { passId?: string } = {};
    if (to) seed.initialTo = to;
    if (slug && title) {
      const d = params.get("difficulty");
      seed.initialProblem = {
        slug,
        title,
        difficulty: d === "Easy" || d === "Medium" || d === "Hard" ? d : "Medium",
      };
      // Prefill the beat-my-time target from the solve we just finished.
      const time = params.get("time");
      const secs = time ? Number.parseInt(time, 10) : NaN;
      if (Number.isFinite(secs) && secs >= 0) seed.initialBeatSec = secs;
    }
    if (passId) seed.passId = passId;
    if (to || (slug && title) || passId) setUrlPrefill(seed);
  }, []);

  // Apply the prefill once the load that may supply its parent has finished,
  // then clear it so a later reload does not reopen a closed composer.
  useEffect(() => {
    if (!urlPrefill || loading || !profilesReady || suggestionsQuery.data === undefined || !user?.id) return;
    const prefill = urlPrefill;
    const parent = prefill.passId ? suggestions.find((s) => s.id === prefill.passId) : undefined;
    setComposer(parent ? { passParent: parent } : prefill);
    setUrlPrefill(null);
  }, [urlPrefill, loading, profilesReady, suggestionsQuery.data, user?.id, suggestions]);

  // No. and pattern for every listed problem, one batched catalog read.
  // Decoration only: a failed lookup leaves them off.
  const slugKey = useMemo(
    () => Array.from(new Set(suggestions.map((s) => s.problem_slug))).sort().join(","),
    [suggestions]
  );
  const catalogQuery = useCachedQuery(
    slugKey ? ["catalog-by-slugs", slugKey] : null,
    () => getCatalogBySlugs(slugKey.split(",")),
    { freshForMs: 10 * 60_000 }
  );
  const catalogRows = catalogQuery.data ?? NO_CATALOG_ROWS;
  const catalog = useMemo(
    () =>
      new Map<string, ProblemMeta>(
        catalogRows.map(
          (r) =>
            [r.title_slug, { number: String(r.question_id), pattern: r.topics?.[0] ?? null }] as const
        )
      ),
    [catalogRows]
  );

  const openComposer = (seed: ComposerSeed = {}) => setComposer(seed);

  const handleStartSolvingChallenge = async (item: Suggestion) => {
    // Persist the accept so the sender sees it in progress and the battle can be
    // attached to the challenge (plan Step 10).
    try {
      const res = await acceptSuggestion(item.id, user?.id ?? "");
      if (res.ok) {
        void suggestionsQuery.refresh();
        void invalidate("challenges-for-slug");
      }
    } catch {
      // Not fatal: the battle still starts, accept state retries on next attempt.
    }
    track("challenge_accepted", { suggestion_id: item.id });
    startSolving({
      id: 1,
      title: item.problem_title,
      slug: item.problem_slug,
      difficulty: item.difficulty,
      category: "Squad Challenge",
      challengeId: item.id,
    });
  };

  const handleRemind = async (item: Suggestion) => {
    setRemindId(item.id);
    try {
      const res = await remindSuggestion(item.id);
      if (!res.ok && res.reason === "throttled") {
        setActionNotice("You already sent a reminder in the last 24 hours.");
      } else if (res.ok) {
        setActionNotice("Reminder sent.");
      }
      // Server stamped reminded_at, so reload to reflect the throttle state.
      await suggestionsQuery.refresh();
    } catch {
      setActionNotice("Couldn't send that reminder. Try again.");
    } finally {
      setRemindId(null);
    }
  };

  const handleDecline = async (item: Suggestion) => {
    try {
      const ok = await dismissSuggestion(item.id);
      if (ok) {
        await suggestionsQuery.setData((current) => (current ?? []).filter((s) => s.id !== item.id));
        void invalidate("incoming-suggestion-count", "first-incoming-challenge", "challenges-for-slug");
      }
    } catch {
      setActionNotice("Couldn't dismiss that challenge. Try again.");
    }
  };

  const handleCopyLink = async (item: Suggestion) => {
    if (await copyText(`${window.location.origin}/c/${item.id}`)) {
      setActionNotice("Challenge link copied.");
    }
  };

  // Pass the challenge along: prefill problem, link chain via parent_id.
  const handlePass = (item: Suggestion) => openComposer({ passParent: item });

  const [completeError, setCompleteError] = useState<string | null>(null);

  const handleMarkCompleted = async (item: Suggestion) => {
    if (!user) return;
    setCompleteError(null);
    const res = await markSuggestionCompleted(item.id, user.id);
    if (res.ok) {
      // Already completed (a solved battle got there first): that path logged
      // the feed event, so don't log a second one.
      if (!res.alreadyCompleted) {
        track("challenge_completed", { suggestion_id: item.id });
        logFeedEvent({
          eventType: "complete",
          squadId: profile?.active_squad_id ?? null,
          problemTitle: item.problem_title,
          problemSlug: item.problem_slug,
          difficulty: item.difficulty,
          objectId: item.id,
        }).catch(() => {});
      }
      await suggestionsQuery.setData((current) =>
        (current ?? []).map((s) =>
          s.id === item.id ? { ...s, status: "completed", completed_at: new Date().toISOString() } : s
        )
      );
      void invalidate(
        "incoming-suggestion-count",
        "first-incoming-challenge",
        "challenges-for-slug",
        "ranked-feed",
        "home-squad",
        "slug-events",
        "problem-timeline"
      );
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ["#f3b52f", "#0d7449", "#2b4bb8", "#1f2533"],
        });
      } catch {
        // ignore
      }
    } else if (res.reason === "not_solved") {
      setCompleteError("Mark the question as solved first (with the timer or in Practice), then mark the challenge solved. Syncing LeetCode only adds a verified mark.");
    } else {
      setCompleteError("Only the person who was challenged can finish this.");
    }
  };

  /** One visible action per row (the one the row exists for); the rest go in ⋯. */
  const rowControls = (item: Suggestion): { action: RowAction; menu: OverflowItem[] } => {
    const isTarget = item.to_user === user?.id;
    const isSender = item.from_user === user?.id;
    const pending = item.status === "pending";
    const solve: RowAction = {
      label: isTarget && pending ? "Accept" : "Solve it",
      onClick: () => handleStartSolvingChallenge(item),
      title: "Starts the timer on this question",
    };
    const remindTitle = item.reminded_at
      ? `Last reminded ${new Date(item.reminded_at).toLocaleDateString()}. One reminder every 24 hours`
      : "Remind them (once every 24 hours)";
    const remind: RowAction = {
      label: remindId === item.id ? "Sending…" : "Remind",
      onClick: () => handleRemind(item),
      disabled: remindId === item.id,
      title: remindTitle,
    };
    const action = isSender && pending && !isTarget ? remind : solve;

    const menu: OverflowItem[] = [];
    if (action !== solve) menu.push({ label: "Solve it", onSelect: solve.onClick });
    if (isTarget && pending) {
      menu.push({ label: "Mark solved", onSelect: () => handleMarkCompleted(item) });
      menu.push({ label: "Decline", onSelect: () => handleDecline(item) });
    }
    if (pending && action !== remind && remindId !== item.id) {
      menu.push({ label: "Remind", onSelect: () => handleRemind(item) });
    }
    if (pending) menu.push({ label: "Pass it on", onSelect: () => handlePass(item) });
    menu.push({ label: "Copy challenge link", onSelect: () => handleCopyLink(item) });
    menu.push({
      label: "Open on LeetCode",
      onSelect: () => window.open(problemUrl(item.problem_slug), "_blank", "noopener,noreferrer"),
    });
    return { action, menu };
  };

  const lists: Record<TabKey, Suggestion[]> = {
    for_you: suggestions.filter((s) => s.to_user === user?.id && s.status === "pending"),
    sent: suggestions.filter((s) => s.from_user === user?.id),
    done: suggestions.filter((s) => s.status === "completed"),
    all: suggestions,
  };
  // With no tab in the address, open on what needs you, else on everything.
  const activeTab: TabKey =
    TABS.find((t) => t.value === tabParam)?.value ?? (loading || lists.for_you.length > 0 ? "for_you" : "all");
  const list = lists[activeTab];
  // The one gold button: the first challenge waiting for you, else "New challenge".
  const goldId = list.find((s) => s.to_user === user?.id && s.status === "pending")?.id ?? null;

  return (
    <div className="mx-auto max-w-[1040px]">
      {/* The top bar already says Challenges. */}
      <h1 className="sr-only">Challenges</h1>
      <SwitchTabs
        label="Challenges"
        tabs={TABS.map((t) => ({
          ...t,
          hint: loading ? undefined : `${lists[t.value].length} ${lists[t.value].length === 1 ? "challenge" : "challenges"}`,
        }))}
        value={activeTab}
        onChange={(v) => router.replace(`/challenges?tab=${v}`, { scroll: false })}
      />
      <div className={sheetCls}>
        <div className="flex flex-col gap-4 border-b border-hairline-strong px-4 py-5 sm:px-8 md:flex-row md:items-center md:justify-between md:gap-10">
          <p className="max-w-[60ch] text-[15px] leading-6 text-text-secondary">
            Send a friend a question. They solve it, try to beat your time, and can pass it on.
          </p>
          <Button variant={goldId ? "secondary" : "primary"} className="h-11 shrink-0" onClick={() => openComposer()}>
            New challenge
          </Button>
        </div>

        <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} className="px-4 py-2 sm:px-8">
          <div className="space-y-3 py-2 empty:hidden">
            {loadError && <ErrorCard message={loadError} onRetry={handleRetry} />}
            {completeError && (
              <p role="alert" className="text-[15px] leading-6 text-error">
                {completeError}
              </p>
            )}
            {actionNotice && (
              <p role="status" className="text-[15px] leading-6 text-text-secondary">
                {actionNotice}
              </p>
            )}
          </div>
          {loading ? (
            <ChallengeListSkeleton />
          ) : list.length === 0 ? (
            !loadError && (
              <EmptyState
                {...EMPTY[activeTab]}
                action={
                  <Link
                    href="/home"
                    className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
                  >
                    Solve today&apos;s question
                  </Link>
                }
              />
            )
          ) : (
            <ul className={cn(ruled, "border-t-0")}>
              {list.map((item) => {
                const { action, menu } = rowControls(item);
                return (
                  <ChallengeRow
                    key={item.id}
                    item={item}
                    viewerId={user?.id}
                    meta={catalog.get(item.problem_slug)}
                    lineage={item.parent_id ? orderChainOldestFirst(suggestions, item.id) : []}
                    action={action}
                    primary={item.id === goldId}
                    menu={menu}
                  />
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {composer && profilesReady && (
        <SendChallengeModal
          // Remount per opening so a pass-on never inherits a previous draft.
          key={composer.passParent?.id ?? `new-${composer.initialTo ?? ""}-${composer.initialProblem?.slug ?? ""}`}
          profiles={profiles}
          initialTo={composer.initialTo}
          initialProblem={composer.initialProblem}
          initialBeatSec={composer.initialBeatSec}
          passParent={composer.passParent}
          onClose={() => setComposer(null)}
          onSent={(s) => {
            void suggestionsQuery.setData((current) => [s, ...(current ?? [])]);
            void invalidate("challenges-for-slug", "ranked-feed", "home-squad");
          }}
        />
      )}
    </div>
  );
}
