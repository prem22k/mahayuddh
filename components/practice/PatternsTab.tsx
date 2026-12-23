"use client";

import React, { useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Chapters } from "@/components/learn/Chapters";
import { PatternMap } from "@/components/practice/PatternMap";
import { introAction, SheetIntro } from "@/components/practice/PracticeTabs";
import { PracticeRow } from "@/components/practice/SqlTab";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { ruled } from "@/components/ui/Paper";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { getMyPrimerProgress, markPrimerMastered } from "@/lib/data/primerProgress";
import { getSnapshot } from "@/lib/data/review";
import type { patternEntries } from "@/lib/practice";
import { masteryOf, revisionNeed, type RoadmapEntry } from "@/lib/primerMastery";

const never = () => () => {};

export function PatternsTab({ parts }: { parts: Awaited<ReturnType<typeof patternEntries>> }) {
  const { user, ready, countSolved } = useMyStatuses();
  const invalidate = useInvalidate();
  const all = parts.flatMap((p) => p.patterns);
  const number = new Map(all.map((p, i) => [p.slug, i + 1]));
  const left = (p: (typeof all)[number]) => countSolved(p.questions) < p.questions.length;
  const next = ready ? all.find(left) : all[0];
  const started = ready && countSolved(all.flatMap((p) => p.questions)) > 0;

  const { data: snap } = useCachedQuery(user ? ["snapshot"] : null, () => getSnapshot());
  const { data: progress } = useCachedQuery(user ? ["primer-progress"] : null, () => getMyPrimerProgress());
  const entries = useMemo<(RoadmapEntry & { earnedNow: boolean })[]>(
    () =>
      all.map((p) => {
        const mastery = snap ? masteryOf(p.questions, snap.statuses, snap.events) : null;
        const stored = progress?.[p.slug];
        const mastered = !!stored?.mastered_at || !!mastery?.mastered;
        return {
          slug: p.slug,
          pattern: p.title,
          blurb: p.blurb,
          written: true,
          read: !!stored?.read_at,
          mastered,
          progress: mastery && { solved: mastery.solved, total: mastery.total },
          revise: mastered && mastery ? revisionNeed(mastery) : null,
          earnedNow: !!mastery?.mastered && !stored?.mastered_at,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `all` is built from `parts`, which never changes
    [parts, snap, progress]
  );

  // Mastery is kept once earned: store the first time the rule holds.
  const earned = entries.filter((e) => e.earnedNow).map((e) => e.slug).join(",");
  useEffect(() => {
    if (!earned || !progress) return;
    void Promise.all(earned.split(",").map((slug) => markPrimerMastered(slug).catch(() => false))).then((r) => {
      if (r.some(Boolean)) void invalidate("primer-progress");
    });
  }, [earned, progress, invalidate]);

  // The Learn page links straight to the map.
  const mapAsked = useSyncExternalStore(never, () => window.location.hash === "#pattern-map", () => false);

  return (
    <>
      <SheetIntro
        action={
          next && (
            <Link href={`/practice/patterns/${next.slug}`} className={introAction}>
              {started ? `Continue: ${next.title}` : "Start"}
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            </Link>
          )
        }
      >
        Pick a pattern. Each has its own page: how it works, then questions from easy to hard with hints that open one at a time.
      </SheetIntro>
      <Chapters
        label="Groups of patterns"
        start={Math.max(0, next ? parts.findIndex((p) => p.patterns.includes(next)) : 0)}
        chapters={parts.map((part) => ({
          title: part.title,
          done: ready ? part.patterns.filter((p) => !left(p)).length : null,
          total: part.patterns.length,
          body: (
            <>
              <h2 className="type-title text-text-primary">{part.title}</h2>
              <ol className={`mt-3 ${ruled}`}>
                {part.patterns.map((p) => (
                  <PracticeRow
                    key={p.slug}
                    href={`/practice/patterns/${p.slug}`}
                    number={number.get(p.slug)!}
                    entry={p}
                    solved={ready ? countSolved(p.questions) : null}
                    here={started && p === next}
                  />
                ))}
              </ol>
            </>
          ),
        }))}
      />
      <details key={String(mapAsked)} id="pattern-map" open={mapAsked} className="group/map scroll-mt-20 border-t border-hairline-strong">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-semibold leading-6 text-pattern sm:px-8 [&::-webkit-details-marker]:hidden">
          See which pattern leads to which
          <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open/map:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
        </summary>
        <div className="px-4 pb-8 pt-1 sm:px-8">
          <p className="mb-4 max-w-[62ch] text-[15px] leading-6 text-text-secondary">
            Each pattern builds on the one it&apos;s joined to. Start at Arrays &amp; Hashing and follow any branch.
          </p>
          <PatternMap entries={entries} prerequisites={Object.fromEntries(all.map((p) => [p.slug, p.prerequisites]))} />
        </div>
      </details>
    </>
  );
}
