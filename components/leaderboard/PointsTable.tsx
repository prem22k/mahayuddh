"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { PersonLink } from "@/components/ui/PersonLink";
import { useCachedQuery } from "@/lib/cache/query";
import type { PointsRow } from "@/lib/data/leaderboard";
import { syncUserProfileStats } from "@/lib/data/profiles";
import { postConnect, type MySite } from "@/lib/data/siteAccounts";
import { getSquadMates } from "@/lib/data/squads";
import { useLeetCodeSynced } from "@/lib/leetcode/useLeetCodeSynced";
import { countsLine } from "@/lib/pointsWords";
import { profileHref } from "@/lib/profiles/username";
import { CONNECT_SITES } from "@/lib/siteAccounts";
import { syncErrorMessage } from "@/lib/syncError";
import { cn } from "@/lib/utils";

const thCls = "py-2 text-left align-bottom text-sm font-semibold leading-5 text-text-secondary";
export const linkCls =
  "inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline";

export function Place({ place }: { place: number | null }) {
  if (place !== null) return <>{place}</>;
  return (
    <span className="font-normal text-text-tertiary">
      <span aria-hidden>–</span>
      <span className="sr-only">No place yet</span>
    </span>
  );
}

const LEVELS = [
  ["easy", "Easy", "1 point"],
  ["medium", "Medium", "3 points"],
  ["hard", "Hard", "5 points"],
] as const;

