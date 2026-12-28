"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { PersonLink } from "@/components/ui/PersonLink";
import { OverflowMenu, type OverflowItem } from "@/components/practice/OverflowMenu";
import type { Suggestion } from "@/types/database";
import { ChainTrack, ChallengeStatusChip } from "./ChainTrack";
import type { ProblemMeta } from "./ChallengePass";
import { challengeStatus, dueParts, fmtClock, handleOf, shortDate } from "./challengeFormat";

/** The one visible row action; everything else lives in the ⋯ menu. */
export interface RowAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
}

/**
 * One ruled challenge row: the question (a link to the challenge's own page),
 * who sent it to whom, the time to beat and until when, then one action.
 */
export function ChallengeRow({
  item,
  viewerId,
  meta,
  lineage,
  action,
  primary = false,
  menu,
}: {
  item: Suggestion;
  viewerId?: string | null;
  meta?: ProblemMeta | null;
  /** Oldest-first chain ending at this row; the turns are listed when there are 2+. */
  lineage: Suggestion[];
  action: RowAction;
  /** Gold: the one main action on the screen. */
  primary?: boolean;
  menu: OverflowItem[];
}) {
  const isTarget = item.to_user === viewerId;
  const status = challengeStatus(item);
  const fromName = <PersonLink username={item.from_profile?.username}>{handleOf(item.from_profile, "A squad mate")}</PersonLink>;
  const toName = <PersonLink username={item.to_profile?.username}>{handleOf(item.to_profile, "a squad mate")}</PersonLink>;
  const who =
    item.from_user === viewerId ? (
      <>You challenged {isTarget ? "yourself" : toName}</>
    ) : (
      <>{fromName} challenged {isTarget ? "you" : toName}</>
    );
  const time = fmtClock(item.sender_time_sec);
  const due = dueParts(item.deadline_at);
  const note = (item.message ?? item.note ?? "").trim();
  // Same spoiler rule as before: hidden from everyone but the recipient until done.
  const noteHidden = item.spoiler && !isTarget && item.status !== "completed";

  const target = time
    ? item.beat_time
      ? `Time to beat ${time}`
      : `${item.from_user === viewerId ? "Your" : "Their"} time was ${time}`
    : "No time to beat";
  const when =
    status.key === "solved"
      ? shortDate(item.completed_at)
        ? `solved ${shortDate(item.completed_at)}`
        : "solved"
      : status.key === "expired"
        ? `expired ${due?.long ?? ""}`.trim()
        : status.key === "declined"
          ? "declined"
          : due
            ? `due ${due.long}`
            : "no deadline";

  return (
    <li className="py-3.5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              href={`/c/${item.id}`}
              className="min-w-0 wrap-break-word text-[15px] font-semibold leading-6 text-text-primary underline-offset-[3px] hover:underline"
            >
              {item.problem_title}
            </Link>
            <DifficultyBadgeNew difficulty={item.difficulty} size="sm" />
            {meta?.pattern && <PatternChip label={meta.pattern} />}
          </p>
          <p className="wrap-break-word text-sm leading-5 text-text-secondary tnum">
            {who}. {target}, {when}.
          </p>
          {note && !noteHidden && (
            <p className="mt-1 line-clamp-2 wrap-break-word text-sm italic leading-5 text-text-secondary">&ldquo;{note}&rdquo;</p>
          )}
          {note && noteHidden && (
            <p className="mt-1 text-sm leading-5 text-text-secondary">The note stays hidden until they finish.</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 md:shrink-0 md:justify-end">
          <ChallengeStatusChip item={item} className={cn("md:w-20 md:text-right")} />
          <div className="flex items-center gap-2">
            <Button
              variant={primary ? "primary" : "secondary"}
              className="h-11 md:h-10 md:w-28"
              onClick={action.onClick}
              disabled={action.disabled}
              title={action.title}
            >
              {action.label}
            </Button>
            <OverflowMenu items={menu} label={`More for ${item.problem_title}`} />
          </div>
        </div>
      </div>

      {lineage.length >= 2 && (
        <div className="mt-3 md:max-w-md">
          <p className="mb-1 text-sm font-semibold leading-5 text-text-primary">Passed along</p>
          <ChainTrack chain={lineage} viewerId={viewerId} />
        </div>
      )}
    </li>
  );
}
