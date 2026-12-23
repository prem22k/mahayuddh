"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSolving } from "@/components/providers/SolvingProvider";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import {
  getRecommendation,
  logRecommendationDecision,
  logRecommendationShown,
  type RecSurface,
} from "@/lib/data/recommend";
import { dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { RecommendationStats } from "./RecommendationStats";
import { Button } from "@/components/ui/Button";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { sheetPad } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/States";

const linkCls =
  "inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";
const CARD = cn("rounded-lg border border-hairline-strong bg-surface shadow-lifted", sheetPad);

function Header() {
  return <h2 className="type-title text-text-primary">Try next</h2>;
}

/**
 * "Next battle" (Step 24, Bible §24).
 *
 * Shows the engine's reasons verbatim and lets the person dismiss it. Two
 * reasons for that shape:
 *
 *  - §24's done criterion is "4/5 recommendations have ≥2 truthful
 *    why-bullets". Truthful bullets only matter if the reader can see them.
 *  - The weights are a guess. Showing them, and logging what happens, is how
 *    the guess gets corrected instead of argued about.
 *
 * When the engine has nothing to say it says that. A card that always shows
 * something would push us to invent reasons.
 */
export function NextBattle({
  surface,
  goalPattern = null,
  className = "",
}: {
  surface: RecSurface;
  goalPattern?: string | null;
  className?: string;
}) {
  const { startSolving } = useSolving();
  const invalidate = useInvalidate();
  const [dismissed, setDismissed] = useState(false);

  // The engine's pick for this goalPattern (lib/cache/query.tsx): the same
  // key serves every card mounted with the same pattern, one request; a
  // revisit renders the cached card and quietly refreshes.
  const recQ = useCachedQuery(
    ["recommendation", goalPattern ?? null],
    () => getRecommendation({ goalPattern }),
    { freshForMs: 10_000 }
  );
  // undefined = still loading/unfetched; null = loaded, nothing to recommend.
  const rec = recQ.data;

  const shownLoggedRef = useRef(false);
  useEffect(() => {
    if (shownLoggedRef.current || rec === undefined) return;
    // Logged after it renders, and never awaited: logging is best-effort and
    // must not delay or fail the surface.
    if (rec) void logRecommendationShown(rec, surface).catch(() => {});
    shownLoggedRef.current = true;
  }, [rec, surface]);

  const decide = async (decision: "accepted" | "dismissed") => {
    if (!rec) return;
    void logRecommendationDecision(rec, surface, decision).catch(() => {});
    track("recommendation_decided", { decision, signal_count: rec.reasonCount });
    // The stats card reads the log back; a decision changes those rates.
    void invalidate("recommendation-stats");
    if (decision === "accepted") {
      startSolving({
        id: rec.problem.titleSlug,
        title: rec.problem.title,
        slug: rec.problem.titleSlug,
        difficulty: rec.problem.difficulty,
        category: rec.problem.patterns[0],
      });
    } else {
      setDismissed(true);
    }
  };

  const askAgain = () => {
    setDismissed(false);
    shownLoggedRef.current = false;
    void recQ.refresh();
  };

  if (recQ.isLoading) {
    return (
      <section className={cn(CARD, "flex flex-col gap-3", className)} aria-label="Try next" aria-busy>
        <Header />
        <div className="flex flex-col gap-2 md:flex-row md:items-center" aria-hidden>
          <Skeleton className="h-5 w-48 rounded-xs" />
          <Skeleton className="h-5 w-24 rounded-xs" />
        </div>
        <div className="flex flex-col gap-1.5" aria-hidden>
          <Skeleton className="h-3 w-4/5 rounded-xs" />
          <Skeleton className="h-3 w-3/5 rounded-xs" />
        </div>
        <div className="flex items-center gap-2 pt-1" aria-hidden>
          <Skeleton className="h-11 w-28 rounded-md md:h-10" />
          <Skeleton className="h-11 w-24 rounded-md md:h-10" />
        </div>
      </section>
    );
  }

  // Only an error with nothing cached blocks the card; cached data stays up.
  if (recQ.error && rec === undefined) {
    return (
      <section className={cn(CARD, className)} aria-label="Try next">
        <Header />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-[15px] leading-6 text-text-secondary">
            {dataErrorMessage(recQ.error, "Couldn't build a recommendation.")}
          </p>
          <Button variant="secondary" className="h-11 shrink-0" onClick={() => void recQ.refresh()}>
            Try again
          </Button>
        </div>
      </section>
    );
  }

  // "Nothing to recommend" is a real answer. Saying it beats padding the card.
  if (!rec || dismissed) {
    return (
      <section className={cn(CARD, className)} aria-label="Try next">
        <Header />
        <p className="mt-1 text-[15px] leading-6 text-text-secondary">
          {dismissed
            ? "Skipped. Ask again when you want another suggestion."
            : "Nothing to suggest right now. No question on your list has a recorded reason to come back to."}
        </p>
        {!dismissed && (
          <Link href="/practice" className={linkCls}>
            Browse your list
          </Link>
        )}
        {dismissed && (
          <>
            <Button variant="secondary" className="mt-3 h-11" onClick={askAgain}>
              Ask again
            </Button>
            {/* §24: once somebody has dismissed a suggestion there is something to
                read back. Before that it would be an empty promise. */}
            <div className="mt-6 space-y-3 border-t border-hairline pt-4" aria-label="Is this helping you?">
              <h3 className="text-[15px] font-semibold text-text-primary">Is this helping you?</h3>
              <RecommendationStats />
            </div>
          </>
        )}
      </section>
    );
  }

  return (
    <section className={cn(CARD, "flex flex-col gap-3", className)} aria-label="Try next">
      <Header />

      <div>
        <Link
          href={`/practice/${rec.problem.titleSlug}`}
          className="text-[15px] font-semibold leading-6 text-text-primary underline-offset-[3px] hover:underline"
        >
          {rec.problem.title}
        </Link>
        <span className="flex flex-wrap items-center gap-x-4">
          <DifficultyBadgeNew difficulty={rec.problem.difficulty} size="sm" />
          {rec.problem.patterns[0] && <PatternChip label={rec.problem.patterns[0]} />}
        </span>
      </div>

      {/* Every bullet is a measurement. reasonCount is shown rather than hidden
          so a one-reason recommendation does not look like a strong one. */}
      <ul className="list-disc space-y-1 pl-5 text-sm text-text-secondary">
        {rec.why.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>

      {rec.blockedBy.length > 0 && (
        <p className="text-sm text-text-primary">
          You may want {rec.blockedBy.join(", ")} first. It is fine to skip that.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" className="h-11" onClick={() => void decide("accepted")}>
          Start this one
        </Button>
        <Button variant="ghost" className="h-11" onClick={() => void decide("dismissed")}>
          Not this one
        </Button>
        <span className="ml-auto text-sm text-text-secondary tnum">
          {rec.reasonCount} {rec.reasonCount === 1 ? "reason" : "reasons"}
        </span>
      </div>
    </section>
  );
}
