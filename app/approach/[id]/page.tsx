"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ApproachSkeleton } from "@/components/skeletons/ApproachSkeleton";
import { Button } from "@/components/ui/Button";
import { ErrorCard } from "@/components/ui/States";
import { ErrorScreen } from "@/components/errors/ErrorScreen";
import { ShareRow } from "@/components/ui/ShareRow";
import { Crumbs } from "@/components/learn/Crumbs";
import {
  ApproachHeader,
  ApproachSteps,
  ApproachWatchOut,
  CoreIdea,
  approachSection,
  approachSheet,
} from "@/components/approach/ApproachParts";
import { ApproachCode } from "@/components/approach/ApproachCode";
import { pickSolveProof } from "@/components/approach/solveProof";
import { copyText } from "@/lib/clipboard";
import {
  getApproachById,
  getApproachesForProblem,
  deleteApproach,
  setApproachVisibility,
} from "@/lib/data/approaches";
import { getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { getProblemTimeline } from "@/lib/data/problemEvents";
import { copyApproachToNotebook } from "@/lib/data/notebook";
import { dataErrorMessage } from "@/lib/data/errors";
import { formatDuration } from "@/lib/format";
import { track } from "@/lib/analytics";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { Approach, ApproachVisibility } from "@/types/database";

function prettify(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

const action =
  "inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0";

/**
 * Approach detail page (plan Step 9: "Approach view page with Copy-to-Notebook").
 *
 * Before this, code / key_detail / edge_cases / mistakes were stored but never
 * rendered anywhere. Sharing an approach meant sharing a truncated paragraph.
 * Spoiler discipline (Bible §12): the code stays collapsed until the reader
 * opts in, so learning is not short-circuited by a peek.
 */
export default function ApproachPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const { user, profile } = useAuth();
  const invalidate = useInvalidate();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  // Every read below goes through the client cache (lib/cache/query.tsx): a
  // revisit renders from cache at once and refreshes in the background; the
  // skeleton only shows on the very first load.
  const approachQuery = useCachedQuery(id ? ["approach-by-id", id] : null, () => getApproachById(id));
  const approach = approachQuery.data ?? null;
  const approachSlug = approach?.problem_slug ?? "";
  const approachAuthorId = approach?.user_id ?? "";

  // Sibling approaches for the compare link (same key as the problem page).
  const othersQuery = useCachedQuery(
    approachSlug ? ["approaches-for-problem", approachSlug] : null,
    () => getApproachesForProblem(approachSlug),
    { freshForMs: 10_000 }
  );
  const others = othersQuery.data ? othersQuery.data.filter((r) => r.id !== approach?.id) : null;

  // Catalog row for the problem number, title and difficulty, and the author's
  // own solve for the proof box. Both are optional: on failure the title falls
  // back to the slug and the proof box stays hidden.
  const catalogQuery = useCachedQuery(
    approachSlug ? ["catalog-by-slugs", approachSlug] : null,
    () => getCatalogBySlugs([approachSlug]),
    { freshForMs: 10 * 60_000 }
  );
  const problem = catalogQuery.data?.[0] ?? null;

  const timelineQuery = useCachedQuery(
    approachSlug && approachAuthorId
      ? ["problem-timeline", approachSlug, approachAuthorId]
      : null,
    () => getProblemTimeline(approachSlug, approachAuthorId)
  );
  const proof = timelineQuery.data ? pickSolveProof(timelineQuery.data) : null;

  // Whether the reader has attempted the problem (drives the "you haven't
  // attempted this yet" note). Shared with the arena and the problem page.
  const myStatuses = useCachedQuery(
    user ? ["my-statuses"] : null,
    async () => toStatusMap(await getUserStatusesBySlugs(user?.id as string))
  );
  const attempted =
    !user || !approachSlug
      ? null
      : myStatuses.data === undefined
        ? null
        : myStatuses.data[approachSlug.toLowerCase()] !== undefined;

  const loading = approachQuery.isLoading;
  const loadError =
    approachQuery.error && approachQuery.data === undefined
      ? dataErrorMessage(approachQuery.error, "Couldn't load this approach. Retry.")
      : null;

  // Reading pages keep the solve dock out of the way: it is hidden while
  // this page is mounted and restored on unmount.
  useEffect(() => {
    const dock = document.querySelector<HTMLElement>(".solve-dock-wrap");
    if (!dock) return;
    const prev = dock.style.display;
    dock.style.display = "none";
    return () => {
      dock.style.display = prev;
    };
  }, []);

  if (loading) return <ApproachSkeleton />;
  if (loadError) {
    return (
      <div className="mx-auto max-w-reading">
        <ErrorCard message={loadError} onRetry={() => void approachQuery.refresh()} />
      </div>
    );
  }
  if (!approach) {
    return (
      <ErrorScreen
        variant="inline"
        code="404"
        title="Approach not found"
        body="This approach doesn't exist, or its author made it private or deleted it."
        actions={[
          { label: "Back to practice", href: "/practice", primary: true },
          { label: "Go to Arena", href: "/home" },
        ]}
      />
    );
  }

  const author = approach.author ?? approach.author_profile;
  const displayName = author?.username ?? "Unknown";
  const isOwner = approach.user_id === user?.id;
  const problemTitle = problem?.title ?? prettify(approach.problem_slug);
  // `fork_count` is trigger-maintained on approaches (select * returns it);
  // it is not on the shared Approach type.
  const forkCount = (approach as Approach & { fork_count?: number | null }).fork_count ?? null;
  const asText = [
    approach.core_idea,
    approach.complexity_time ? `Time: ${approach.complexity_time}` : "",
    approach.complexity_space ? `Space: ${approach.complexity_space}` : "",
    approach.key_detail ? `Key detail: ${approach.key_detail}` : "",
    approach.edge_cases ? `Edge cases: ${approach.edge_cases}` : "",
    approach.mistakes ? `Mistakes: ${approach.mistakes}` : "",
    approach.code ? `\n\`\`\`\n${approach.code}\n\`\`\`` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const firstName = displayName.split(" ")[0];
  const otherCount = others?.length ?? null;
  const beat = proof ? formatDuration(proof.seconds) : null;

  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-4">
      <Crumbs
        trail={[
          ["Practice", "/practice"],
          [problemTitle, `/practice/${approach.problem_slug}`],
        ]}
      />

      <article className={approachSheet}>
        <ApproachHeader
          username={displayName}
          avatarUrl={author?.avatar_url}
          visibility={approach.visibility}
          createdAt={approach.created_at}
          forkCount={forkCount}
          isOwner={isOwner}
          actions={
            // Only a public approach has a shareable page (/a/[id]).
            approach.visibility === "public" ? (
              <ShareRow
                path={`/a/${approach.id}`}
                artifact={{ kind: "approach", id: approach.id }}
                text={`@${displayName}'s approach to ${problemTitle} on Mahayuddh.\n${approach.core_idea.split("\n")[0] ?? ""}`.trim()}
                label="Share"
                compact
                className="h-11 md:h-10"
              />
            ) : undefined
          }
          problem={{
            number: problem?.question_id || null,
            title: problemTitle,
            difficulty: problem?.difficulty ?? null,
            href: `/practice/${approach.problem_slug}`,
          }}
          pattern={approach.pattern}
          proof={proof}
        />

        <CoreIdea text={approach.core_idea} />
        <ApproachSteps
          time={approach.complexity_time}
          space={approach.complexity_space}
          keyDetail={approach.key_detail}
        />
        {approach.code && <ApproachCode code={approach.code} spoiler unattempted={attempted === false} />}
        <ApproachWatchOut edgeCases={approach.edge_cases} mistakes={approach.mistakes} />

        <nav aria-label="Next steps" className={`${approachSection} flex flex-wrap items-center gap-x-5 gap-y-2`}>
          {!isOwner && (
            // The page's one gold action: the competitive next step.
            <Link
              href="/challenges"
              className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-5 text-[15px] font-semibold text-on-primary transition-colors hover:bg-primary-hover sm:w-auto md:h-10"
            >
              Challenge {firstName}
              {beat && <span className="ml-1.5 tnum">(beat {beat})</span>}
            </Link>
          )}
          <Link href={`/practice/${approach.problem_slug}/compare`} className={action}>
            {otherCount !== null && otherCount > 0
              ? `Compare with ${otherCount} other ${otherCount === 1 ? "approach" : "approaches"}`
              : "Compare approaches"}
          </Link>
          {user && (
            <button
              type="button"
              className={action}
              onClick={async () => {
                try {
                  await copyApproachToNotebook(approach.id);
                  track("note_copied", { fork_of: approach.id });
                  setSaved(true);
                  setTimeout(() => setSaved(false), 2000);
                } catch {
                  // logged out or RLS: the plain Copy button still works
                }
              }}
            >
              {saved ? "Saved to notebook" : "Copy to my notebook"}
            </button>
          )}
          <button
            type="button"
            className={action}
            onClick={async () => {
              if (await copyText(asText)) {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }
            }}
          >
            {copied ? "Copied" : "Copy as text"}
          </button>
        </nav>

        {others && others.length > 0 && (
          <section className={approachSection}>
            <h2 className="type-title text-text-primary">Other approaches</h2>
            <ul className="mt-3 divide-y divide-hairline border-y border-hairline">
              {others.slice(0, 4).map((o) => {
                const name = o.author?.username ?? o.author_profile?.username ?? "unknown";
                return (
                  <li key={o.id}>
                    <Link href={`/approach/${o.id}`} className="group block py-3">
                      <span className="block break-words text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] group-hover:underline">
                        @{name}
                      </span>
                      <span className="line-clamp-1 text-sm leading-5 text-text-secondary">{o.core_idea}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {others.length > 4 && (
              <p className="mt-2 text-sm text-text-secondary tnum">+{others.length - 4} more</p>
            )}
          </section>
        )}

        {isOwner && (
          <section className={`${approachSection} flex flex-wrap items-center justify-between gap-3`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[15px] font-semibold text-text-primary">Who can see it</span>
              <div role="group" aria-label="Visibility" className="flex gap-1 rounded-md border border-hairline bg-well p-1">
                {(["private", "squad", "public"] as ApproachVisibility[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={approach.visibility === v}
                    onClick={async () => {
                      if (v === "squad" && !profile?.active_squad_id) return;
                      try {
                        await approachQuery.setData((current) =>
                          current ? { ...current, visibility: v } : current
                        );
                        await setApproachVisibility(approach.id, v, profile?.active_squad_id ?? null);
                        void invalidate("approaches-for-problem", "ranked-feed");
                      } catch {
                        void approachQuery.refresh();
                      }
                    }}
                    className={`flex min-h-[44px] cursor-pointer items-center rounded-sm px-3 text-sm font-semibold md:min-h-8 ${
                      approach.visibility === v ? "bg-primary-tint text-text-primary" : "text-text-secondary"
                    }`}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={async () => {
                if (!window.confirm("Delete this approach?")) return;
                try {
                  await deleteApproach(approach.id);
                  void invalidate("approaches-for-problem", "ranked-feed");
                  router.push(`/practice/${approach.problem_slug}`);
                } catch {
                  // keep on page
                }
              }}
              className="h-11 text-error md:h-10"
            >
              Delete approach
            </Button>
          </section>
        )}
      </article>
    </div>
  );
}
