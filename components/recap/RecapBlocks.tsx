import React from "react";
import Link from "next/link";
import { ruled } from "@/components/ui/Paper";
import { formatDuration, titleFromSlug } from "@/lib/format";
import { profileHref } from "@/lib/profiles/username";
import type { RecapBody, RecapEntry } from "@/lib/recap";
import { formatSpeedup } from "./recapFormat";

/**
 * Blocks shared by the weekly recap, the recaps list and the season report.
 *
 * Every block renders values the artifact already holds. A block whose data
 * is absent is left out by the page, never filled with a stand-in.
 */

/** A few big numbers in one ruled row. */
export function Numbers({ items }: { items: { label: string; value: number; note?: string | null }[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(96px,1fr))] gap-x-4 border-y border-hairline-strong">
      {items.map((c) => (
        <div key={c.label} className="flex flex-col py-3">
          <dt className="order-2 text-sm leading-5 text-text-secondary">{c.label}</dt>
          <dd className="order-1 font-display text-[28px] font-semibold leading-9 tnum">{c.value}</dd>
          {c.note && <dd className="order-3 text-[13px] leading-[18px] text-text-secondary tnum">{c.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function recapNumbers(body: RecapBody) {
  return [
    { label: "Solves", value: body.solves },
    { label: "Challenges sent", value: body.challengesSent },
    { label: "Challenges beaten", value: body.challengesCompleted },
    { label: "Approaches", value: body.approachesWritten },
    {
      label: "Asked for help",
      value: body.stuckRequests,
      note: body.stuckRequests > 0 ? `${body.stuckHelped} answered` : null,
    },
  ];
}

/** The biggest improvement as a sentence: who, which question, both stored times. */
export function Improvement({
  username,
  slug,
  fromSec,
  toSec,
}: {
  username: string | null;
  slug: string;
  fromSec: number;
  toSec: number;
}) {
  const faster = formatSpeedup(fromSec, toSec);
  return (
    <p className="break-words text-[15px] leading-6">
      {username ? (
        <Link href={profileHref(username)} className="font-semibold text-pattern underline-offset-[3px] hover:underline">
          @{username}
        </Link>
      ) : (
        "A squad member"
      )}{" "}
      got faster at {titleFromSlug(slug)}:{" "}
      <span className="font-semibold tnum">
        {formatDuration(fromSec)} down to {formatDuration(toSec)}
      </span>
      {faster && <span className="tnum">, {faster}</span>}.
    </p>
  );
}

/** "What happened": the recap's own lines, one ruled row each. */
export function HappenedList({ entries }: { entries: RecapEntry[] }) {
  return (
    <ul className={ruled}>
      {entries.map((e, i) => (
        <li key={`${e.label}-${i}`} className="py-3">
          <p className="break-words text-[15px] font-semibold leading-6">{e.detail}</p>
          <p className="text-sm leading-5 text-text-secondary">{e.label}</p>
        </li>
      ))}
    </ul>
  );
}

/** "What didn't happen": explicitly-empty sections, stated rather than hidden. */
export function DidNotHappenList({ lines }: { lines: string[] }) {
  return (
    <ul className={ruled}>
      {lines.map((line, i) => (
        <li key={`${line}-${i}`} className="py-3 text-[15px] leading-6">
          {line}
        </li>
      ))}
    </ul>
  );
}
