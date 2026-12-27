"use client";

import React, { Suspense, useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { DiscussComposer } from "@/components/feed/DiscussComposer";
import { FeedComposer } from "@/components/feed/FeedComposer";
import { FeedEventCard, feedActionCls, timeAgo, type ProblemMeta } from "@/components/feed/FeedEventCard";
import { DiscussionCard } from "@/components/feed/DiscussionCard";
import { SquadWeekRail, useSquadPulse } from "@/components/feed/SquadWeekRail";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState, ErrorCard, Handoff } from "@/components/ui/States";
import { FeedListSkeleton, FeedSkeleton } from "@/components/skeletons/FeedSkeleton";
import { SheetHeading, SwitchTabs, sheetCls } from "@/components/ui/Paper";
import { Button } from "@/components/ui/Button";
import {
  getDiscussions,
  getPlatformPosts,
  getRankedFeed,
  getMyLoggedSolveCount,
  getSquadWeekFeedRows,
  type Discussion,
  type PlatformPost,
  type RankedFeedEvent,
} from "@/lib/data/feed";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { dataErrorMessage } from "@/lib/data/errors";
import { type FeedScope } from "@/lib/feedPolicy";
import { countWeekFeedRows, weekOf } from "@/lib/recap";
import { track } from "@/lib/analytics";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const PAGE_SIZE = 20;

const TABS: { value: FeedScope; label: string }[] = [
  { value: "squad", label: "Squad" },
  { value: "following", label: "Following" },
  { value: "global", label: "Global" },
  { value: "platform", label: "Updates" },
];

// Stable empty values: a fresh [] per render would re-run every memo.
const NO_EVENTS: RankedFeedEvent[] = [];
const NO_WEEK_ROWS: Awaited<ReturnType<typeof getSquadWeekFeedRows>> = [];
const NO_PLATFORM: PlatformPost[] = [];
const NO_DISCUSSIONS: Discussion[] = [];
const NO_CATALOG_ROWS: Awaited<ReturnType<typeof getCatalogBySlugs>> = [];

export default function FeedPage() {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <Feed />
    </Suspense>
  );
}

