"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ShareRow } from "@/components/ui/ShareRow";
import { SquadRecapsSkeleton } from "@/components/skeletons/SquadRecapsSkeleton";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { ruled, sheetCls, SheetHeading } from "@/components/ui/Paper";
import { Crumbs } from "@/components/learn/Crumbs";
import { Improvement, Numbers, recapNumbers } from "@/components/recap/RecapBlocks";
import { getRecaps, generateRecap, currentWeek } from "@/lib/data/recap";
import { getSquadDetail } from "@/lib/data/squads";
import { dataErrorMessage } from "@/lib/data/errors";
import { recapShareText } from "@/lib/recap";
import { formatRange } from "@/components/recap/recapFormat";
import type { SquadRecap } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const NO_RECAPS: SquadRecap[] = [];

/**
 * Weekly recaps (Step 20, Bible §31/§32).
 *
 * A recap is a frozen projection of one week. The page always says which week
 * it covers, so a shared recap can never be misread as "this is happening
 * now". An empty week gets honest copy and a next action, not zeroes.
 */
export default function SquadRecapsPage() {
  const params = useParams<{ id: string }>();
  const squadId = params.id ?? "";

  const squadDetail = useCachedQuery(
    squadId ? ["squad-detail", squadId] : null,
    () => getSquadDetail(squadId)
  );
  const recapsQuery = useCachedQuery(
    squadId ? ["recaps", squadId] : null,
    () => getRecaps(squadId)
  );
  const invalidate = useInvalidate();

  const recaps = recapsQuery.data ?? NO_RECAPS;
  const squadName = squadDetail.data?.squad.name ?? "Squad";
  const squadSince = squadDetail.data?.squad.created_at ?? null;

  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const generate = async () => {
    setGenerating(true);
    setNotice(null);
    try {
      const body = await generateRecap(squadId, squadName);
      setNotice(
        body.solves === 0
          ? "Written. It was a quiet week, and the recap says so."
          : `Written: ${body.solves} ${body.solves === 1 ? "solve" : "solves"}.`
      );
      await recapsQuery.refresh();
      void invalidate("recaps", "wall");
    } catch (err) {
      setNotice(dataErrorMessage(err, "Couldn't write the recap. Try again."));
    } finally {
      setGenerating(false);
    }
  };

  const loading = squadDetail.isLoading || recapsQuery.isLoading;
  if (loading) return <SquadRecapsSkeleton />;

  const loadError =
    (squadDetail.error && !squadDetail.data) || (recapsQuery.error && !recapsQuery.data)
      ? dataErrorMessage(squadDetail.error || recapsQuery.error, "Couldn't load recaps. Try again.")
      : null;

  if (loadError) {
    return (
      <ErrorCard
        message={loadError}
        onRetry={() => {
          void squadDetail.refresh();
          void recapsQuery.refresh();
        }}
      />
    );
  }

  const week = currentWeek();
  const thisWeek = week.weekStart;
  const [latest, ...archive] = recaps;

  return (
    <div className="mx-auto w-full max-w-[760px] pb-8">
      <Crumbs trail={[[squadName, "/squad"]]} />

      <div className={`${sheetCls} mt-2 overflow-hidden`}>
        <header className="px-4 py-6 sm:px-8 md:py-8">
          <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] md:text-[34px] md:leading-10">
            Weekly recaps
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-text-secondary">
            One page for each week of {squadName}. Anyone in the squad can write this week&apos;s. When the week ends, it&apos;s frozen.
          </p>
          <Button onClick={generate} loading={generating} size="lg" className="mt-5 w-full sm:w-auto">
            {generating ? "Writing this week's recap" : "Write this week's recap"}
          </Button>
          {(generating || notice) && (
            <p role="status" className="mt-3 text-sm leading-5 text-text-secondary tnum">
              {generating ? `Reading the squad's week, ${formatRange(week.weekStart, week.weekEnd)}.` : notice}
            </p>
          )}
        </header>

        {recaps.length === 0 ? (
          <div className="border-t border-hairline-strong px-4 py-6 sm:px-8">
            <EmptyState
              heading="No recaps yet"
              body="A recap sums up one week of what your squad did. Even a quiet week is worth writing down."
            />
          </div>
        ) : (
          <>
            {latest && <LatestRecap squadId={squadId} squadName={squadName} recap={latest} thisWeek={thisWeek} />}

            <section aria-labelledby="earlier" className="border-t border-hairline-strong px-4 py-6 sm:px-8">
              <SheetHeading id="earlier" title="Earlier weeks" />
              {archive.length === 0 ? (
                <p className="mt-2 text-sm leading-5 text-text-secondary">
                  Older weeks show up here once a newer recap is written.
                </p>
              ) : (
                <ul className={`${ruled} mt-3`}>
                  {archive.map((r) => (
                    <li key={r.id}>
                      <ArchiveRow squadId={squadId} recap={r} />
                    </li>
                  ))}
                </ul>
              )}
              {/* Only when it reads true: a squad can't have formed after its oldest recap. */}
              {squadSince && squadSince.slice(0, 10) <= recaps[recaps.length - 1].week_start && (
                <p className="mt-3 text-sm text-text-secondary">Squad formed {monthYear(squadSince)}.</p>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function monthYear(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 7);
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

function ArchiveRow({ squadId, recap }: { squadId: string; recap: SquadRecap }) {
  const body = recap.body_json;
  const start = body.window?.weekStart ?? recap.week_start;
  const end = body.window?.weekEnd ?? recap.week_end;
  return (
    <Link href={`/squad/${squadId}/recaps/${recap.id}`} className="group flex min-h-[56px] items-center gap-3 py-3">
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-6 underline-offset-[3px] group-hover:underline tnum">
          {formatRange(start, end, { year: true })}
        </span>
        <span className="block truncate text-sm leading-5 text-text-secondary">{body.headline}</span>
      </span>
      <span className="shrink-0 text-sm text-text-secondary tnum">
        {body.solves} {body.solves === 1 ? "solve" : "solves"}
      </span>
    </Link>
  );
}

function LatestRecap({
  squadId,
  squadName,
  recap,
  thisWeek,
}: {
  squadId: string;
  squadName: string;
  recap: SquadRecap;
  thisWeek: string;
}) {
  const body = recap.body_json;
  const isThis = recap.week_start === thisWeek;
  const start = body.window?.weekStart ?? recap.week_start;
  const end = body.window?.weekEnd ?? recap.week_end;
  return (
    <section aria-labelledby="latest" className="space-y-4 border-t border-hairline-strong px-4 py-6 sm:px-8">
      <SheetHeading
        id="latest"
        title={isThis ? "This week" : "Latest recap"}
        note={
          <span className="tnum">
            {formatRange(start, end, { long: true })}. {isThis ? "Updates until Sunday." : "Frozen."}
          </span>
        }
      />
      <p className="break-words text-[15px] font-semibold leading-6">{body.headline}</p>
      <Numbers items={recapNumbers(body)} />
      {body.biggestImprovement && <Improvement {...body.biggestImprovement} />}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link
          href={`/squad/${squadId}/recaps/${recap.id}`}
          className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
        >
          Read the whole recap
        </Link>
        <ShareRow
          compact
          path={`/squad/${squadId}/recaps/${recap.id}`}
          artifact={{ kind: "recap", id: recap.id, squadId }}
          text={recapShareText({ squadName, body, url: "" }).trim()}
          className="h-11 px-4 text-sm"
        />
      </div>
    </section>
  );
}
