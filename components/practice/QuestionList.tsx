"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ProblemStatusCell } from "@/components/matrix/ProblemStatusCell";
import { useSiteMark } from "@/components/practice/SiteActions";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { useStatusToggle } from "@/components/practice/useStatusToggle";
import { useAuth } from "@/components/providers/AuthProvider";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { ruled } from "@/components/ui/Paper";
import { StatusGlyph } from "@/components/ui/ProblemRow";
import { useCachedQuery } from "@/lib/cache/query";
import { getVerifiedSolvers } from "@/lib/data/squadActivity";
import type { QuestionResult } from "@/lib/data/questions";
import type { PlatformId } from "@/lib/platforms";
import { siteName, topicById, type ListQuestion } from "@/lib/questions";
import { cn } from "@/lib/utils";

/** How many are solved now: the server's count, corrected for marks made on the rows in view since. */
export function useSolvedCount(data: QuestionResult | undefined) {
  const { ready, solved } = useMyStatuses({ marked: true });
  if (!data) return 0;
  if (!ready) return data.solved;
  const before = new Set(data.solvedKeys);
  return data.rows.reduce((n, r) => n + Number(solved(r.key)) - Number(before.has(r.key)), data.solved);
}

interface Look {
  /** The topic the reader is already filtering by, so rows don't repeat it. */
  inTopic?: string | null;
  /** A pattern's own page: topic and level are already known, so just title and site. */
  compact?: boolean;
}

/** The ring, not its 44px touch area, lines up with the text above. */
const ringEdge = "-ml-[15px] flex shrink-0 md:-ml-[9px]";

/** Questions from any site as ruled rows. */
export function QuestionList({ rows, className, ...look }: { rows: ListQuestion[]; className?: string } & Look) {
  const { user } = useAuth();
  const statuses = useStatusToggle();
  const slugs = rows.filter((r) => r.site === "leetcode").map((r) => r.key);
  const verified = useCachedQuery(user && slugs.length ? ["verified-solved", slugs.join()] : null, () =>
    getVerifiedSolvers(slugs, [user!.id])
  ).data;

  return (
    <ul className={cn("@container", ruled, className)}>
      {rows.map((r) => (
        <li key={r.key} className="flex min-h-14 items-center gap-3 py-1.5">
          {r.site === "leetcode" ? (
            <>
              <span className={ringEdge}>
                <ProblemStatusCell
                  status={statuses.data?.[r.key] ?? "unsolved"}
                  verified={verified?.has(r.key)}
                  size="sm"
                  slug={r.key}
                  onToggle={(next) => statuses.toggle(r.key, next)}
                />
              </span>
              <Columns row={r} {...look} />
            </>
          ) : (
            <MarkedRow row={r} {...look} />
          )}
        </li>
      ))}
    </ul>
  );
}

/** A question from another site: the circle is a button that marks it, unless that site told us itself. */
function MarkedRow({ row, ...look }: { row: ListQuestion } & Look) {
  const { ready, done, drawn, proven, busy, message, toggle } = useSiteMark({
    site: row.site as PlatformId,
    slug: row.key,
    title: row.title,
    url: row.url,
    difficulty: row.level,
  });
  if (proven)
    return (
      <>
        <span title={`${siteName(row)} says you solved this.`} className={cn(ringEdge, "h-11 min-w-11 items-center justify-center md:h-8 md:min-w-8")}>
          <StatusGlyph status="verified" />
        </span>
        <Columns row={row} {...look} />
      </>
    );
  const label = done ? `Undo: ${row.title} is marked as solved` : `Mark ${row.title} as solved`;

  return (
    <>
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={!ready || busy}
        aria-label={label}
        aria-pressed={done}
        title={done ? "Solved, marked by you. Click to undo." : "Not solved yet. Click to mark solved."}
        className={cn(ringEdge, "h-11 min-w-11 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-surface-overlay disabled:cursor-default disabled:opacity-60 md:h-8 md:min-w-8")}
      >
        <StatusGlyph status={done ? "self-reported" : "none"} drawn={drawn} />
      </button>
      <Columns row={row} {...look} />
      <span role="status" className={message?.bad ? "max-w-[20ch] shrink-0 text-[13px] leading-4 text-error" : "sr-only"}>
        {message?.text}
      </span>
    </>
  );
}

const titleCls = "text-base font-medium leading-6 text-text-primary underline-offset-[3px] hover:underline";

/** Title, then what it's about, how hard and where. One column each when there's room, else under the title. */
function Columns({ row, inTopic, compact }: { row: ListQuestion } & Look) {
  const topics = row.topics.filter((id) => id !== inTopic).slice(0, 2).map((id) => topicById.get(id)!);
  const site = siteName(row);

  return (
    <div className="flex min-w-0 flex-1 flex-col @xl:flex-row @xl:items-center @xl:gap-3">
      <span className="min-w-0 flex-1 break-words">
        {row.site === "leetcode" ? (
          <Link href={`/practice/${row.key}`} className={cn(titleCls, "inline-flex min-h-[44px] items-center md:min-h-0")}>
            {row.title}
          </Link>
        ) : (
          <a href={row.url} target="_blank" rel="noopener noreferrer" className={cn(titleCls, "inline-flex min-h-[44px] items-center gap-1.5 md:min-h-0")}>
            {row.title}
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-text-tertiary" strokeWidth={1.75} aria-label={`opens ${site}`} />
          </a>
        )}
        {row.code && <span className="ml-2 whitespace-nowrap text-[13px] leading-5 text-text-tertiary tnum">{row.code}</span>}
      </span>
      {!compact && (
        <>
          <span className="hidden w-[180px] shrink-0 text-[13px] leading-5 text-text-secondary @xl:block">
            {topics.map((t, i) => (
              <React.Fragment key={t.id}>
                {i > 0 && ", "}
                {t.pattern ? (
                  <Link href={`/practice/patterns/${t.id}`} className="text-pattern underline-offset-[3px] hover:underline">
                    {t.name}
                  </Link>
                ) : (
                  t.name
                )}
              </React.Fragment>
            ))}
          </span>
          <span className="hidden w-[72px] shrink-0 @xl:block">{row.level && <DifficultyBadgeNew difficulty={row.level} size="sm" />}</span>
        </>
      )}
      <span className="hidden w-[88px] shrink-0 text-[13px] leading-5 text-text-secondary @xl:block">{site}</span>
      <span className="text-[13px] leading-5 text-text-secondary @xl:hidden">{row.level && !compact ? `${site}, ${row.level}` : site}</span>
    </div>
  );
}