function Feed() {
  const { user, profile, loading: authLoading } = useAuth();
  const invalidate = useInvalidate();
  const router = useRouter();
  const asked = useSearchParams().get("tab");
  const tab: FeedScope = TABS.find((t) => t.value === asked)?.value ?? "squad";
  const setTab = (t: FeedScope) => router.replace(t === "squad" ? "/feed" : `/feed?tab=${t}`, { scroll: false });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [composerOpen, setComposerOpen] = useState(false);
  const [discussOpen, setDiscussOpen] = useState(false);

  const squadId = profile?.active_squad_id ?? null;
  const pulse = useSquadPulse(squadId);
  const noSquad = tab === "squad" && !squadId;

  // Every read below goes through the client cache (lib/cache/query.tsx): a
  // revisit renders from cache at once and refreshes in the background; the
  // skeleton only shows on the very first load.

  // Feed rows for the active scope. Platform is a separate read (announcements
  // are not activity), so this query is off on that tab and with no squad.
  const feedQuery = useCachedQuery(
    tab !== "platform" && !noSquad ? ["ranked-feed", tab, squadId, 40] : null,
    () => getRankedFeed(tab as Exclude<FeedScope, "platform">, { squadId, limit: 40 }),
    { freshForMs: 10_000 }
  );
  const events = feedQuery.data ?? NO_EVENTS;

  // The rail's week counts always describe the squad's current (recap) week,
  // even while another tab is open. Counted from that week's rows, not from the
  // 40 ranked ones above. Named "ranked-feed" so every feed write refreshes it.
  const weekStart = weekOf(new Date()).weekStart;
  const squadWeekQuery = useCachedQuery(
    squadId ? ["ranked-feed", "squad-week", squadId, weekStart] : null,
    () => getSquadWeekFeedRows(squadId as string, weekStart),
    { freshForMs: 10_000 }
  );

  const platformQuery = useCachedQuery(
    tab === "platform" ? ["platform-posts"] : null,
    getPlatformPosts
  );
  const platform = platformQuery.data ?? NO_PLATFORM;

  const discussionsQuery = useCachedQuery(
    tab !== "platform" && !noSquad ? ["discussions", tab, squadId, 10] : null,
    () => getDiscussions({ scope: tab as Exclude<FeedScope, "platform">, problemSlug: null, squadId, limit: 10 }),
    { freshForMs: 10_000 }
  );
  const discussions = discussionsQuery.data ?? NO_DISCUSSIONS;

  // Catalog facts (number, title, difficulty) for the slugs on screen. Best
  // effort: a failed lookup leaves rows exactly as the event describes them.
  const catalogSlugs = useMemo(
    () => Array.from(new Set(events.map((e) => e.problem_slug).filter((s): s is string => !!s))).sort(),
    [events]
  );
  const catalogQuery = useCachedQuery(
    catalogSlugs.length > 0 ? ["catalog-by-slugs", catalogSlugs.join(",")] : null,
    () => getCatalogBySlugs(catalogSlugs),
    { freshForMs: 10 * 60_000 }
  );
  const catalogRows = catalogQuery.data ?? NO_CATALOG_ROWS;
  const catalog = useMemo(
    () =>
      new Map<string, ProblemMeta>(
        catalogRows.map(
          (r) =>
            [
              r.title_slug,
              {
                title: r.title,
                number: r.question_id ? String(r.question_id) : null,
                difficulty: r.difficulty ?? null,
              },
            ] as const
        )
      ),
    [catalogRows]
  );

  // The Discuss composer needs the caller's logged solve count; read it only
  // while that modal is open and keep it cached for the next opening.
  const solveCountQuery = useCachedQuery(
    discussOpen ? ["my-logged-solve-count"] : null,
    getMyLoggedSolveCount
  );

  const loading =
    tab === "platform"
      ? platformQuery.isLoading
      : noSquad
        ? false
        : feedQuery.isLoading || discussionsQuery.isLoading;

  const activeError = tab === "platform" ? platformQuery.error : feedQuery.error;
  const activeData = tab === "platform" ? platformQuery.data : feedQuery.data;
  const loadError =
    activeError && activeData === undefined
      ? dataErrorMessage(activeError, "Couldn't load the feed.")
      : null;

  const handleRetry = () => {
    void feedQuery.refresh();
    void squadWeekQuery.refresh();
    void platformQuery.refresh();
    void discussionsQuery.refresh();
    void catalogQuery.refresh();
  };

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [tab]);

  // Analytics, not a read: one view event per tab load, including cache hits.
  useEffect(() => {
    if (tab === "platform" || feedQuery.data === undefined) return;
    track("feed_view", { scope: tab, rows: feedQuery.data.length });
  }, [tab, feedQuery.data]);

  const openComposer = () => {
    track("composer_opened", { surface: "feed" });
    setComposerOpen(true);
  };

  const visibleEvents = events.slice(0, visibleCount);
  const stats = useMemo(() => countWeekFeedRows(squadWeekQuery.data ?? NO_WEEK_ROWS), [squadWeekQuery.data]);
  const squadLabel = pulse.name ?? "your squad";

  if (authLoading) return <FeedSkeleton />;

  return (
    <div className="mx-auto max-w-[1040px]">
      {/* The top bar already says Feed. */}
      <h1 className="sr-only">Feed</h1>
      <SwitchTabs label="Whose posts" tabs={TABS} value={tab} onChange={setTab} />

      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        className={`${sheetCls} ${squadId ? "lg:grid lg:grid-cols-[minmax(0,1fr)_300px]" : ""}`}
      >
        <section aria-label="Activity feed" className="min-w-0">
          <div className="flex items-center gap-3 px-4 py-4 sm:px-8">
            <Avatar name={profile?.username ?? "You"} src={profile?.avatar_url} size="md" />
            <button
              type="button"
              onClick={openComposer}
              className="min-h-[44px] min-w-0 flex-1 truncate rounded-md border border-hairline-strong bg-well px-4 text-left text-[15px] text-text-secondary transition-colors hover:text-text-primary"
            >
              Write a post for {tab === "global" || !squadId ? "everyone" : <span className="ph-mask">{squadLabel}</span>}…
            </button>
          </div>

          <div className="border-t border-hairline-strong">
            {loadError && (
              <div className="px-4 py-4 sm:px-8">
                <ErrorCard message={loadError} onRetry={handleRetry} />
              </div>
            )}

            <Handoff loading={loading} skeleton={<FeedListSkeleton />}>
              {loadError ? null : tab === "platform" ? (
                platform.length === 0 ? (
                  <div className="px-4 sm:px-8">
                    <EmptyState
                      heading="No announcements right now"
                      body="Contests, product changes and maintenance notices show up here, nothing else."
                    />
                  </div>
                ) : (
                  <div className="divide-y divide-hairline">
                    {platform.map((p) => (
                      <article key={p.id} className="px-4 py-4 sm:px-8">
                        <h2 className="text-[15px] font-semibold leading-6 text-text-primary">{p.title}</h2>
                        <p className="text-sm leading-5 text-text-secondary">
                          {p.kind}, <span className="tnum">{timeAgo(p.created_at)}</span>
                          {p.pinned && <span className="ml-2 bg-primary-tint px-1 text-text-primary">Pinned</span>}
                        </p>
                        <p className="mt-2 max-w-[62ch] whitespace-pre-wrap text-[15px] leading-6 text-text-primary [overflow-wrap:anywhere]">
                          {p.body_md}
                        </p>
                        {p.href && (
                          <a href={p.href} target="_blank" rel="noopener noreferrer" className={feedActionCls}>
                            Open
                          </a>
                        )}
                      </article>
                    ))}
                  </div>
                )
              ) : noSquad ? (
                <div className="px-4 sm:px-8">
                  <EmptyState
                    heading="Join or start a squad to see your people here"
                    body="Solves, challenges and approaches from your squad show up here on their own."
                    action={
                      <Link href="/squad" className={emptyLink}>
                        Start a squad
                      </Link>
                    }
                  />
                </div>
              ) : events.length === 0 && discussions.length === 0 ? (
                <div className="px-4 sm:px-8">
                  <EmptyState
                    heading={tab === "following" ? "Nothing from people you follow" : "Quiet, for now"}
                    body={
                      tab === "following"
                        ? "Follow people from their profile to see their solves here."
                        : tab === "global"
                          ? "Nothing public yet. A public post needs a question, a pattern, and something for the reader to try."
                          : "Solves and challenges show up here on their own. Start with today's question."
                    }
                    action={
                      <Link href={tab === "following" ? "/leaderboard" : "/home"} className={emptyLink}>
                        {tab === "following" ? "Find people" : "Go to today's question"}
                      </Link>
                    }
                  />
                </div>
              ) : (
                <>
                  <div className="divide-y divide-hairline">
                    {visibleEvents.map((ev) => (
                      <FeedEventCard
                        key={ev.id}
                        ev={ev}
                        meta={ev.problem_slug ? catalog.get(ev.problem_slug) : undefined}
                        viewerId={user?.id ?? null}
                        onChanged={() => void invalidate("ranked-feed", "discussions", "home-squad", "squad-pulse")}
                      />
                    ))}
                  </div>

                  {visibleCount < events.length && (
                    <div className="border-t border-hairline px-4 py-3 sm:px-8">
                      <Button variant="secondary" className="h-11 max-md:w-full" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                        Show older
                      </Button>
                    </div>
                  )}

                  {discussions.length > 0 && (
                    <div className={events.length > 0 ? "border-t border-hairline-strong" : ""}>
                      <div className="px-4 pt-5 sm:px-8">
                        <SheetHeading title="Discussions" />
                      </div>
                      <div className="divide-y divide-hairline">
                        {discussions.slice(0, visibleCount).map((d) => (
                          <DiscussionCard key={d.id} d={d} />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </Handoff>
          </div>
        </section>

        {squadId && <SquadWeekRail squadId={squadId} pulse={pulse} stats={stats} />}
      </div>

      {composerOpen && (
        <FeedComposer
          squadName={pulse.name}
          onClose={() => setComposerOpen(false)}
          onPosted={() => void invalidate("ranked-feed", "discussions", "home-squad", "squad-pulse")}
          onDiscuss={() => {
            setComposerOpen(false);
            setDiscussOpen(true);
          }}
        />
      )}

      {discussOpen && (
        <DiscussComposer
          squadId={squadId}
          forEveryone={tab === "global"}
          solveCount={solveCountQuery.data}
          onClose={() => setDiscussOpen(false)}
          onPosted={() => {
            track("discuss_posted", { visibility: "squad" });
            void invalidate("ranked-feed", "discussions", "home-squad", "squad-pulse");
          }}
        />
      )}
    </div>
  );
}

const emptyLink =
  "inline-flex min-h-[44px] items-center text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline";
