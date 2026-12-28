"use client";

import Link from "next/link";
import React, { useState } from "react";
import { authInputCls, authLabelCls } from "@/components/auth/AuthChrome";
import { linkCls, Place } from "@/components/leaderboard/PointsTable";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { ruled, SheetHeading } from "@/components/ui/Paper";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import { Skeleton } from "@/components/ui/States";
import { useCachedQuery, useInvalidate, type CachedQuery } from "@/lib/cache/query";
import {
  getSiteRatings,
  getSquadPoints,
  setMyCollege,
  type BoardScope,
  type BoardWindow,
  type getMyCollege,
} from "@/lib/data/leaderboard";
import { dataErrorMessage } from "@/lib/data/errors";
import { SITES } from "@/lib/questions";
import { cn } from "@/lib/utils";

const SHOWN = 5;

/** The first five, and yours if it is further down. */
const topAndMine = <T,>(rows: T[], mine: (row: T) => boolean) => rows.filter((r, i) => i < SHOWN || mine(r));

function Failed({ error, onRetry }: { error: unknown; onRetry: () => unknown }) {
  return (
    <p role="alert" className="flex flex-wrap items-center gap-x-3 text-sm text-text-secondary">
      {dataErrorMessage(error, "That didn't load.")}
      <button type="button" onClick={() => void onRetry()} className={linkCls}>
        Retry
      </button>
    </p>
  );
}

export function SquadsAgainst({ window }: { window: BoardWindow }) {
  const { data, error, refresh } = useCachedQuery(["squad-points", window], () => getSquadPoints(window));
  if (!data) return error ? <div className="mt-8"><Failed error={error} onRetry={refresh} /></div> : null;
  if (data.length < 2) return null;
  return (
    <section aria-labelledby="squads-h" className="mt-8">
      <SheetHeading id="squads-h" title="Squad against squad" note="Points for each member, so a big squad doesn't win by being big." />
      <ul className={cn(ruled, "mt-3 tnum")}>
        {topAndMine(data, (s) => s.is_mine).map((s) => (
          <li key={s.squad_id ?? `${s.place}:${s.name}`} className={cn("flex min-h-[64px] items-center gap-3 px-2 py-2", s.is_mine && "bg-primary-tint")}>
            <span className="w-7 shrink-0 text-[15px] font-semibold text-text-primary">
              <Place place={s.place} />
            </span>
            <span className="min-w-0 flex-1">
              {s.squad_id ? (
                <Link href={`/squad/${s.squad_id}/wall`} className={cn(linkCls, "flex md:min-h-0")}>
                  <span className="truncate">{s.name}</span>
                </Link>
              ) : (
                <span className="block truncate text-[15px] font-semibold leading-6 text-text-primary">{s.name}</span>
              )}
              <span className="block text-sm leading-5 text-text-secondary">
                {[s.is_mine && "Your squad", s.member_count !== null && `${s.member_count} ${s.member_count === 1 ? "member" : "members"}`]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </span>
            <span className="shrink-0 text-[15px] font-semibold text-text-primary">{s.value} each</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Ratings({ scope, squadId, userId, ready }: { scope: BoardScope; squadId: string | null; userId: string | null; ready: boolean }) {
  const { data: rows, error, refresh } = useCachedQuery(ready ? ["site-ratings", scope, squadId] : null, () => getSiteRatings(scope));
  return (
    <section aria-labelledby="ratings-h" className="px-4 py-6 sm:px-8 md:py-8 xl:px-6">
      <SheetHeading id="ratings-h" title="Contest ratings" note="Each site rates on its own scale, so each has its own list. Ratings give no points." />
      <div className="mt-4 space-y-5">
        {!rows ? (
          error ? <Failed error={error} onRetry={refresh} /> : <Skeleton className="h-24 w-full" />
        ) : rows.length === 0 ? (
          <p className="text-[15px] leading-6 text-text-secondary">Nobody here has a contest rating yet. You get one after your first contest.</p>
        ) : (
          (["leetcode", "codeforces", "atcoder"] as const).map((site) => {
            const list = topAndMine(rows.filter((r) => r.site === site), (r) => r.user_id === userId);
            return list.length === 0 ? null : (
              <div key={site}>
                <h3 className="mb-2 text-[15px] font-semibold text-text-primary">{SITES[site]}</h3>
                <ol className={cn(ruled, "tnum")}>
                  {list.map((r) => (
                    <li key={r.user_id} className={cn("flex items-center gap-3 px-1 py-2 text-[15px] leading-6 text-text-primary", r.user_id === userId && "bg-primary-tint")}>
                      <span className="w-6 shrink-0 font-semibold">{r.place}</span>
                      <span className="flex min-w-0 flex-1">
                        <PersonLink username={r.username} className={cn(tallName, "flex min-w-0")}>
                          <span className="truncate">{r.username}</span>
                        </PersonLink>
                        {r.user_id === userId && <span className="shrink-0 whitespace-pre text-text-secondary"> (you)</span>}
                      </span>
                      <span className="shrink-0 font-semibold">{r.rating}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export function College({
  query,
  onFewer,
}: {
  query: CachedQuery<Awaited<ReturnType<typeof getMyCollege>>>;
  /** Too few people are left for a college list. */
  onFewer: () => void;
}) {
  const invalidate = useInvalidate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const { data, error, refresh } = query;

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("college"));
    setBusy(true);
    setMessage(null);
    try {
      await setMyCollege(name);
      const next = await refresh();
      if (next && next.people < 5) onFewer();
      await invalidate("my-college", "points-board", "site-ratings");
      setMessage({ tone: "success", text: "Saved." });
    } catch (err) {
      setMessage({ tone: "error", text: dataErrorMessage(err, "Couldn't save your college. Try again.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="college-h" className="border-t border-hairline-strong px-4 py-6 first:border-t-0 sm:px-8 xl:px-6">
      <h2 id="college-h" className="type-title text-text-primary">Your college</h2>
      {!data ? (
        <div className="mt-2">{error ? <Failed error={error} onRetry={refresh} /> : <Skeleton className="h-24 w-full" />}</div>
      ) : (
        <form onSubmit={save} className="mt-1">
          <p className="mb-3 text-sm leading-5 text-text-secondary wrap-anywhere">
            {!data.college
              ? "When 5 people here share a college, they get their own list."
              : data.people < 5
                ? `${data.college}: ${data.people} of 5 people so far. Ask classmates to type it the same way.`
                : `${data.college}: ${data.people} people.`}
          </p>
          <label htmlFor="college" className={authLabelCls}>
            College name
          </label>
          <input id="college" name="college" defaultValue={data.college ?? ""} className={authInputCls} />
          <p className="mt-2 text-sm leading-5 text-text-secondary">
            People who type the same college see you in its list. Leave it empty to come off it.
          </p>
          <Button type="submit" variant="secondary" className="my-3 min-h-[44px]" disabled={busy}>
            Save college
          </Button>
          {/* Always here, so a screen reader hears the words arrive. */}
          <p role="status" className="text-sm text-verified">
            {message?.tone === "success" && message.text}
          </p>
          {message?.tone === "error" && <FormAlert tone="error">{message.text}</FormAlert>}
        </form>
      )}
    </section>
  );
}
