"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SheetIntro } from "@/components/practice/PracticeTabs";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSolving } from "@/components/providers/SolvingProvider";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ruled, SheetHeading, sheetPad } from "@/components/ui/Paper";
import { ErrorCard, Skeleton } from "@/components/ui/States";
import { ROADMAP } from "@/content/primers/roadmap";
import { useCachedQuery } from "@/lib/cache/query";
import { dataErrorMessage } from "@/lib/data/errors";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { getOpenRevenges } from "@/lib/data/revenge";
import { computePatternStats, getSnapshot, refreshReviewQueue } from "@/lib/data/review";
import { daysBetween, formatDuration } from "@/lib/format";
import { buildRevengeOffer, type RevengeOffer } from "@/lib/revenge";
import type { Problem, ReviewItem } from "@/types/database";

// Stable empty values: a fresh [] or Map per render would re-run every memo.
const NO_REVIEWS: ReviewItem[] = [];
const NO_OFFERS = new Map<string, RevengeOffer>();

const ago = (days: number) => (days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`);

/** Why a question is here, in one sentence, and what its button says. */
function whyDue(r: ReviewItem, meta: Problem | undefined, offer: RevengeOffer | undefined, solvedAt: string | null): { why: string; action: string } {
  if (offer) {
    const time = formatDuration(offer.previousFailedSec);
    const tries = offer.failureCount > 1 ? ` You've tried it ${offer.failureCount} times.` : "";
    return { why: `${time ? `You stopped at ${time}, ${ago(offer.daysAgo)}.` : `You didn't finish it ${ago(offer.daysAgo)}.`}${tries}`, action: "Take revenge" };
  }
  switch (r.reason) {
    case "failed":
      return { why: "You didn't finish it last time.", action: "Try again" };
    case "gap":
      return { why: solvedAt ? `You solved it ${ago(daysBetween(solvedAt))}. Can you still do it?` : "It's been a while. Can you still do it?", action: "Do it again" };
    case "weak_pattern":
      return { why: meta?.topics?.[0] ? `Extra practice for ${meta.topics[0]}.` : "Extra practice for a pattern that gives you trouble.", action: "Start" };
    case "bookmark":
      return { why: "You saved it for later.", action: "Start" };
    default:
      return { why: "Due for another look.", action: "Start" };
  }
}

