import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { safeNext } from "@/lib/safeNext";
import { getSeasonResult, type SeasonResult } from "@/lib/data/seasonResult";
import { ShareRow } from "@/components/ui/ShareRow";
import { PostKit } from "@/components/ui/PostKit";
import { TrackVisit } from "@/components/ui/TrackVisit";
import { PatternChip } from "@/components/ui/Badge";
import { Progress, sheetCls, SheetHeading } from "@/components/ui/Paper";
import { ArtifactFrame, MemberOnly, VisitorCta } from "@/components/recap/ArtifactChrome";
import { Improvement, Numbers } from "@/components/recap/RecapBlocks";
import { WhoPractised } from "@/components/recap/WhoPractised";
import { daysInclusive, formatRange } from "@/components/recap/recapFormat";

export const dynamic = "force-dynamic";

/**
 * Public season result (§38).
 *
 * The fifth artifact Step 20 asked for and the only one never built. A season is
 * the one thing a squad finishes together, so it is the artifact whose whole
 * point is the group — and a completed season previously had nothing to share.
 *
 * The headline is generated the same way the recap's is: it states what
 * happened, including when a challenge loop never ran.
 */
async function load(squadId: string, seasonId: string) {
  return getSeasonResult(squadId, seasonId);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; seasonId: string }>;
}): Promise<Metadata> {
  const { id, seasonId } = await params;
  const result = await load(id, seasonId);
  if (!result) return { robots: { index: false } };
  return {
    title: `${result.squadName} — ${result.name}`,
    description: result.headline,
    openGraph: {
      title: `${result.squadName} — ${result.name}`,
      description: result.headline,
    },
  };
}

const STATUS_LINE: Record<SeasonResult["status"], string> = {
  complete: "It has ended.",
  active: "It is still running.",
  upcoming: "It hasn't started yet.",
};

