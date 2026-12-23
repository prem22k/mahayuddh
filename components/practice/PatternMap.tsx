import React from "react";
import Link from "next/link";
import { Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RoadmapEntry } from "@/lib/primerMastery";

/**
 * Every pattern as a tree: each one hangs off the pattern to learn before it
 * (the first of its lesson's prerequisites). Grows left to right where there's
 * room and becomes an indented outline where there isn't (.pattern-map in
 * globals.css). Order is advice, so every node is a link.
 */
export function PatternMap({
  entries,
  prerequisites,
}: {
  entries: RoadmapEntry[];
  prerequisites: Record<string, string[]>;
}) {
  const known = new Set(entries.map((e) => e.slug));
  const parentOf = (e: RoadmapEntry) => prerequisites[e.slug]?.find((p) => known.has(p)) ?? null;
  const next = entries.find((e) => e.written && !e.read && !e.mastered)?.slug;

  const branch = (parent: string | null): React.ReactNode => {
    const children = entries.filter((e) => parentOf(e) === parent);
    if (children.length === 0) return null;
    return (
      <ul>
        {children.map((e) => (
          <li key={e.slug}>
            <Node entry={e} isNext={e.slug === next} />
            {branch(e.slug)}
          </li>
        ))}
      </ul>
    );
  };

  return <div className="pattern-map">{branch(null)}</div>;
}

function Node({ entry: e, isNext }: { entry: RoadmapEntry; isNext: boolean }) {
  const pct = e.progress && e.progress.total > 0 ? (e.progress.solved / e.progress.total) * 100 : 0;
  const state = e.revise ? "Needs revision" : e.mastered ? "Mastered" : e.read ? "Read" : isNext ? "Start here" : null;
  const body = (
    <>
      <span className="flex items-start justify-between gap-1.5">
        <span className="text-[13px] font-semibold leading-[17px]">{e.pattern}</span>
        {e.revise ? (
          <RotateCcw className="mt-px h-3.5 w-3.5 shrink-0 text-error" strokeWidth={2} aria-hidden />
        ) : e.mastered ? (
          <Check className="mt-px h-3.5 w-3.5 shrink-0 text-verified" strokeWidth={2.5} aria-hidden />
        ) : null}
      </span>
      {e.progress && (
        <span className="mt-auto flex items-center gap-2">
          <span className="h-1 flex-1 overflow-hidden rounded-full bg-hairline-strong" aria-hidden>
            <span className="block h-full rounded-full bg-verified" style={{ width: `${pct}%` }} />
          </span>
          <span className="text-[11px] leading-4 tnum">
            {e.progress.solved}/{e.progress.total}
          </span>
        </span>
      )}
      {state && <span className="sr-only">{state}</span>}
    </>
  );
  const cls = "pattern-node flex min-h-[56px] flex-col gap-1.5 rounded-md border px-2.5 py-2 text-text-primary";
  if (!e.written) return <span className={cn(cls, "border-dashed border-hairline-strong text-text-tertiary")}>{body}</span>;
  return (
    <Link
      href={`/practice/patterns/${e.slug}`}
      title={e.blurb}
      className={cn(
        cls,
        "transition-colors",
        isNext
          ? "border-primary-pressed bg-primary hover:bg-primary-hover"
          : e.read || e.mastered
            ? "border-pattern/40 bg-pattern-tint hover:border-pattern"
            : "border-hairline-strong bg-surface hover:border-pattern"
      )}
    >
      {body}
    </Link>
  );
}
