"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Bookmark, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { copyText } from "@/lib/clipboard";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { useSolving } from "@/components/providers/SolvingProvider";
import { ProblemSkeleton } from "@/components/skeletons/ProblemSkeleton";
import { NextBattle } from "@/components/recommend/NextBattle";
import { problemUrl } from "@/components/ui/ProblemLink";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { getPrimersForPatterns } from "@/lib/data/primers";
import { taught } from "@/lib/hints";
import { setProblemStatus, getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import { BattleCard } from "@/components/battle/BattleCard";
import { getProblemTimeline, logProblemEvent } from "@/lib/data/problemEvents";
import { getBattlesForSlug, getBattleSummaryForSlug } from "@/lib/data/battles";
import { getChallengesForSlug } from "@/lib/data/suggestions";
import { toggleBookmark, isBookmarked, getReviewForSlug } from "@/lib/data/review";
import { getApproachesForProblem, createApproach, setApproachVisibility, deleteApproach } from "@/lib/data/approaches";
import { BoundedAssistant } from "@/components/ai/BoundedAssistant";
import { FirstSolvePushPrompt } from "@/components/ui/FirstSolvePushPrompt";
import { dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { HoldButton } from "@/components/ui/HoldButton";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { ErrorCard } from "@/components/ui/States";
import { toast } from "@/components/ui/Toast";
import { SwitchTabs, SheetHeading, ruled, sheetCls, sheetPad } from "@/components/ui/Paper";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import { Crumbs } from "@/components/learn/Crumbs";
import { OverflowMenu, OverflowItem } from "@/components/practice/OverflowMenu";
import { LatestResultCard } from "@/components/practice/LatestResultCard";
import { BattleTimeline } from "@/components/practice/BattleTimeline";
import { SquadOnProblem } from "@/components/practice/SquadOnProblem";
import { OpenChallenges, LearnFirst, OurHelp } from "@/components/practice/ProblemRail";
import { ProblemEvent, Approach, ApproachVisibility, Primer, Battle, Suggestion, TriState } from "@/types/database";
import { applyStatusChange, countTries, hasLeetcodeSolve } from "@/lib/problemStatusEvent";
import { challengeHref } from "@/lib/challengeHref";

type Tab = "tries" | "squad" | "writeup" | "sarathi";
const TABS: Tab[] = ["tries", "squad", "writeup", "sarathi"];

const fieldCls =
  "mt-1 w-full rounded-md border border-hairline bg-well px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:border-hairline-strong focus:outline-hidden";
const labelCls = "text-sm font-medium text-text-secondary";
const selectCls = "h-11 rounded-md border border-hairline-strong bg-well px-2.5 text-sm text-text-primary";
const linkCls =
  "inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";

// Stable empty values: a fresh [] or {} per render would re-run every memo.
const NO_STATUSES: Record<string, TriState> = {};
const NO_TOPICS: string[] = [];
const NO_EVENTS: ProblemEvent[] = [];
const NO_APPROACHES: Approach[] = [];
const NO_PRIMERS: Primer[] = [];
const NO_BATTLES: Battle[] = [];
const NO_CHALLENGES: Suggestion[] = [];

export default function ProblemPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = (params.slug || "").toLowerCase();
  const { user, profile } = useAuth();
  const { startSolving, activeProblem } = useSolving();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const searchParams = useSearchParams();
  const asked = searchParams.get("tab") as Tab | null;
  const tab: Tab = asked && TABS.includes(asked) ? asked : "tries";
  const setTab = (next: Tab) => router.replace(`/practice/${slug}?tab=${next}`, { scroll: false });
  const openTab = (next: Tab) => {
    setTab(next);
    // The tab comes from the address, so scroll to the tabs, which are always there.
    document.getElementById("explain")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const [coreIdea, setCoreIdea] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [visibility, setVisibility] = useState<ApproachVisibility>("private");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [proofCopied, setProofCopied] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [aPattern, setAPattern] = useState("");
  const [aTime, setATime] = useState("");
  const [aSpace, setASpace] = useState("");
  const [aKeyDetail, setAKeyDetail] = useState("");
  const [aEdgeCases, setAEdgeCases] = useState("");
  const [aMistakes, setAMistakes] = useState("");
  const [aCode, setACode] = useState("");

  // Every read below goes through the client cache (lib/cache/query.tsx): a
  // revisit renders from cache at once and refreshes in the background; the
  // skeleton only shows on the very first load.

  // Catalog row for this slug (the compare page reads the same entries).
  const problemQ = useCachedQuery(
    slug ? ["catalog-by-slugs", slug] : null,
    () => getCatalogBySlugs([slug]),
    { freshForMs: 10 * 60_000 }
  );
  // The key holds getCatalogBySlugs' raw rows everywhere it is used.
  const problem = problemQ.data?.[0] ?? null;

  // The solver's statuses across the sheet (shared with the arena's strip).
  const myStatuses = useCachedQuery(
    userId ? ["my-statuses"] : null,
    async () => toStatusMap(await getUserStatusesBySlugs(userId as string))
  );
  const status = (myStatuses.data ?? NO_STATUSES)[slug] ?? "unsolved";

  // Your own revisit story on this problem (the cache scopes it to the user).
  const problemTimelineQ = useCachedQuery(
    userId ? ["problem-timeline", slug] : null,
    () => getProblemTimeline(slug, userId as string)
  );

  // Every visible event on this slug; the squad rail filters to members.
  const slugEventsQ = useCachedQuery(slug ? ["slug-events", slug] : null, () => getProblemTimeline(slug), {
    freshForMs: 10_000,
  });

  // Approaches shared on this problem (compare page reads the same entries).
  const approachesQ = useCachedQuery(["approaches-for-problem", slug], () => getApproachesForProblem(slug), {
    freshForMs: 10_000,
  });

  const topics = problem?.topics ?? NO_TOPICS;
  // Our own hints and lesson for this question; other questions fall back to lessons on their listed topics.
  const help = taught(slug);
  const patterns: [string, string][] = help
    ? [[help.title, help.hints.split("#")[0]]]
    : topics.slice(0, 2).map((t) => [t, `/patterns/${encodeURIComponent(t)}`]);
  // Primer content is catalog-like: rarely rewritten, so refresh rarely.
  const primersQ = useCachedQuery(
    !help && topics.length > 0 ? ["pattern-primers", topics.join("|")] : null,
    () => getPrimersForPatterns(topics),
    { freshForMs: 10 * 60_000 }
  );

  const battlesQ = useCachedQuery(
    userId ? ["battles-for-slug", slug, 5] : null,
    () => getBattlesForSlug(slug, 5)
  );

  // The list above is capped at 5 rows, so attempts and best come from here.
  const summaryQ = useCachedQuery(
    userId ? ["battle-summary-for-slug", slug] : null,
    () => getBattleSummaryForSlug(slug)
  );

  const challengesQ = useCachedQuery(
    userId ? ["challenges-for-slug", slug] : null,
    () => getChallengesForSlug(slug),
    { freshForMs: 10_000 }
  );

  const bookmarkedQ = useCachedQuery(
    userId ? ["is-bookmarked", slug] : null,
    () => isBookmarked(slug)
  );

  const reviewQ = useCachedQuery(
    userId ? ["review-for-slug", slug] : null,
    () => getReviewForSlug(slug)
  );

  const timeline = problemTimelineQ.data ?? NO_EVENTS;
  const slugEvents = slugEventsQ.data ?? NO_EVENTS;
  const approaches = approachesQ.data ?? NO_APPROACHES;
  const primers = primersQ.data ?? NO_PRIMERS;
  const battles = battlesQ.data ?? NO_BATTLES;
  const challenges = challengesQ.data ?? NO_CHALLENGES;
  const bookmarked = bookmarkedQ.data ?? false;
  const review = reviewQ.data ?? null;

  // The four reads the old loader could fail hard on still gate the page:
  // skeleton until they first arrive, error card only while nothing is cached.
  const loading =
    problemQ.isLoading || myStatuses.isLoading || problemTimelineQ.isLoading || slugEventsQ.isLoading;
  const loadError =
    (problemQ.error && problemQ.data === undefined) ||
    (myStatuses.error && myStatuses.data === undefined) ||
    (problemTimelineQ.error && problemTimelineQ.data === undefined) ||
    (slugEventsQ.error && slugEventsQ.data === undefined)
      ? "Couldn't load this question."
      : null;
  const handleRetryLoad = () => {
    void problemQ.refresh();
    void myStatuses.refresh();
    void problemTimelineQ.refresh();
    void slugEventsQ.refresh();
    void primersQ.refresh();
  };

  // Battle cards and the compare page link here with #explain: land on the
  // write-up tab instead of a dead anchor.
  useEffect(() => {
    if (loading || typeof window === "undefined" || window.location.hash !== "#explain") return;
    router.replace(`/practice/${slug}?tab=writeup`, { scroll: false });
    requestAnimationFrame(() =>
      document.getElementById("explain")?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  }, [loading, router, slug]);

  const handleStatus = async (next: TriState) => {
    if (!user) return;
    const prev = status;
    // Optimistic in place: the cached status map feeds this page and the arena.
    void myStatuses.setData((current) => applyStatusChange(current ?? {}, slug, next));
    const ok = await setProblemStatus(user.id, slug, next);
    if (!ok) {
      void myStatuses.setData((current) => applyStatusChange(current ?? {}, slug, prev));
      toast("Couldn't save that. Try again.");
      return;
    }
    if (next === "solved" || next === "attempted") {
      const kind = next === "solved" && prev === "solved" ? "revisited" : next;
      logProblemEvent({ problemSlug: slug, kind }).catch(() => {});
      if (kind === "revisited") track("revisit_done", { problem_slug: slug, via: "problem" });
      window.dispatchEvent(new CustomEvent("problem-status-changed", { detail: { slug, status: next } }));
      // The logged event lands in the timelines, and a solve clears review rows.
      void problemTimelineQ.refresh();
      void slugEventsQ.refresh();
      void reviewQ.refresh();
      // The home rail's review count reads the queue too.
      void invalidate("open-reviews");
    }
  };

  const handleSaveApproach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !coreIdea.trim()) return;
    if (visibility === "squad" && !profile?.active_squad_id) {
      setFormError("Join a squad first to share with your squad.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await createApproach({
        problemSlug: slug,
        coreIdea,
        pattern: aPattern,
        complexityTime: aTime,
        complexitySpace: aSpace,
        keyDetail: aKeyDetail,
        edgeCases: aEdgeCases,
        mistakes: aMistakes,
        code: aCode,
        visibility,
        squadId: profile?.active_squad_id ?? null,
      });
      track("approach_written", { problem_slug: slug, visibility });
      logProblemEvent({ problemSlug: slug, kind: "explained" }).catch(() => {});
      setCoreIdea("");
      setAPattern("");
      setATime("");
      setASpace("");
      setAKeyDetail("");
      setAEdgeCases("");
      setAMistakes("");
      setACode("");
      setExpanded(false);
      setVisibility("private");
      // The new approach joins the shared list (the compare page reads it too)
      // and logs an "explained" event into the timelines.
      void invalidate("approaches-for-problem", "slug-events", "problem-timeline");
      openTab("squad");
      toast("Write-up saved.");
    } catch (err) {
      setFormError(dataErrorMessage(err, "Couldn't save your write-up."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ProblemSkeleton />;
  if (loadError) {
    return (
      <div className="mx-auto max-w-[1040px]">
        <ErrorCard message={loadError} onRetry={handleRetryLoad} />
      </div>
    );
  }

  const title = problem?.title ?? slug.split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");
  // Whole-history numbers; until they load (or if the read fails) fall back to
  // the newest-5 list so the page still shows something.
  const solvedBattles = battles.filter((b) => b.outcome === "solved" && b.duration_sec != null);
  const sortedSolved = solvedBattles.map((b) => b.duration_sec as number).sort((a, b) => a - b);
  const summary = summaryQ.data;
  const tries = countTries(summary?.attempts ?? battles.length, timeline);
  const bestSec = summary ? summary.bestSec : (sortedSolved[0] ?? null);
  const prevSec = summary ? summary.prevSec : (sortedSolved[1] ?? null);
  const latest = battles[0] ?? null;
  // Verified only on real evidence: a LeetCode-matched battle or a synced solve
  // event. A hand-marked solve with no battles stays self-reported.
  const verified = latest?.evidence === "leetcode" || hasLeetcodeSolve(timeline);
  const squadApproaches = approaches.filter((a) => a.user_id !== user?.id);
  const revisits = timeline.filter((ev) => ev.kind === "revisited").length;

  // A question missing from the catalog still starts; only its details are guesses.
  const startBattle = () =>
    startSolving({
      id: problem?.question_id || slug,
      title,
      slug,
      difficulty: problem?.difficulty || "Medium",
      category: help?.title ?? problem?.topics?.[0] ?? "General",
    });

  const stats = [
    tries > 0 ? `${tries} ${tries === 1 ? "try" : "tries"}` : null,
    revisits > 0 ? `solved again ${revisits} ${revisits === 1 ? "time" : "times"}` : null,
  ].filter((s): s is string => Boolean(s));

  const overflow: OverflowItem[] = [
    ...(user && status !== "solved" ? [{ label: "Mark solved", onSelect: () => handleStatus("solved") }] : []),
    ...(user && status !== "attempted" && status !== "solved"
      ? [{ label: "Mark attempted", onSelect: () => handleStatus("attempted") }]
      : []),
  ];

  const tabs: { value: Tab; label: string; hint: string }[] = [
    { value: "tries", label: "Your tries", hint: tries > 0 ? `${tries} so far` : "None yet" },
    {
      value: "squad",
      label: "Squad",
      hint: `${approaches.length} ${approaches.length === 1 ? "write-up" : "write-ups"}`,
    },
    { value: "writeup", label: "Write-up", hint: "How you solved it" },
    { value: "sarathi", label: "Sarathi", hint: "Help with your work" },
  ];
  const hasSide = Boolean(review) || challenges.length > 0 || primers.length > 0 || help !== null;

  const tools = (
    <>
      <button
        type="button"
        onClick={async () => {
          const next = await toggleBookmark(slug);
          void bookmarkedQ.setData(() => next);
          // Bookmarks queue on the home rail; refresh its review list.
          void invalidate("open-reviews");
        }}
        aria-pressed={bookmarked}
        className="inline-flex h-11 items-center gap-1.5 rounded-md border border-hairline-strong px-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-raised"
      >
        <Bookmark className="h-4 w-4" strokeWidth={1.75} fill={bookmarked ? "currentColor" : "none"} aria-hidden />
        {bookmarked ? "Saved to revise" : "Save to revise"}
      </button>
      <OverflowMenu items={overflow} label="More question actions" />
    </>
  );

  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-5">
      <header className="flex flex-col gap-1">
        <Crumbs
          trail={[
            ["Practice", "/practice"],
            ...patterns.slice(0, 1),
          ]}
        />
        <h1 className="break-words font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]/[40px]">
          {title}
        </h1>
        {problem && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
            <DifficultyBadgeNew difficulty={problem.difficulty} />
            {patterns.map(([label, href]) => (
              <PatternChip key={label} label={label} href={href} />
            ))}
            <span className="tnum">LeetCode number {problem.question_id}</span>
          </p>
        )}
      </header>

      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">
        <div className={cn(hasSide && "lg:grid lg:grid-cols-[minmax(0,1fr)_320px]")}>
          <LatestResultCard
            latest={latest}
            status={status}
            bestSec={bestSec}
            prevSec={prevSec}
            verified={verified}
            tries={tries}
            stats={stats}
            copied={proofCopied}
            running={activeProblem?.slug === slug}
            leetcodeHref={problemUrl(slug)}
            tools={tools}
            onStart={startBattle}
            onExplain={() => openTab("writeup")}
            onChallenge={() =>
              router.push(challengeHref({ slug, title, difficulty: problem?.difficulty, sec: latest?.outcome === "solved" ? latest.duration_sec : null }))
            }
            onCompare={() => router.push(`/practice/${slug}/compare`)}
            onShare={async () => {
              if (await copyText(`${window.location.origin}/practice/${slug}`)) {
                setProofCopied(true);
                setTimeout(() => setProofCopied(false), 2000);
              }
            }}
            onHint={() => router.push(help?.hints ?? "/stuck")}
          />
          {hasSide && (
            <aside className="flex min-w-0 flex-col gap-8 rounded-b-lg border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 md:py-8 lg:rounded-bl-none lg:rounded-tr-lg lg:border-l lg:border-t-0 lg:px-7">
              {review && (
                <Link href="/practice" className="group block">
                  <span className="block text-[15px] font-semibold leading-6 text-text-primary underline-offset-[3px] group-hover:underline">
                    Due for another go
                  </span>
                  <span className="block text-sm text-text-secondary">
                    Reason: {review.reason.replace("_", " ")}. Open your practice list.
                  </span>
                </Link>
              )}
              <OpenChallenges challenges={challenges} userId={user?.id ?? null} />
              {help ? <OurHelp help={help} /> : <LearnFirst primers={primers} />}
            </aside>
          )}
        </div>
      </div>

      {/* Contextual push prompt: once, after a solve, wired to the bell flow. */}
      {user && status === "solved" && <FirstSolvePushPrompt />}

      <div id="explain" className="scroll-mt-24">
        <SwitchTabs label="About this question" tabs={tabs} value={tab} onChange={setTab} />
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={cn(sheetCls, sheetPad)}>
          {tab === "tries" && (
            <div className="flex flex-col gap-4">
              <SheetHeading title="Your tries" />
              <BattleTimeline battles={battles} timeline={timeline} />
              {user &&
                battles
                  .filter((b) => b.outcome === "solved" || b.outcome === "failed")
                  .slice(0, 1)
                  .map((b) => <BattleCard key={b.id} battleId={b.id} onCompareAvailable={squadApproaches.length > 0} />)}
            </div>
          )}

          {tab === "squad" && (
            <div className="flex flex-col gap-10">
              <SquadOnProblem
                slug={slug}
                userId={user?.id ?? null}
                username={profile?.username ?? null}
                selfStatus={status}
                selfBestSec={bestSec}
                selfVerified={verified}
                events={slugEvents}
              />
              <section aria-label="Squad write-ups" className="flex flex-col gap-3">
                <SheetHeading
                  title="How people solved it"
                  aside={
                    squadApproaches.length > 0 ? (
                      <Link href={`/practice/${slug}/compare`} className={linkCls}>
                        Compare side by side
                      </Link>
                    ) : undefined
                  }
                />
                {approaches.length === 0 ? (
                  <p className="text-[15px] leading-6 text-text-secondary">
                    Nobody has shared a write-up yet. When someone in your squad does, it shows up here.
                  </p>
                ) : (
                  <div className={ruled}>
                    {approaches.map((a) => (
                      <article key={a.id} className="flex flex-col gap-2 py-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                          <h3 className="min-w-0 text-[15px] font-semibold leading-6 text-text-primary">
                            <PersonLink username={a.user_id === user?.id ? null : a.author?.username} className={cn(tallName, "flex")}>
                              <span className="truncate">{a.user_id === user?.id ? "You" : a.author?.username || "Member"}</span>
                            </PersonLink>
                          </h3>
                          <span className="text-sm text-text-secondary">
                            {a.visibility === "private"
                              ? "Only you can read this"
                              : a.visibility === "squad"
                                ? "Shared with the squad"
                                : "Public"}
                          </span>
                        </div>
                        <p className="max-w-[68ch] break-words text-[15px] leading-6 text-text-primary">{a.core_idea}</p>
                        {(a.complexity_time || a.complexity_space) && (
                          <p className="text-sm text-text-secondary">
                            Time {a.complexity_time || "?"}, space {a.complexity_space || "?"}
                          </p>
                        )}
                        {a.code &&
                          (revealed[a.id] ? (
                            <pre className="overflow-x-auto rounded-md bg-well p-4 font-mono text-sm leading-[22px] text-text-primary">
                              {a.code}
                            </pre>
                          ) : (
                            <p className="text-sm text-text-secondary">
                              Code is hidden until you ask for it.{" "}
                              <button
                                type="button"
                                className={linkCls}
                                onClick={() => setRevealed((r) => ({ ...r, [a.id]: true }))}
                              >
                                Show the code
                              </button>
                            </p>
                          ))}
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                          <Link href={`/approach/${a.id}`} className={linkCls}>
                            Read it all
                          </Link>
                          <button
                            type="button"
                            className={linkCls}
                            onClick={async () => {
                              if (await copyText(a.core_idea)) {
                                setCopiedId(a.id);
                                setTimeout(() => setCopiedId(null), 2000);
                              }
                            }}
                          >
                            {copiedId === a.id ? "Copied" : "Copy the idea"}
                          </button>
                          {a.user_id === user?.id && (
                            <>
                              <select
                                value={a.visibility}
                                onChange={async (e) => {
                                  const v = e.target.value as ApproachVisibility;
                                  if (v === "squad" && !profile?.active_squad_id) return;
                                  await setApproachVisibility(a.id, v, profile?.active_squad_id ?? null);
                                  void approachesQ.refresh();
                                }}
                                className={selectCls}
                                title="Sharing is intentional and reversible"
                                aria-label="Who can read this write-up"
                              >
                                <option value="private">Private</option>
                                <option value="squad">Squad</option>
                                <option value="public">Public</option>
                              </select>
                              <HoldButton
                                ask="Delete this write-up?"
                                done="Write-up deleted."
                                onHeld={async () => {
                                  await deleteApproach(a.id);
                                  // Deleted approaches vanish from every read of this list.
                                  await invalidate("approaches-for-problem");
                                }}
                                className="-mr-3 ml-auto"
                              />
                            </>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {tab === "writeup" &&
            (user && status === "solved" ? (
              <form id="approach-form" onSubmit={handleSaveApproach} className="flex max-w-[68ch] flex-col gap-4">
                <SheetHeading
                  title="How you solved it"
                  note="Only you can read it unless you choose to share it."
                />
                {formError && (
                  <p role="alert" className="text-[15px] leading-6 text-error">
                    {formError}
                  </p>
                )}
                <label className="block">
                  <span className={labelCls}>The main idea</span>
                  <textarea
                    value={coreIdea}
                    onChange={(e) => setCoreIdea(e.target.value)}
                    rows={4}
                    maxLength={5000}
                    placeholder="In two sentences, what made it work?"
                    className={cn(fieldCls, "p-3 leading-6")}
                  />
                </label>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                  className={cn(linkCls, "gap-1 self-start text-left")}
                >
                  <ChevronRight
                    className={cn("h-4 w-4 shrink-0 transition-transform", expanded && "rotate-90")}
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  {expanded ? "Fewer details" : "Add time, space, edge cases, mistakes or code"}
                </button>
                {expanded && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className={labelCls}>Pattern</span>
                      <input value={aPattern} onChange={(e) => setAPattern(e.target.value)} maxLength={80} placeholder="e.g. Two pointers" className={fieldCls} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Time</span>
                      <input value={aTime} onChange={(e) => setATime(e.target.value)} maxLength={40} placeholder="e.g. O(n)" className={fieldCls} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Space</span>
                      <input value={aSpace} onChange={(e) => setASpace(e.target.value)} maxLength={40} placeholder="e.g. O(1)" className={fieldCls} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Key detail</span>
                      <input value={aKeyDetail} onChange={(e) => setAKeyDetail(e.target.value)} maxLength={500} placeholder="The one thing that makes it work" className={fieldCls} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Edge cases</span>
                      <input value={aEdgeCases} onChange={(e) => setAEdgeCases(e.target.value)} maxLength={1000} placeholder="Empty input, duplicates, one item" className={fieldCls} />
                    </label>
                    <label className="block">
                      <span className={labelCls}>Mistakes</span>
                      <input value={aMistakes} onChange={(e) => setAMistakes(e.target.value)} maxLength={1000} placeholder="What you got wrong first" className={fieldCls} />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className={labelCls}>Code</span>
                      <textarea value={aCode} onChange={(e) => setACode(e.target.value)} rows={4} maxLength={20000} placeholder="Your final solution." className={cn(fieldCls, "p-3 font-mono leading-[22px]")} />
                    </label>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as ApproachVisibility)}
                    aria-label="Who can read this write-up"
                    className={selectCls}
                  >
                    <option value="private">Private</option>
                    <option value="squad">Squad</option>
                    <option value="public">Public</option>
                  </select>
                  <Button variant="secondary" className="h-11" loading={saving} disabled={!coreIdea.trim()}>
                    Save your write-up
                  </Button>
                </div>
              </form>
            ) : (
              <SheetHeading title="How you solved it" note="Solve it first. Then you can write down how you did it." />
            ))}

          {tab === "sarathi" && (
            <div className="flex max-w-[68ch] flex-col gap-4">
              <SheetHeading title="Sarathi" note="Sarathi looks at your own work and never gives you code." />
              <div className="divide-y divide-hairline">
                {user && status === "solved" ? (
                  <>
                    <BoundedAssistant
                      feature="explain-back"
                      squadId={profile?.active_squad_id ?? null}
                      problemSlug={slug}
                      problemTitle={problem?.title ?? null}
                      input={coreIdea}
                    />
                    <BoundedAssistant
                      feature="interview-sim"
                      squadId={profile?.active_squad_id ?? null}
                      problemSlug={slug}
                      problemTitle={problem?.title ?? null}
                      input={coreIdea}
                    />
                  </>
                ) : null}
                {user && status === "attempted" ? (
                  <BoundedAssistant
                    feature="explain-mistake"
                    squadId={profile?.active_squad_id ?? null}
                    problemSlug={slug}
                    problemTitle={problem?.title ?? null}
                  />
                ) : null}
                {(!user || status === "unsolved") && (
                  <p className="text-[15px] leading-6 text-text-primary">
                    Try the question first. Then come back and Sarathi will respond to what you did.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <NextBattle surface="problem" />
    </div>
  );
}
