"use client";

import { profileHref } from "@/lib/profiles/username";
import React, { useEffect } from "react";
import Link from "next/link";
import { getMyContentImpact, getForkChain, type ImpactRow, type ForkLink } from "@/lib/data/impact";
import { dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { ErrorCard, Skeleton } from "@/components/ui/States";
import { ruled } from "@/components/ui/Paper";
import { useCachedQuery } from "@/lib/cache/query";

const link = "font-semibold text-pattern underline-offset-[3px] hover:underline";
const NO_ROWS: ImpactRow[] = [];
const NO_CHAIN: ForkLink[] = [];

/**
 * Loop C author panel (Step 26, Bible §47, §56 Loop C).
 *
 * "Your primer helped 12 developers solve X" — the nudge §26 asks for, and the
 * only thing that makes writing more worth doing.
 *
 * Three rules it follows:
 *
 *   - Only objects somebody actually copied appear. A panel listing ten things
 *     with zero beside them teaches that writing does not matter.
 *   - A fork and a completion are shown separately. A copy is someone agreeing
 *     the writing was worth taking; a completion is someone then solving the
 *     problem. Collapsing them would let a popularity metric stand in for impact.
 *   - A fork with no completion says so plainly rather than implying the copy
 *     did something.
 *
 * Completions are solve logs, not LeetCode-verified proof, so they render in
 * neutral text rather than emerald.
 */
export function MyImpact() {
  const impactQuery = useCachedQuery(["my-content-impact"], getMyContentImpact);
  const chainQuery = useCachedQuery(["fork-chain"], () => getForkChain().catch(() => NO_CHAIN));

  const rows = impactQuery.data ?? NO_ROWS;
  const chain = chainQuery.data ?? NO_CHAIN;
  const loading = impactQuery.isLoading;
  const loadError =
    impactQuery.error && impactQuery.data === undefined
      ? dataErrorMessage(impactQuery.error, "Couldn't load your impact. Retry.")
      : null;

  const handleRetry = () => {
    void impactQuery.refresh();
    void chainQuery.refresh();
  };

  useEffect(() => {
    if (impactQuery.data && impactQuery.data.length > 0) {
      track("impact_panel_opened", {
        objects: impactQuery.data.length,
        links: chainQuery.data?.length ?? 0,
      });
    }
  }, [impactQuery.data, chainQuery.data]);

  if (loading) {
    return (
      <div className={ruled} aria-label="Checking what your writing has done">
        <Skeleton className="my-3 h-12 w-full rounded-md" />
        <Skeleton className="my-3 h-12 w-full rounded-md" />
      </div>
    );
  }

  if (loadError) {
    return <ErrorCard message={loadError} onRetry={handleRetry} />;
  }

  if (rows.length === 0) {
    return (
      <div>
        <p className="text-[15px] font-semibold leading-6 text-text-primary">Nothing of yours has been copied yet.</p>
        <p className="mt-1 max-w-reading text-sm leading-6 text-text-secondary">
          Publish an approach or a lesson and this will show who picked it up, and whether they went on to solve
          the question.
        </p>
        <Link href="/notebook" className={`mt-1 inline-flex min-h-[44px] items-center text-sm ${link}`}>
          Write something
        </Link>
      </div>
    );
  }

  const totalCompletions = rows.reduce((n, r) => n + r.completions, 0);

  return (
    <div className="flex flex-col gap-4">
      {totalCompletions > 0 && (
        <p className="text-[15px] leading-6 text-text-primary">
          {totalCompletions === 1
            ? "One developer solved a question after copying something of yours."
            : `${totalCompletions} developers solved a question after copying something of yours.`}
        </p>
      )}

      <ul className={ruled}>
        {rows.map((r) => (
          <li key={`${r.source_type}:${r.source_id}`} className="flex items-start justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <Link
                href={
                  r.source_type === "primer"
                    ? `/primers/${r.slug ?? ""}`
                    : r.source_type === "approach"
                      ? `/approach/${r.source_id}`
                      : `/vault`
                }
                className={`block break-words text-[15px] leading-6 ${link}`}
              >
                {r.label}
              </Link>
              <p className="text-sm leading-5 text-text-secondary">
                {r.source_type === "primer" ? "Lesson" : r.source_type === "approach" ? "Approach" : "Resource"}.{" "}
                {r.headline}
              </p>
            </div>
            <p className="shrink-0 text-right text-sm leading-6 text-text-secondary tnum">
              <span className="block">
                <span className="font-semibold text-text-primary">{r.forks}</span> copies
              </span>
              <span className="block">
                <span className="font-semibold text-text-primary">{r.completions}</span> solved
              </span>
            </p>
          </li>
        ))}
      </ul>

      {/* The chain: who took your writing, and who took theirs. */}
      {chain.length > 0 && (
        <section>
          <h3 className="type-title text-text-primary">Who took it further</h3>
          <ul className={`mt-3 ${ruled}`}>
            {chain.slice(0, 6).map((c) => (
              <li key={`${c.forker_id} ${c.forked_at}`} className="break-words py-3 text-sm leading-6 text-text-secondary">
                <Link href={profileHref(c.forker_username)} className={link}>
                  @{c.forker_username}
                </Link>{" "}
                copied <span className="text-text-primary">{c.source_label}</span>
                {c.solved_at ? <span> and solved it {c.solved_relative}</span> : <span>, no solve logged yet</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="max-w-reading text-sm leading-5 text-text-secondary">
        A copy is somebody agreeing your writing was worth taking. A solve is them then solving the question, within
        30 days. The two are not the same thing, so they are not counted as one.
      </p>
    </div>
  );
}