/** Questions worth doing again, each with its reason, then the patterns that give you trouble. */
export function ReviewTab() {
  const { user } = useAuth();
  const { startSolving } = useSolving();
  const [skipped, setSkipped] = useState<Set<string>>(new Set());

  const reviewsQ = useCachedQuery(user ? ["review-queue"] : null, () => refreshReviewQueue());
  const snapshotQ = useCachedQuery(user ? ["snapshot"] : null, () => getSnapshot());
  const reviews = reviewsQ.data ?? NO_REVIEWS;

  const slugs = useMemo(() => Array.from(new Set(reviews.map((r) => r.problem_slug))).slice(0, 60), [reviews]);
  const titlesQ = useCachedQuery(slugs.length > 0 ? ["catalog-by-slugs", slugs.join(",")] : null, () => getCatalogBySlugs(slugs), {
    freshForMs: 10 * 60_000,
  });
  const failed = useMemo(() => reviews.filter((r) => r.reason === "failed").map((r) => r.problem_slug), [reviews]);
  const offersQ = useCachedQuery(failed.length > 0 ? ["open-revenges", failed.join(",")] : null, async () => {
    const battles = await getOpenRevenges(failed).catch(() => new Map());
    return new Map(failed.flatMap((slug) => {
      const offer = buildRevengeOffer(slug, battles.get(slug) ?? []);
      return offer ? [[slug, offer] as const] : [];
    }));
  });
  const offers = offersQ.data ?? NO_OFFERS;
  const titles = useMemo(() => new Map((titlesQ.data ?? []).map((c) => [c.title_slug, c])), [titlesQ.data]);
  const solvedAt = useMemo(
    () => new Map((snapshotQ.data?.statuses ?? []).filter((s) => s.status === "solved").map((s) => [s.problem_slug, s.solved_at])),
    [snapshotQ.data]
  );
  const weak = useMemo(
    () => (snapshotQ.data ? computePatternStats(snapshotQ.data).filter((p) => p.status === "Weak").slice(0, 6) : []),
    [snapshotQ.data]
  );

  if (reviewsQ.isLoading || snapshotQ.isLoading || titlesQ.isLoading || offersQ.isLoading) return <ReviewSkeleton />;
  if (reviewsQ.error && !reviewsQ.data)
    return (
      <div className={sheetPad}>
        <ErrorCard message={dataErrorMessage(reviewsQ.error, "Couldn't load your review list.")} onRetry={() => void reviewsQ.refresh()} />
      </div>
    );

  const due = reviews.filter((r) => !skipped.has(r.id)).slice(0, 12);
  const start = (slug: string) => {
    const meta = titles.get(slug);
    startSolving({ id: meta?.question_id || slug, title: meta?.title || slug, slug, difficulty: meta?.difficulty || "Medium", category: meta?.topics?.[0] || "Revision" });
  };

  return (
    <>
      <SheetIntro>Doing a question again is how it sticks. Ones you didn&apos;t finish, and ones you solved a while ago, come back here.</SheetIntro>
      <div className={sheetPad}>
        {due.length === 0 ? (
          <div className="py-6">
            <h2 className="type-title text-text-primary">Nothing to review today</h2>
            <p className="mt-1 max-w-[56ch] text-[15px] leading-6 text-text-secondary">
              Solve something new, and it will come back here when it&apos;s time to check you still remember it.
            </p>
            <Link href="/practice" className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold leading-5 text-pattern underline-offset-[3px] hover:underline">
              Pick a pattern
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        ) : (
          <>
            <SheetHeading title={due.length === 1 ? "One question to do again" : `${due.length} questions to do again`} />
            <ul className={`mt-4 ${ruled}`}>
              {due.map((r, i) => {
                const meta = titles.get(r.problem_slug);
                const offer = offers.get(r.problem_slug);
                const { why, action } = whyDue(r, meta, offer, solvedAt.get(r.problem_slug) ?? null);
                return (
                  <li key={r.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Link href={`/practice/${r.problem_slug}`} className="inline-flex min-h-[44px] items-center text-base font-semibold leading-6 text-text-primary hover:text-pattern md:min-h-0">
                          {meta?.title || offer?.title || r.problem_slug}
                        </Link>
                        {meta && <DifficultyBadgeNew difficulty={meta.difficulty} size="sm" />}
                      </p>
                      <p className="mt-0.5 text-[15px] leading-6 text-text-secondary tnum">{why}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button variant={i === 0 ? "primary" : "secondary"} onClick={() => start(r.problem_slug)} className="h-11 md:h-10">
                        {action}
                      </Button>
                      <Button variant="ghost" onClick={() => setSkipped((p) => new Set(p).add(r.id))} className="h-11 md:h-10">
                        Not today
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
      {weak.length > 0 && (
        <div className={`border-t border-hairline-strong ${sheetPad}`}>
          <SheetHeading title="Patterns that give you trouble" note="Worked out from your own solves. It's a guess, not a grade." />
          <ul className={`mt-4 ${ruled}`}>
            {weak.map((p) => {
              const known = ROADMAP.find((r) => r.pattern.toLowerCase() === p.pattern.toLowerCase());
              return (
                <li key={p.pattern}>
                  <Link
                    href={known ? `/practice/patterns/${known.slug}` : `/patterns/${encodeURIComponent(p.pattern)}`}
                    className="group flex min-h-[48px] items-center justify-between gap-6 py-2.5"
                  >
                    <span className="text-base font-semibold leading-6 text-text-primary group-hover:text-pattern">{p.pattern}</span>
                    <span className="text-right text-sm leading-5 text-text-secondary tnum">
                      {p.solved} solved, {p.failures} not finished
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}

function ReviewSkeleton() {
  return (
    <div className={sheetPad} role="status" aria-label="Loading your review list">
      <Skeleton className="h-6 w-56" />
      <div className={`mt-4 ${ruled}`}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between gap-8 py-4">
            <div className="flex-1">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="mt-2 h-4 w-2/3" />
            </div>
            <Skeleton className="h-10 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}