export function PointsTable({ rows, userId }: { rows: PointsRow[]; userId: string | null }) {
  const mates = useCachedQuery(["my-squads", "mates"], getSquadMates).data;
  return (
    <table className="w-full border-b border-hairline tnum">
      <thead>
        <tr className="border-b border-hairline-strong">
          <th scope="col" className={cn(thCls, "w-12 pl-2 pr-3 max-sm:pl-1 max-sm:pr-2")}>
            Place
          </th>
          <th scope="col" className={thCls}>
            Name
          </th>
          {LEVELS.map(([key, label, worth]) => (
            <th key={key} scope="col" className={cn(thCls, "hidden whitespace-nowrap pl-4 text-right md:table-cell")}>
              {label}
              <span className="block text-xs font-normal leading-4">{worth}</span>
            </th>
          ))}
          <th scope="col" className={cn(thCls, "pl-3 text-right max-sm:pl-2 max-sm:pr-1")}>
            Points
          </th>
          <th scope="col" className="w-px max-sm:hidden">
            <span className="sr-only">Challenge</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-hairline">
        {rows.map((row) => {
          const mine = row.user_id === userId;
          const challenge = !mine && (
            <Link
              href={`/challenges?to=${row.user_id}`}
              aria-label={`Challenge ${row.username}`}
              // Only a squad mate can be challenged. The space stays, so the table doesn't jump.
              className={cn(linkCls, !mates?.some((m) => m.id === row.user_id) && "invisible")}
            >
              Challenge
            </Link>
          );
          return (
            <tr key={row.user_id} className={cn("h-16", mine && "bg-primary-tint")}>
              <td className="pl-2 pr-3 text-[15px] font-semibold text-text-primary max-sm:pl-1 max-sm:pr-2">
                <Place place={row.place} />
              </td>
              <td className="w-full max-w-0 py-1">
                <span className="flex min-w-0 items-center gap-3">
                  <PersonLink username={row.username} picture className="max-sm:hidden">
                    <Avatar name={row.username} src={row.avatar_url} size="md" />
                  </PersonLink>
                  <span className="min-w-0">
                    <span className="flex min-w-0 items-center">
                      <Link href={profileHref(row.username)} className={cn(linkCls, "min-w-0 md:min-h-0")}>
                        <span className="truncate">{row.username}</span>
                      </Link>
                      {mine && <span className="shrink-0 whitespace-pre text-[15px] text-text-secondary"> (you)</span>}
                    </span>
                    <span className="block text-sm leading-5 text-text-secondary md:hidden">{countsLine(row)}</span>
                  </span>
                </span>
              </td>
              {LEVELS.map(([key]) => (
                <td key={key} className={cn("hidden pl-4 text-right text-[15px] md:table-cell", row[key] ? "text-text-primary" : "text-text-tertiary")}>
                  {row[key]}
                </td>
              ))}
              <td className="pl-3 text-right text-[17px] font-semibold text-text-primary max-sm:py-1 max-sm:pl-2 max-sm:pr-1 max-sm:align-top">
                <span className="max-sm:flex max-sm:h-11 max-sm:items-center max-sm:justify-end">{row.points}</span>
                {/* On a phone its own column would leave no room for names. The margins line it up with the counts. */}
                {challenge && <span className="-mb-1.5 -mt-2.5 flex justify-end sm:hidden">{challenge}</span>}
              </td>
              <td className="pl-6 pr-2 text-right max-sm:hidden">{challenge}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Reads every account you have at once, so one slow site doesn't hold the others. */
export function CheckSolves({ leetcode, sites }: { leetcode: string | null; sites: MySite[] | undefined }) {
  const { user } = useAuth();
  const synced = useLeetCodeSynced();
  /** Sites that have answered, out of the ones we asked. Null when nobody is waiting. */
  const [checked, setChecked] = useState<{ count: number; of: number } | null>(null);
  const [done, setDone] = useState<{ ok: string; errors: string[] } | null>(null);

  const check = async () => {
    if (!user || checked) return;
    setDone(null);
    const jobs: Promise<{ name: string; error: string | null }>[] = (sites ?? []).map(async ({ site }) => {
      const reply = await postConnect({ action: "sync", site });
      const error = reply.status === "synced" ? null : reply.status === "error" ? reply.error : "That didn't work. Try again.";
      return { name: CONNECT_SITES[site].name, error };
    });
    if (leetcode) {
      const fallback = "Could not sync LeetCode stats. Please try again.";
      jobs.unshift(
        syncUserProfileStats(user.id, leetcode).then(
          (ok) => ({ name: "LeetCode", error: ok ? null : "Could not sync LeetCode stats. Check the handle and try again." }),
          async (e) => ({ name: "LeetCode", error: e instanceof Response ? await syncErrorMessage(e, fallback) : fallback })
        )
      );
    }
    setChecked({ count: 0, of: jobs.length });
    const answered = () => setChecked((c) => c && { ...c, count: c.count + 1 });
    const results = await Promise.all(jobs.map((job) => job.finally(answered)));
    await synced();
    const failed = results.filter((r) => r.error);
    const worked = results.filter((r) => !r.error).map((r) => r.name);
    setDone({
      ok: failed.length === 0 && sites ? "Up to date." : worked.length ? `${worked.join(" and ")} up to date.` : "",
      errors: failed.map((r) => `${r.name}: ${r.error}`),
    });
    setChecked(null);
  };
  // One site is either finished or not, so there is nothing to fill.
  const counting = checked && checked.of > 1;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {/* aria-disabled, not disabled: the button keeps the keyboard's place while it works. */}
        <Button
          variant="secondary"
          className="relative grid min-h-[44px] overflow-hidden aria-disabled:cursor-default"
          onClick={() => void check()}
          aria-disabled={!!checked}
        >
          {counting && (
            <span
              aria-hidden
              className="absolute inset-0 bg-verified-tint transition-[clip-path] duration-300 ease-out"
              style={{ clipPath: `inset(0 ${100 - (100 * checked.count) / checked.of}% 0 0)` }}
            />
          )}
          {/* The longest label holds the width. */}
          <span aria-hidden className="invisible col-start-1 row-start-1">
            Check for new solves
          </span>
          <span className="relative col-start-1 row-start-1 tnum">
            {counting ? `${checked.count} of ${checked.of} checked` : checked ? "Checking" : "Check for new solves"}
          </span>
        </Button>
        <span className="text-sm text-text-secondary">We also check every few hours.</span>
      </div>
      <p role="status" className="mt-2 text-sm text-verified">
        {done?.ok}
      </p>
      {done && done.errors.length > 0 && (
        <p role="alert" className="mt-1 text-sm leading-5 text-error">
          {done.errors.join(" ")}
        </p>
      )}
    </div>
  );
}
