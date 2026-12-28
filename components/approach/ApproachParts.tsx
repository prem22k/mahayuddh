import React from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { DifficultyBadgeNew, PatternChip, SelfReportedBadge, VerifiedBadge } from "@/components/ui/Badge";
import { PersonLink } from "@/components/ui/PersonLink";
import { InlineText } from "@/components/notebook/RichText";
import { visibilityLabel } from "@/components/notebook/noteMeta";
import { ROADMAP } from "@/content/primers/roadmap";
import { formatDuration } from "@/lib/format";
import type { SolveProof } from "@/components/approach/solveProof";
import type { ApproachVisibility } from "@/types/database";

/**
 * An approach laid out like a lesson page, shared by the signed-in page
 * (/approach/[id]) and the public one (/a/[id]). Each part is a section of one
 * sheet. No hooks, so the server-rendered page can use them directly.
 */
export const approachSheet = "rounded-lg border border-hairline-strong bg-surface shadow-lifted";
export const approachSection = "border-t border-hairline-strong px-4 py-5 sm:px-8 md:py-6";

export function ApproachHeader({
  username,
  avatarUrl,
  visibility,
  createdAt,
  forkCount,
  isOwner = false,
  actions,
  problem,
  pattern,
  proof,
}: {
  username: string;
  avatarUrl?: string | null;
  visibility: ApproachVisibility;
  createdAt: string;
  /** Notebook copies of this approach (trigger-maintained). Hidden at zero. */
  forkCount?: number | null;
  isOwner?: boolean;
  /** Small actions at the end of the author line (share). */
  actions?: React.ReactNode;
  problem: { number: string | null; title: string; difficulty: string | null; href: string };
  pattern: string | null;
  /** The author's own solve of this question; null hides it. */
  proof: SolveProof | null;
}) {
  const time = proof ? formatDuration(proof.seconds) : null;
  // People type the pattern themselves, so only one of ours has a page to open.
  const known = ROADMAP.find((p) => p.pattern.toLowerCase() === pattern?.trim().toLowerCase());
  return (
    <header className="space-y-3 px-4 py-6 sm:px-8 md:py-8">
      <h1 className="break-words font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary md:text-[34px] md:leading-10">
        <Link href={problem.href} className="underline-offset-4 hover:underline">
          {problem.title}
        </Link>
      </h1>
      <div className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
        {problem.number && <span className="tnum">Question {problem.number}</span>}
        {problem.difficulty && <DifficultyBadgeNew difficulty={problem.difficulty} />}
        {pattern && <PatternChip label={pattern} href={known && `/practice/patterns/${known.slug}`} />}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <PersonLink username={username} picture>
            <Avatar name={username} src={avatarUrl} size="md" />
          </PersonLink>
          <p className="min-w-0 break-words text-sm leading-5 text-text-secondary">
            <PersonLink username={username} className="font-semibold text-text-primary">
              @{username}
            </PersonLink>
            {isOwner && " (you)"}
            {", "}
            {new Date(createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            {". "}
            {visibilityLabel(visibility)}
            {forkCount != null && forkCount > 0 && `. Forked by ${forkCount}`}
          </p>
        </div>
        {actions}
      </div>
      {proof && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
          {time && (
            <span>
              Solve time <span className="font-semibold text-text-primary tnum">{time}</span>
            </span>
          )}
          {proof.verified ? <VerifiedBadge /> : <SelfReportedBadge />}
        </p>
      )}
    </header>
  );
}

/** The idea, read like the opening of a lesson. */
export function CoreIdea({ text }: { text: string }) {
  return (
    <section className={approachSection}>
      <h2 className="type-title text-text-primary">The idea</h2>
      <p className="mt-3 max-w-[65ch] whitespace-pre-wrap break-words font-display text-[19px] leading-[30px] text-text-primary">
        <InlineText text={text} />
      </p>
    </section>
  );
}

function Rows({ title, rows }: { title: string; rows: [label: string, value: string | null][] }) {
  const filled = rows.filter((r): r is [string, string] => Boolean(r[1]?.trim()));
  if (filled.length === 0) return null;
  return (
    <section className={approachSection}>
      <h2 className="type-title text-text-primary">{title}</h2>
      <dl className="mt-3 divide-y divide-hairline border-y border-hairline">
        {filled.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <dt className="text-[15px] font-semibold leading-6 text-text-primary">{label}</dt>
            <dd className="min-w-0 whitespace-pre-wrap break-words text-[15px] leading-6 text-text-primary">
              <InlineText text={value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ApproachSteps({
  time,
  space,
  keyDetail,
}: {
  time: string | null;
  space: string | null;
  keyDetail: string | null;
}) {
  return (
    <Rows
      title="How it works"
      rows={[
        ["Key detail", keyDetail],
        ["Time", time],
        ["Space", space],
      ]}
    />
  );
}

export function ApproachWatchOut({ edgeCases, mistakes }: { edgeCases: string | null; mistakes: string | null }) {
  return (
    <Rows
      title="Watch out for"
      rows={[
        ["Edge cases", edgeCases],
        ["Mistakes", mistakes],
      ]}
    />
  );
}
