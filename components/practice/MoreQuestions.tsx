"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QuestionList } from "@/components/practice/QuestionList";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ErrorCard, Skeleton } from "@/components/ui/States";
import { useCachedQuery } from "@/lib/cache/query";
import { getQuestions } from "@/lib/data/questions";
import { PATTERN_PAGE_SIZE, SITES, topicById, type QuestionPage } from "@/lib/questions";

const LEVEL_NAMES = [
  ["Easy", "Easy"],
  ["Medium", "Medium"],
  ["Hard", "Hard"],
  ["none", "Not rated"],
] as const;

/** After a pattern's hand-picked path: the rest of the same kind, from every site. Loads when it's nearly in view. */
export function MoreQuestions({ pattern }: { pattern: string }) {
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    if (ref.current) seen.observe(ref.current);
    return () => seen.disconnect();
  }, []);

  const [view, setView] = useState<{ level: QuestionPage["level"]; pages: number }>({ level: null, pages: 1 });
  const params = `pattern=${pattern}${view.level ? `&level=${view.level}` : ""}`;
  const query = useCachedQuery(near ? ["questions", params, view.pages] : null, () => getQuestions(params, view.pages));
  const [last, setLast] = useState(query.data);
  if (query.data && query.data !== last) setLast(query.data);
  const data = query.data ?? last;
  const stale = !query.data && !!last;
  const topic = topicById.get(pattern)!;

  if (data && !data.sites.length) return null;
  const sites = data?.sites.map((s) => SITES[s]) ?? [];
  const names = sites.length > 1 ? `${sites.slice(0, -1).join(", ")} and ${sites.at(-1)}` : sites[0];

  return (
    <section ref={ref} aria-labelledby="more-h" className="min-h-[760px] border-t border-hairline-strong px-4 py-7 sm:px-8 md:px-12 md:py-10">
      <h2 id="more-h" className="type-title text-text-primary">
        More questions
      </h2>
      <div className="mt-1 flex min-h-[72px] max-w-[62ch] flex-col gap-2 text-[15px] leading-6 text-text-secondary">
        {data && (
          <>
            <p>These have the same label on {names}. We haven&apos;t checked them one by one, so there are no hints. Do the questions above first.</p>
            {topic.note && <p>{topic.note}</p>}
          </>
        )}
      </div>

      {query.error && !query.data ? (
        <ErrorCard message="Couldn't load more questions." onRetry={() => void query.refresh()} />
      ) : !data ? (
        <div className="mt-4 flex flex-col gap-2" aria-busy="true">
          <Skeleton className="h-11 w-full max-w-sm" />
          {Array.from({ length: PATTERN_PAGE_SIZE }, (_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <>
          <SegmentedControl
            label="Level"
            className="mt-4 max-w-md max-md:h-auto"
            value={data.level ?? "Easy"}
            onChange={(level) => setView({ level, pages: 1 })}
            options={LEVEL_NAMES.filter(([v]) => v !== "none" || data.counts.level.none).map(([value, label]) => ({
              value,
              label: `${label} ${data.counts.level[value] ?? 0}`,
            }))}
          />
          <div className={stale ? "opacity-60" : undefined} aria-busy={stale}>
            {data.rows.length ? (
              <QuestionList rows={data.rows} className="mt-3" compact />
            ) : (
              <p className="mt-4 text-[15px] leading-6 text-text-secondary">Nothing at this level. Try another one.</p>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            {data.rows.length < data.total && (
              <Button variant="secondary" className="h-11 md:h-10" onClick={() => setView({ level: data.level, pages: view.pages + 1 })} loading={stale}>
                Show {Math.min(PATTERN_PAGE_SIZE, data.total - data.rows.length)} more
              </Button>
            )}
            <Link
              href={`/practice/all?topic=${pattern}`}
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
            >
              See all {data.topicTotal.toLocaleString("en-US")} in All questions
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
