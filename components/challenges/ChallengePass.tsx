"use client";

import React from "react";
import { Pass, PassField } from "@/components/pass/Pass";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { PersonLink } from "@/components/ui/PersonLink";
import type { Suggestion } from "@/types/database";
import { ChallengeStatusChip } from "./ChainTrack";
import { dueParts, fmtClock, handleOf, shortDate } from "./challengeFormat";

/** Catalog facts for the question; both omitted when the lookup has nothing. */
export interface ProblemMeta {
  number: string | null;
  pattern: string | null;
}

/**
 * The shareable /c/[id] sheet: who challenged whom, which question, the time to
 * beat. Only real fields render: no deadline reads "No deadline", no time reads
 * "Just solve it".
 */
export function ChallengePass({
  item,
  viewerId,
  meta,
  headingAs: Heading = "h2",
  noteVisible,
  lockedCopy,
  actions,
  after,
}: {
  item: Suggestion;
  viewerId?: string | null;
  meta?: ProblemMeta | null;
  variant?: "page";
  headingAs?: "h1" | "h2";
  /** Whether the viewer may read the note (spoiler rules live with the caller). */
  noteVisible: boolean;
  /** Shown instead of the note when it is hidden from this viewer. */
  lockedCopy: string;
  actions: React.ReactNode;
  /** Helper lines under the actions (sign-in hint, past-deadline note). */
  after?: React.ReactNode;
}) {
  const from = (
    <PersonLink username={item.from_profile?.username} className="underline-offset-4 [a&]:text-pattern">
      {handleOf(item.from_profile)}
    </PersonLink>
  );
  const to = (
    <PersonLink username={item.to_profile?.username} className="underline-offset-4 [a&]:text-pattern">
      {handleOf(item.to_profile)}
    </PersonLink>
  );
  const isRecipient = !!viewerId && viewerId === item.to_user;
  const headline = item.from_profile?.username ? (
    <>{from} challenged {isRecipient ? "you" : to}</>
  ) : isRecipient ? (
    "You were challenged"
  ) : (
    <>A squad mate challenged {to}</>
  );
  const beat = fmtClock(item.sender_time_sec);
  const due = dueParts(item.deadline_at);
  const sent = shortDate(item.created_at);
  const note = (item.message ?? item.note ?? "").trim();

  const body = (
    <div className="flex flex-col gap-6">
      <div className="min-w-0">
        <Heading className="wrap-break-word font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]/[40px]">
          {headline}
        </Heading>
        <p className="mt-1 text-sm leading-5 text-text-secondary">
          {item.parent_id ? "Passed on" : "Sent to them directly"}
          {sent ? `, ${sent}` : ""}
        </p>
      </div>

      <div className="border-y border-hairline py-4">
        <p className="wrap-break-word type-title text-text-primary">{item.problem_title}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-5 text-text-secondary">
          <DifficultyBadgeNew difficulty={item.difficulty} />
          {meta?.pattern && <PatternChip label={meta.pattern} />}
          {meta?.number && <span className="tnum">Number {meta.number}</span>}
        </p>
      </div>

      <div>
        <p className="text-sm leading-5 text-text-secondary">{beat ? "Time to beat" : "No time to beat"}</p>
        <p className="type-numeral-xl mt-1 text-text-primary tnum">{beat ?? "Just solve it"}</p>
      </div>

      {noteVisible && note ? (
        <p className="wrap-break-word text-[15px] italic leading-6 text-text-secondary">&ldquo;{note}&rdquo;</p>
      ) : item.spoiler && !noteVisible && note ? (
        <p className="text-[15px] leading-6 text-text-secondary">{lockedCopy}</p>
      ) : null}

      <div>{actions}</div>
      {after}
    </div>
  );

  return (
    <Pass
      body={body}
      stub={
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1 md:gap-y-4">
          <PassField label="From">
            <PersonLink username={item.from_profile?.username} className="-outline-offset-2">
              {handleOf(item.from_profile, "A squad mate")}
            </PersonLink>
          </PassField>
          <PassField label="To">
            <PersonLink username={item.to_profile?.username} className="-outline-offset-2">
              {handleOf(item.to_profile, "A squad mate")}
            </PersonLink>
          </PassField>
          <PassField label="Due">{due ? due.long : "No deadline"}</PassField>
          <PassField label="Status">
            <ChallengeStatusChip item={item} />
          </PassField>
        </div>
      }
      stubClassName="md:w-[220px] md:flex-none md:justify-start"
    />
  );
}
