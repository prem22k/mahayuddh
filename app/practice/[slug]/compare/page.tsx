"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getApproachesForProblem } from "@/lib/data/approaches";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { getOwnProblemTimeline, getProblemTimeline } from "@/lib/data/problemEvents";
import { getSquadProfiles } from "@/lib/data/profiles";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { daysBetween, formatDuration, relativeDays } from "@/lib/format";
import {
  buildComparison,
  isComparable,
  differences,
  TECHNIQUE_LABEL,
  CompareRow,
} from "@/lib/approachCompare";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSolving } from "@/components/providers/SolvingProvider";
import { ErrorCard } from "@/components/ui/States";
import { CompareSkeleton } from "@/components/skeletons/CompareSkeleton";
import { Button } from "@/components/ui/Button";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { Crumbs } from "@/components/learn/Crumbs";
import { ruled, sheetPad } from "@/components/ui/Paper";
import { problemUrl } from "@/components/ui/ProblemLink";
import { SendChallengeModal } from "@/components/modals/SendChallengeModal";
import type { Approach, Difficulty, ProblemEvent, Profile } from "@/types/database";

const SOLVE_KINDS = new Set(["solved", "revisited", "challenge_completed"]);

// Stable empty values: a fresh [] per render would re-run every memo.
const NO_APPROACHES: Approach[] = [];
const NO_EVENTS: ProblemEvent[] = [];
const NO_PROFILES: Profile[] = [];

/** Measured facts about an author's own solves of this problem (public event log). */
interface AuthorStat {
  bestSec: number | null;
  verified: boolean;
  lastSolvedAt: string | null;
}

function authorStats(events: ProblemEvent[]): Map<string, AuthorStat> {
  const out = new Map<string, AuthorStat>();
  for (const ev of events) {
    if (!SOLVE_KINDS.has(ev.kind)) continue;
    const cur = out.get(ev.user_id) ?? { bestSec: null, verified: false, lastSolvedAt: null };
    if (typeof ev.duration_sec === "number" && Number.isFinite(ev.duration_sec)) {
      cur.bestSec = cur.bestSec == null ? ev.duration_sec : Math.min(cur.bestSec, ev.duration_sec);
    }
    if ((ev.metadata as { source?: string })?.source === "leetcode") cur.verified = true;
    if (!cur.lastSolvedAt || ev.created_at > cur.lastSolvedAt) cur.lastSolvedAt = ev.created_at;
    out.set(ev.user_id, cur);
  }
  return out;
}

function authorName(a: Approach): string {
  return a.author?.username ?? a.author_profile?.username ?? "member";
}

/**
 * Approach comparison (06): a table of times, then your write-up beside a squad
 * member's, code hidden until you ask. No winners, no scores: differences only.
 */
