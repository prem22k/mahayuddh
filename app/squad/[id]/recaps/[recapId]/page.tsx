import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { safeNext } from "@/lib/safeNext";
import { getPublicRecap } from "@/lib/data/recapPublic";
import { recapShareText } from "@/lib/recap";
import { ShareRow } from "@/components/ui/ShareRow";
import { PostKit } from "@/components/ui/PostKit";
import { TrackVisit } from "@/components/ui/TrackVisit";
import { ArtifactFrame, MemberOnly, VisitorCta } from "@/components/recap/ArtifactChrome";
import { DidNotHappenList, HappenedList, Improvement, Numbers, recapNumbers } from "@/components/recap/RecapBlocks";
import { formatDay, formatRange } from "@/components/recap/recapFormat";
import { sheetCls, SheetHeading } from "@/components/ui/Paper";

export const dynamic = "force-dynamic";

/**
 * One frozen weekly recap, public (Step 20, Bible §31/§32).
 *
 * The list at /squad/[id]/recaps is behind auth; this is the shareable copy.
 * It reads the stored projection only, so the numbers a squad saw when the
 * week closed are the numbers a visitor sees forever after — a recap that
 * silently re-derives itself would change its story every time somebody
 * deleted a battle.
 */
async function load(squadId: string, recapId: string) {
  return getPublicRecap(squadId, recapId);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; recapId: string }>;
}): Promise<Metadata> {
  const { id, recapId } = await params;
  const found = await load(id, recapId);
  if (!found) return { robots: { index: false } };
  const body = found.recap.body_json;
  return {
    title: `${found.squadName} — week of ${body.window.weekStart}`,
    description: body.headline,
    openGraph: {
      title: `${found.squadName} — week of ${body.window.weekStart}`,
      description: body.headline,
    },
  };
}

export default async function PublicRecapPage({
  params,
}: {
  params: Promise<{ id: string; recapId: string }>;
}) {
  const { id: squadId, recapId } = await params;
  const found = await load(squadId, recapId);
  if (!found) notFound();
  const { recap, squadName } = found;
  const body = recap.body_json;

  const path = `/squad/${squadId}/recaps/${recapId}`;
  // Deep-continue (Wave D): the visitor CTA carries ?next=<artifact> through
  // safeNext so auth lands back on this recap. Login already honors ?next=.
  const nextParam = encodeURIComponent(safeNext(path) ?? "/home");
  const shareText = recapShareText({ squadName, body, url: "" }).trim();
  const artifact = { kind: "recap" as const, id: recapId, squadId };

  // Everything below is read off the stored row.
  const weekStart = body.window?.weekStart ?? recap.week_start;
  const weekEnd = body.window?.weekEnd ?? recap.week_end;
  const frozenOn = formatDay(body.generatedAt ?? recap.created_at, { year: true });
  const improvement = body.biggestImprovement;
  const section = "border-t border-hairline-strong px-4 py-6 sm:px-8";

  return (
    <ArtifactFrame signInHref={`/login?next=${nextParam}`} className="max-w-[760px] space-y-6">
      <Suspense fallback={null}>
        <TrackVisit artifact={`recap:${recapId}`} />
      </Suspense>

      <MemberOnly>
        <Link
          href={`/squad/${squadId}/recaps`}
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
        >
          All weekly recaps
        </Link>
      </MemberOnly>

      <article className={`${sheetCls} overflow-hidden`}>
        <header className="px-4 py-6 sm:px-8 md:py-8">
          <h1 className="break-words font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] md:text-[34px] md:leading-10">
            {squadName}&apos;s week, {formatRange(weekStart, weekEnd, { long: true, year: true })}
          </h1>
          <p className="mt-3 break-words type-title text-text-primary">{body.headline}</p>
          <p className="mt-2 text-sm leading-5 text-text-secondary">
            Frozen on {frozenOn}. Nothing is added later: these are the numbers the squad saw when the week closed.
          </p>
          <div className="mt-6">
            <Numbers items={recapNumbers(body)} />
          </div>
        </header>

        {improvement && (
          <section aria-labelledby="improvement" className={section}>
            <SheetHeading id="improvement" title="Biggest improvement this week" />
            <div className="mt-2">
              <Improvement {...improvement} />
            </div>
          </section>
        )}

        {body.entries?.length > 0 && (
          <section aria-labelledby="happened" className={section}>
            <SheetHeading id="happened" title="What happened" />
            <div className="mt-3">
              <HappenedList entries={body.entries} />
            </div>
          </section>
        )}

        {body.empty?.length > 0 && (
          <section aria-labelledby="not-happened" className={section}>
            <SheetHeading id="not-happened" title="What didn't happen" />
            <div className="mt-3">
              <DidNotHappenList lines={body.empty} />
            </div>
          </section>
        )}

        <section aria-labelledby="share" className={`${section} space-y-3 bg-surface-raised`}>
          <SheetHeading id="share" title="Share this recap" />
          <ShareRow expanded path={path} artifact={artifact} text={shareText} />
          <div className="flex flex-wrap items-center gap-2">
            <PostKit imageHref={`${path}/opengraph-image`} path={path} artifact={artifact} text={shareText} />
            {/* The phone share sheet, where there is one. */}
            <div className="md:hidden">
              <ShareRow compact path={path} artifact={artifact} text={shareText} label="Share recap" />
            </div>
          </div>
        </section>
      </article>

      <VisitorCta
        href={`/login?mode=signup&next=${nextParam}`}
        body="Timed solves, checked results, and a weekly recap like this one, for your own squad."
      />
    </ArtifactFrame>
  );
}
