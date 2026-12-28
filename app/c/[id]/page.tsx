"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSolving } from "@/components/providers/SolvingProvider";
import { Button } from "@/components/ui/Button";
import { ErrorScreen } from "@/components/errors/ErrorScreen";
import { ChallengeLinkSkeleton } from "@/components/skeletons/ChallengeLinkSkeleton";
import { ChallengePass, type ProblemMeta } from "@/components/challenges/ChallengePass";
import { ChainTrack } from "@/components/challenges/ChainTrack";
import { dueParts, fmtClock } from "@/components/challenges/challengeFormat";
import { useNewCoder } from "@/components/learn/useNewCoder";
import { ArtifactFrame } from "@/components/recap/ArtifactChrome";
import { sheetCls, sheetPad, SheetHeading } from "@/components/ui/Paper";
import { PersonLink } from "@/components/ui/PersonLink";
import { getSuggestionById, getChallengeChain, acceptSuggestion } from "@/lib/data/suggestions";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { chainState } from "@/lib/chains";
import { saveStartPoint } from "@/lib/startPoint";
import { track } from "@/lib/analytics";
import { Suggestion } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const NO_SUGGESTIONS: Suggestion[] = [];

// /c/[id] — challenge deep link (Bible §42): problem + target + message, no
// spoiler by default. Minimal friction: preview first, signup second, battle third.
export default function ChallengeDeepLinkPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { startSolving } = useSolving();
  const invalidate = useInvalidate();
  const newCoder = useNewCoder().answer;
  // Every read below goes through the client cache (lib/cache/query.tsx): a
  // revisit renders from cache at once and refreshes in the background; the
  // skeleton only shows on the very first load.
  const itemQuery = useCachedQuery(
    params.id ? ["suggestion-by-id", params.id] : null,
    () => getSuggestionById(params.id),
    { freshForMs: 10_000 }
  );
  const chainQuery = useCachedQuery(
    params.id ? ["challenge-chain", params.id] : null,
    () => getChallengeChain(params.id),
    { freshForMs: 10_000 }
  );
  const item = itemQuery.data ?? null;
  const chain = chainQuery.data ?? NO_SUGGESTIONS;

  // Catalog No. and pattern for the problem row; left off if the lookup fails.
  const slug = item?.problem_slug ?? "";
  const catalogQuery = useCachedQuery(
    slug ? ["catalog-by-slugs", slug] : null,
    () => getCatalogBySlugs([slug]),
    { freshForMs: 10 * 60_000 }
  );
  const catalogRow = catalogQuery.data?.[0] ?? null;
  const meta: ProblemMeta | null = catalogRow
    ? { number: String(catalogRow.question_id), pattern: catalogRow.topics?.[0] ?? null }
    : null;

  const loading = itemQuery.isLoading || chainQuery.isLoading;
  const notFound =
    (!itemQuery.isLoading && itemQuery.data === null) || !!itemQuery.error || !!chainQuery.error;

  useEffect(() => {
    track("invite_opened", { challenge_id: params.id });
  }, [params.id]);

  if (loading) return <ChallengeLinkSkeleton />;
  if (notFound || !item) {
    return (
      <ErrorScreen
        variant="inline"
        code="404"
        title="Challenge not found"
        body="This link points to no challenge. It may have been withdrawn."
        actions={[
          { label: "Go to Home", href: "/", primary: true },
          { label: "Browse questions", href: "/practice" },
        ]}
      />
    );
  }

  const isRecipient = user?.id === item.to_user;
  const showNote = !item.spoiler || isRecipient || item.status === "completed";

  const handleAccept = async () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/c/${item.id}`)}`);
      return;
    }
    // The recipient's accept is persisted and the battle carries the challenge
    // id, so solving it completes the challenge and tells the sender. Anyone
    // else just gets the problem as a fresh battle.
    if (isRecipient) {
      try {
        const res = await acceptSuggestion(item.id, user.id);
        if (res.ok) {
          void itemQuery.refresh();
          void invalidate("challenges-for-slug");
        }
      } catch {
        // Not fatal: the battle still starts, accept state retries on next attempt.
      }
    }
    track("challenge_accepted", { suggestion_id: item.id });
    startSolving({
      id: 1,
      title: item.problem_title,
      slug: item.problem_slug,
      difficulty: item.difficulty,
      category: "Squad Challenge",
      ...(isRecipient ? { challengeId: item.id } : {}),
    });
    router.push("/");
  };

  // Hand the composer the problem. The recipient also hands this challenge over
  // as the parent, so passing it on grows the chain; anyone else starts a fresh
  // challenge on the same problem.
  const passHref = `/challenges?${new URLSearchParams({
    problem: item.problem_slug,
    title: item.problem_title,
    difficulty: item.difficulty,
    ...(isRecipient ? { pass: item.id } : {}),
  }).toString()}`;

  const state = chainState(item);
  const beat = fmtClock(item.sender_time_sec);
  const due = dueParts(item.deadline_at);
  const open = item.status !== "completed" && state !== "broken" && state !== "timed_out";
  // Fastest time anyone in the chain set when they sent or passed it on.
  const fastest = chain
    .filter((c) => c.sender_time_sec != null && c.from_profile?.username)
    .sort((a, b) => (a.sender_time_sec ?? 0) - (b.sender_time_sec ?? 0))[0];

  return (
    // Signed out there is no app shell, so ArtifactFrame brings the brand bar and gutters.
    <ArtifactFrame signInHref={`/login?next=${encodeURIComponent(`/c/${item.id}`)}`} className="max-w-[1040px]">
      <div className="select-none space-y-6 md:pt-2">
        <ChallengePass
          item={item}
          viewerId={user?.id}
          meta={meta}
          variant="page"
          headingAs="h1"
          noteVisible={showNote}
          lockedCopy="A hint unlocks when you finish."
          actions={
            <>
              {open && (
                <p className="mb-3 text-[15px] leading-6 tnum">
                  {due ? `Open until ${due.long}, ${due.time}.` : "No deadline."}
                  {!user && " Sign in or sign up to accept it."}
                </p>
              )}
              <div className="flex flex-col items-stretch gap-x-5 gap-y-2 sm:flex-row sm:items-center">
                <Button variant="primary" size="lg" className="w-full sm:w-auto sm:min-w-48" onClick={handleAccept}>
                  {!user ? "Sign in to accept" : isRecipient ? "Accept challenge" : "Solve it too"}
                </Button>
                <button
                  type="button"
                  onClick={() => router.push(passHref)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
                >
                  Pass it on
                </button>
              </div>
              {/* A link can bring someone who has never coded: the question can't be their first page. */}
              {(newCoder === "yes" || newCoder === "unsure") && (
                <Link
                  href="/learn/start"
                  onClick={() => saveStartPoint("zero")}
                  className="mt-2 inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline max-sm:w-full max-sm:justify-center"
                >
                  New to coding? Start here first
                </Link>
              )}
            </>
          }
          after={
            state === "timed_out" && (
              <p className="-mt-2 text-sm leading-6 text-text-secondary">
                The deadline has passed. You can still solve it, or pass it on.
              </p>
            )
          }
        />

        {chain.length > 1 && (
          <section aria-labelledby="chain-heading" className={`${sheetCls} ${sheetPad}`}>
            <SheetHeading
              id="chain-heading"
              title="Who has had this challenge"
              note={
                fastest ? (
                  <>
                    Fastest time so far:{" "}
                    <PersonLink username={fastest.from_profile?.username}>@{fastest.from_profile?.username}</PersonLink>,{" "}
                    {fmtClock(fastest.sender_time_sec)}
                  </>
                ) : beat ? (
                  `Time to beat: ${beat}`
                ) : (
                  "Nobody has set a time yet."
                )
              }
            />
            <ChainTrack chain={chain} viewerId={user?.id} variant="full" className="mt-3" />
          </section>
        )}
      </div>
    </ArtifactFrame>
  );
}