export default function ComparePage() {
  const params = useParams<{ slug: string }>();
  const slug = (params.slug ?? "").toLowerCase();
  const { user } = useAuth();
  const { startSolving } = useSolving();
  const invalidate = useInvalidate();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const otherRef = useRef<HTMLDivElement>(null);

  // Every read below goes through the client cache (lib/cache/query.tsx): a
  // revisit renders from cache at once and refreshes in the background; the
  // skeleton only shows on the very first load.

  // Catalog row for the header chips (shared with the problem page).
  const catalogQ = useCachedQuery(
    slug ? ["catalog-by-slugs", slug] : null,
    () => getCatalogBySlugs([slug]),
    { freshForMs: 10 * 60_000 }
  );
  // The key holds getCatalogBySlugs' raw rows everywhere it is used.
  const problem = catalogQ.data?.[0] ?? null;

  // Squad approaches on this problem (shared with the problem page).
  const approachesQ = useCachedQuery(
    slug ? ["approaches-for-problem", slug] : null,
    () => getApproachesForProblem(slug),
    { freshForMs: 10_000 }
  );
  const approaches = approachesQ.data ?? NO_APPROACHES;

  // Have you attempted this problem yourself? (newest own event)
  const ownTimelineQ = useCachedQuery(
    slug ? ["own-problem-timeline", slug, 1] : null,
    () => getOwnProblemTimeline(slug, 1).catch(() => [] as ProblemEvent[])
  );
  const attempted = ownTimelineQ.data !== undefined ? ownTimelineQ.data.length > 0 : true;

  // Every visible event on this slug for the measured solve times.
  const slugEventsQ = useCachedQuery(
    slug ? ["slug-events", slug] : null,
    () => getProblemTimeline(slug).catch(() => [] as ProblemEvent[]),
    { freshForMs: 10_000 }
  );
  const slugEvents = slugEventsQ.data ?? NO_EVENTS;

  // The modal's recipient picker needs full profiles.
  const profilesQ = useCachedQuery(["squad-profiles"], () => getSquadProfiles());
  const profiles = profilesQ.data ?? NO_PROFILES;

  // Challenge-to-rematch modal state. The target is the first squad mate with
  // a visible approach; their best measured duration prefills "beat my time".
  // When nothing is measurable, the modal opens with the problem only.
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeTargetId, setChallengeTargetId] = useState<string | undefined>(undefined);
  const [challengeBeatSec, setChallengeBeatSec] = useState<number | null>(null);
  const [challengeBusy, setChallengeBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // The old loader logged this once per view after its rows arrived; the cache
  // serves the rows again on a revisit, so log once per view here too.
  const trackedSlugRef = useRef<string | null>(null);
  useEffect(() => {
    if (trackedSlugRef.current === slug) return;
    const rows = approachesQ.data;
    if (!rows) return;
    trackedSlugRef.current = slug;
    if (rows.length >= 2) {
      track("compare_viewed", { problem_slug: slug, count: rows.length });
    }
  }, [slug, approachesQ.data]);

  const loading =
    catalogQ.isLoading || approachesQ.isLoading || ownTimelineQ.isLoading || slugEventsQ.isLoading;
  const loadError =
    approachesQ.error && approachesQ.data === undefined
      ? dataErrorMessage(approachesQ.error, "Couldn't load the write-ups.")
      : null;
  const handleRetryLoad = () => {
    void catalogQ.refresh();
    void approachesQ.refresh();
    void ownTimelineQ.refresh();
    void slugEventsQ.refresh();
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  if (loading) return <CompareSkeleton />;

  if (loadError) {
    return (
      <div className="mx-auto max-w-[1040px]">
        <ErrorCard message={loadError} onRetry={handleRetryLoad} />
      </div>
    );
  }

  const title = problem?.title ?? slug;
  const topic = problem?.topics?.[0];
  const comparison = buildComparison(approaches);
  const allRows = comparison.groups.flatMap((g) => g.rows);
  const diffs = crossGroupDifferences(allRows);
  // Yours on the left (or the first one), a squad member's on the right.
  const left = allRows.find((r) => r.approach.user_id === user?.id) ?? allRows[0] ?? null;
  const others = allRows.filter((r) => r !== left);
  const right = others.find((r) => r.approach.id === selectedId) ?? others[0] ?? null;
  const stats = authorStats(slugEvents);

  const startBattle = () => {
    startSolving({
      id: problem?.question_id || slug,
      title: problem?.title || slug,
      slug,
      difficulty: problem?.difficulty || "Medium",
      category: problem?.topics?.[0] || "Practice",
    });
  };

  const difficulty: Difficulty = problem?.difficulty || "Medium";

  // The rematch target is the first squad mate with a visible approach — the
  // person whose thinking you just read. Their best measured duration on this
  // problem prefills the time to beat; when nothing is measurable the modal
  // opens with the problem only.
  const firstMate = allRows.find((r) => r.approach.user_id !== user?.id) ?? null;
  const openRematch = async () => {
    const target = firstMate;
    const targetId = target?.approach.user_id;
    if (!targetId) {
      setChallengeTargetId(undefined);
      setChallengeBeatSec(null);
      setChallengeOpen(true);
      return;
    }
    setChallengeBusy(true);
    try {
      const timeline = await getProblemTimeline(slug, targetId).catch(() => []);
      const secs = timeline
        .map((t) => t.duration_sec)
        .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
      setChallengeTargetId(targetId);
      setChallengeBeatSec(secs.length > 0 ? Math.min(...secs) : null);
      setChallengeOpen(true);
    } finally {
      setChallengeBusy(false);
    }
  };

  // The modal's recipient picker needs full profiles. If the target is
  // missing from the squad list (stale membership, RLS), append the name the
  // approach already showed so the prefill still points at them.
  const rematchTarget =
    allRows.find((r) => r.approach.user_id === challengeTargetId)?.approach ?? null;
  const rematchTargetName =
    rematchTarget?.author?.username ?? rematchTarget?.author_profile?.username ?? null;
  const modalProfiles: Profile[] =
    challengeTargetId && !profiles.some((p) => p.id === challengeTargetId) && rematchTarget
      ? [
          ...profiles,
          {
            id: challengeTargetId,
            username: rematchTargetName ?? "member",
            leetcode_username: null,
            leetcode_verified_at: null,
            avatar_url: null,
            active_squad_id: null,
            contest_rating: null,
            global_rank: null,
            streak: 0,
            total_easy: 0,
            total_medium: 0,
            total_hard: 0,
            contest_attended: 0,
            contest_global_rank: null,
            contest_top_percentage: null,
            last_synced_at: null,
            leetcode_session_encrypted: null,
            leetcode_session_synced_at: null,
            created_at: new Date().toISOString(),
          } as Profile,
        ]
      : profiles;

  const handleChallengeSent = () => {
    setChallengeOpen(false);
    setToast("Challenge sent.");
    // A sent challenge surfaces on the problem page and in the challenges count.
    void invalidate("challenges-for-slug", "incoming-suggestion-count", "first-incoming-challenge");
  };

  const firstMateName = firstMate ? authorName(firstMate.approach) : null;
  const rematchLabel =
    firstMateName && firstMateName !== "member"
      ? `Challenge ${firstMateName}`
      : "Send a challenge";

  const cardStat = (row: CompareRow) => {
    const s = stats.get(row.approach.user_id) ?? null;
    const caption = s?.lastSolvedAt
      ? `Solved ${relativeDays(daysBetween(s.lastSolvedAt))}`
      : `Shared ${relativeDays(daysBetween(row.approach.created_at))}`;
    return { bestSec: s?.bestSec ?? null, verified: s?.verified ?? false, caption };
  };

  const show = (id: string) => {
    setSelectedId(id);
    // On a phone the two write-ups stack, so bring the chosen one into view.
    requestAnimationFrame(() => otherRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const nameOf = (row: CompareRow) => (row.approach.user_id === user?.id ? "You" : authorName(row.approach));

  return (
    <div className="mx-auto flex max-w-[1040px] flex-col gap-5">
      <header className="flex flex-col gap-1">
        <Crumbs
          trail={[
            ["Practice", "/practice"],
            [title, `/practice/${slug}`],
          ]}
        />
        <h1 className="break-words font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]/[40px]">
          How your squad solved {title}
        </h1>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
          {comparison.total > 0 && (
            <span className="tnum">
              {comparison.total} {comparison.total === 1 ? "write-up" : "write-ups"}, {comparison.techniqueCount}{" "}
              {comparison.techniqueCount === 1 ? "technique" : "different techniques"}
            </span>
          )}
          {problem && <DifficultyBadgeNew difficulty={problem.difficulty} />}
          {topic && <PatternChip label={topic} href={`/patterns/${encodeURIComponent(topic)}`} />}
          <a href={problemUrl(slug)} target="_blank" rel="noopener noreferrer" className={linkCls}>
            Open on LeetCode
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </a>
        </p>
      </header>

      <div className="overflow-hidden rounded-lg border border-hairline-strong bg-surface shadow-lifted">
        {!attempted && (
          <div className="flex flex-col gap-3 border-b border-hairline-strong bg-surface-raised px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="text-[15px] font-semibold leading-6 text-text-primary">You haven&apos;t tried this one yet.</p>
              <p className="text-sm text-text-secondary">
                You can read your squad&apos;s write-ups any time. Trying it first makes them easier to learn from.
              </p>
            </div>
            <Button variant="secondary" onClick={startBattle} className="h-11 shrink-0">
              Try it first
            </Button>
          </div>
        )}

        {!isComparable(comparison.total) ? (
          <div className={sheetPad}>
            {comparison.total === 0 ? (
              <>
                <h2 className="type-title text-text-primary">Nobody in your squad has shared a write-up yet</h2>
                <p className="mt-1 max-w-[56ch] text-[15px] leading-6 text-text-secondary">
                  Yours could be the first. A write-up shows here when its author shares it with the squad or makes it public.
                </p>
                <Link href={`/practice/${slug}?tab=writeup`} className={cn(goldLink, "mt-4")}>
                  Write how you solved it
                </Link>
              </>
            ) : (
              <SingleApproach row={allRows[0]} mine={allRows[0]?.approach.user_id === user?.id} slug={slug} />
            )}
          </div>
        ) : (
          <>
            <section aria-label="Times" className={sheetPad}>
              <h2 className="type-title text-text-primary">Times</h2>
              <table className="mt-3 w-full table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-hairline text-sm text-text-secondary">
                    <th scope="col" className="py-2 font-medium">Person</th>
                    <th scope="col" className="hidden py-2 font-medium md:table-cell">Technique</th>
                    <th scope="col" className="hidden w-40 py-2 font-medium md:table-cell">Time complexity</th>
                    <th scope="col" className="hidden w-40 py-2 font-medium md:table-cell">Space complexity</th>
                    <th scope="col" className="w-24 py-2 pr-2 text-right font-medium">Solved in</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline border-b border-hairline">
                  {allRows.map((row) => {
                    const stat = cardStat(row);
                    const mine = row.approach.user_id === user?.id;
                    const shown = row === left || row === right;
                    return (
                      <tr key={row.approach.id} className={cn(mine && "bg-primary-tint")}>
                        <th scope="row" className="py-2 pl-2 pr-2 font-normal">
                          {shown ? (
                            <span className="block truncate text-[15px] font-semibold leading-6 text-text-primary">
                              {nameOf(row)}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => show(row.approach.id)}
                              className="block min-h-[44px] max-w-full truncate text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
                              aria-label={`Show ${nameOf(row)}'s write-up`}
                            >
                              {nameOf(row)}
                            </button>
                          )}
                          <span className="block text-sm text-text-secondary">
                            {stat.caption}
                            {stat.verified && <span className="text-verified">, verified</span>}
                          </span>
                        </th>
                        <td className="hidden py-2 text-sm text-text-secondary md:table-cell">
                          {TECHNIQUE_LABEL[row.technique]}
                        </td>
                        <td className="hidden py-2 text-sm text-text-primary md:table-cell">{row.time ?? "-"}</td>
                        <td className="hidden py-2 text-sm text-text-primary md:table-cell">{row.space ?? "-"}</td>
                        <td className="py-2 pr-2 text-right text-[15px] font-semibold text-text-primary tnum">
                          {formatDuration(stat.bestSec) ?? "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {others.length > 1 && (
                <p className="mt-2 text-sm text-text-secondary">Pick a name to see that write-up.</p>
              )}
              {diffs.length > 0 && (
                <>
                  <h2 className="type-title mt-8 text-text-primary">Where they differ</h2>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-6 text-text-secondary">
                    {diffs.slice(0, 3).map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <div className="grid border-t border-hairline-strong md:grid-cols-2">
              {left && (
                <ApproachColumn key={left.approach.id} row={left} name={nameOf(left)} attempted={attempted} />
              )}
              {right && (
                <div
                  ref={otherRef}
                  className="min-w-0 border-t border-hairline-strong bg-surface-raised md:border-l md:border-t-0"
                >
                  <ApproachColumn key={right.approach.id} row={right} name={nameOf(right)} attempted={attempted} />
                </div>
              )}
            </div>

            <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-hairline-strong px-4 py-5 sm:px-8">
              <Button onClick={() => void openRematch()} loading={challengeBusy} className="h-11 max-sm:w-full">
                {rematchLabel}
              </Button>
              <Link href={`/practice/${slug}`} className={linkCls}>
                Back to the question
              </Link>
            </footer>
          </>
        )}
      </div>
      {challengeOpen && (
        <SendChallengeModal
          profiles={modalProfiles}
          initialTo={challengeTargetId}
          initialProblem={{ slug, title, difficulty }}
          initialBeatSec={challengeBeatSec}
          onClose={() => setChallengeOpen(false)}
          onSent={handleChallengeSent}
        />
      )}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-hairline-strong bg-surface px-4 py-3 text-sm font-medium text-text-primary shadow-lifted"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

const linkCls =
  "inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";
const goldLink =
  "inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover";

/** Unique, neutral differences across the whole set. */
function crossGroupDifferences(rows: CompareRow[]): string[] {
  const out = new Set<string>();
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      for (const d of differences(rows[i], rows[j])) out.add(d);
    }
  }
  return Array.from(out).slice(0, 8);
}

/** One shared approach: nothing to compare yet, so say so and point at the next step. */
function SingleApproach({ row, mine, slug }: { row: CompareRow | undefined; mine: boolean; slug: string }) {
  const name = row ? authorName(row.approach) : "member";
  return (
    <>
      <h2 className="type-title text-text-primary">
        {mine
          ? "Only your write-up is shared so far"
          : name === "member"
            ? "Only one write-up so far"
            : `Only ${name} has shared a write-up so far`}
      </h2>
      <p className="mt-1 text-[15px] leading-6 text-text-secondary">
        {mine
          ? "Nothing to compare yet. Write-ups from your squad show up here when they share them."
          : "Nothing to compare yet. Yours could be the second."}
      </p>
      {mine ? (
        <Link href={`/practice/${slug}`} className={cn(linkCls, "mt-2")}>
          Back to the question
        </Link>
      ) : (
        <Link href={`/practice/${slug}?tab=writeup`} className={cn(goldLink, "mt-4")}>
          Write yours
        </Link>
      )}
    </>
  );
}

/** One person's write-up, as a page of the sheet. */
function ApproachColumn({ row, name, attempted }: { row: CompareRow; name: string; attempted: boolean }) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const a = row.approach;
  const lines = a.code ? a.code.split("\n").length : 0;
  const details = [
    ["Key detail", a.key_detail],
    ["Edge cases handled", a.edge_cases],
    ["Mistakes and retries", a.mistakes],
  ].filter((d): d is [string, string] => Boolean(d[1]));

  const copy = async () => {
    if (!a.code) return;
    try {
      await navigator.clipboard.writeText(a.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className={cn("flex min-w-0 flex-col gap-3", sheetPad)}>
      <div>
        <h2 className="type-title break-words text-text-primary">
          {name === "You" ? "Your way" : name === "member" ? "A squad member's way" : `${name}'s way`}
        </h2>
        <p className="text-sm text-text-secondary">
          {TECHNIQUE_LABEL[row.technique]}
          {row.time && `, time ${row.time}`}
          {row.space && `, space ${row.space}`}
        </p>
      </div>
      <p className="break-words text-[15px] leading-6 text-text-primary">{a.core_idea}</p>
      {details.length > 0 && (
        <dl className={ruled}>
          {details.map(([label, body]) => (
            <div key={label} className="py-3">
              <dt className="text-sm font-semibold text-text-primary">{label}</dt>
              <dd className="break-words text-sm text-text-secondary">{body}</dd>
            </div>
          ))}
        </dl>
      )}
      {a.code ? (
        showCode ? (
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 text-sm text-text-secondary">
              <span className="tnum">
                {lines} {lines === 1 ? "line" : "lines"}
              </span>
              <span className="flex gap-4">
                <button type="button" onClick={copy} className={linkCls}>
                  {copied ? "Copied" : "Copy code"}
                </button>
                <button type="button" onClick={() => setShowCode(false)} className={linkCls}>
                  Hide code
                </button>
              </span>
            </div>
            <pre className="overflow-x-auto rounded-md bg-well p-3 font-mono text-[13px] leading-5 text-text-primary">
              <code>{a.code}</code>
            </pre>
          </div>
        ) : (
          <div>
            {!attempted && <p className="text-sm text-text-secondary">You haven&apos;t tried this yet.</p>}
            <button type="button" onClick={() => setShowCode(true)} className={linkCls}>
              Show the code ({lines} {lines === 1 ? "line" : "lines"})
            </button>
          </div>
        )
      ) : (
        <p className="text-sm text-text-secondary">No code shared.</p>
      )}
      <Link href={`/approach/${a.id}`} className={cn(linkCls, "self-start")}>
        Read it all
      </Link>
    </article>
  );
}