export default async function SeasonResultPage({
  params,
}: {
  params: Promise<{ id: string; seasonId: string }>;
}) {
  const { id: squadId, seasonId } = await params;
  const result = await load(squadId, seasonId);
  if (!result) notFound();

  const path = `/squad/${squadId}/seasons/${seasonId}`;
  // Deep-continue (Wave D): the visitor CTA carries ?next=<artifact> through
  // safeNext so auth lands back on this season. "Back to squad" stays a member
  // nav to the auth-walled hub — a ?next= there would be dropped by the hub —
  // so the deep-continue lives on Start your squad. Login honors ?next=.
  const nextParam = encodeURIComponent(safeNext(path) ?? "/home");
  const shareText = `${result.squadName} — ${result.name}: ${result.headline}`;
  const artifact = { kind: "season" as const, id: seasonId, squadId };

  // Calendar arithmetic on the season's own dates: how long it runs, how much
  // of it has elapsed, and how much is left. No new measurements.
  const today = new Date().toISOString().slice(0, 10);
  const lastDay = result.endsAt && result.endsAt.slice(0, 10) < today ? result.endsAt : today;
  const seasonDays = result.endsAt ? daysInclusive(result.startsAt, result.endsAt) : null;
  const elapsedDays = result.status === "upcoming" ? null : daysInclusive(result.startsAt, lastDay);
  const daysLeft =
    result.status === "active" && result.endsAt ? daysInclusive(today, result.endsAt) : null;
  const activeDaysOf = result.status === "complete" ? seasonDays : elapsedDays;

  const op = result.objectiveProgress;
  const pattern = op?.pattern ?? result.objectivePattern;
  const patternLabel = pattern ? pattern.charAt(0).toUpperCase() + pattern.slice(1) : null;
  const met = op ? op.done >= op.target : false;
  const goalState = !op
    ? null
    : met
      ? "Goal met."
      : result.status === "complete"
        ? "Goal missed."
        : result.status === "active"
          ? daysLeft
            ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left.`
            : "In progress."
          : "Not started.";

  const stats = [
    { label: "Solves", value: result.solves },
    { label: "Questions", value: result.problems },
    { label: "Challenges sent", value: result.challengesSent },
    { label: "Challenges beaten", value: result.challengesCompleted },
    { label: "Approaches", value: result.approachesWritten },
    { label: "Active days", value: result.activeDays, note: activeDaysOf != null ? `of ${activeDaysOf}` : null },
  ];

  const best = result.bestImprovement;
  const section = "border-t border-hairline-strong px-4 py-6 sm:px-8";

  return (
    <ArtifactFrame signInHref={`/login?next=${nextParam}`} className="max-w-[760px] space-y-6">
      <Suspense fallback={null}>
        <TrackVisit artifact={`season:${seasonId}`} />
      </Suspense>

      <MemberOnly>
        <Link
          href="/squad"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
        >
          Back to squad
        </Link>
      </MemberOnly>

      <article className={`${sheetCls} overflow-hidden`}>
        <header className="px-4 py-6 sm:px-8 md:py-8">
          <h1 className="break-words font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] md:text-[34px] md:leading-10">
            {result.name}
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-text-secondary">
            A season report for the squad {result.squadName}, {formatRange(result.startsAt, result.endsAt, { year: true })}.{" "}
            {STATUS_LINE[result.status]}
          </p>
          <p className="mt-3 break-words type-title text-text-primary">{result.headline}</p>
          <div className="mt-6">
            <Numbers items={stats} />
          </div>
        </header>

        {(result.objective || op) && (
          <section aria-labelledby="goal" className={section}>
            <SheetHeading id="goal" title="The squad's goal" aside={patternLabel && <PatternChip label={patternLabel} />} />
            {result.objective && <p className="mt-2 break-words text-[15px] leading-6">{result.objective}</p>}
            {op && (
              <div className="mt-3 space-y-2">
                <p className="text-[15px] leading-6 tnum">
                  <span className="font-semibold">
                    {op.done} of {op.target}
                  </span>{" "}
                  {op.pattern && op.filtered ? `${op.pattern} solves` : "solves"}. {goalState}
                </p>
                <Progress
                  value={Math.min(op.done, op.target)}
                  total={op.target}
                  label={`Season goal: ${op.done} of ${op.target}`}
                />
                <p className="text-sm leading-5 text-text-secondary">
                  {op.basis === "parsed"
                    ? "Read from the goal's wording. Set a number as the goal to track it exactly."
                    : op.pattern && !op.filtered
                      ? "The pattern couldn't be matched against our question list, so all solves are counted."
                      : op.filtered
                        ? `Counted from squad solves in this season${op.pattern ? ` matching ${op.pattern}` : ""}.`
                        : "Counted from squad solves in this season."}
                </p>
              </div>
            )}
          </section>
        )}

        {best && (
          <section aria-labelledby="improvement" className={section}>
            <SheetHeading id="improvement" title="Biggest improvement" />
            <div className="mt-2">
              <Improvement {...best} />
            </div>
          </section>
        )}

        {result.members.length > 0 && (
          <section aria-labelledby="who" className={section}>
            <SheetHeading
              id="who"
              title="Who practised"
              note={`${result.members.length} ${result.members.length === 1 ? "member" : "members"} solved something`}
            />
            <div className="mt-3">
              <WhoPractised members={result.members} />
            </div>
          </section>
        )}

        <section aria-labelledby="share" className={`${section} space-y-3 bg-surface-raised`}>
          <SheetHeading id="share" title="Share this season" />
          <ShareRow expanded targets={["x", "linkedin"]} path={path} artifact={artifact} text={shareText} />
          <div className="flex flex-wrap items-center gap-2">
            <PostKit imageHref={`${path}/opengraph-image`} path={path} artifact={artifact} text={shareText} />
            {/* The phone share sheet, where there is one. */}
            <div className="md:hidden">
              <ShareRow compact path={path} artifact={artifact} text={shareText} label="Share season" />
            </div>
          </div>
        </section>
      </article>

      <VisitorCta
        href={`/login?mode=signup&next=${nextParam}`}
        body="Timed solves, checked results, and seasons your squad finishes together."
      />
    </ArtifactFrame>
  );
}
