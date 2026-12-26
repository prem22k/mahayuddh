"use client";

import React, { useEffect, useId, useState } from "react";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { ruled } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import { searchCatalogProblems } from "@/lib/data/problems";
import type { Problem } from "@/types/database";
import { useCachedQuery } from "@/lib/cache/query";

const NO_PROBLEMS: Problem[] = [];
const linkCls =
  "inline-flex min-h-[44px] cursor-pointer items-center text-left text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-8";

/** Find a question in the library by name or number. */
export function QuestionSearch({
  labelledBy,
  onPick,
  onTyped,
  ref,
  children,
}: {
  labelledBy: string;
  onPick: (p: Problem) => void;
  /** Given, a name the library doesn't know can be used as it was typed. */
  onTyped?: (name: string) => void;
  ref?: React.Ref<HTMLInputElement>;
  /** More links under the results. */
  children?: React.ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState("");
  const q = query.trim();

  useEffect(() => {
    const t = setTimeout(() => setAsked(q.length < 2 ? "" : q), 250);
    return () => clearTimeout(t);
  }, [q]);

  const search = useCachedQuery(
    asked ? ["search-catalog-problems", asked, 6] : null,
    () => searchCatalogProblems(asked, 6),
    { freshForMs: 10 * 60_000 }
  );
  const results = search.data ?? NO_PROBLEMS;
  const searching = q.length >= 2 && (asked !== q || search.isLoading);

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !(e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (searching) return;
            if (results[0]) onPick(results[0]);
            else if (q) onTyped?.(q);
          }
        }}
        ref={ref}
        autoComplete="off"
        aria-labelledby={labelledBy}
        placeholder="Search by name or number"
        className="h-11 w-full rounded-md border border-hairline-strong bg-surface px-3 text-[15px] text-text-primary placeholder:text-text-tertiary"
      />
      {results.length > 0 && (
        <ul className={cn("mt-2", ruled)} aria-label="Matching questions">
          {results.map((r) => (
            <li key={r.title_slug}>
              <button
                type="button"
                onClick={() => onPick(r)}
                className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 text-left hover:bg-surface-overlay"
              >
                <span className="w-10 shrink-0 text-sm text-text-secondary tnum">{r.question_id}</span>
                <span className="min-w-0 flex-1 truncate text-[15px] text-text-primary">{r.title}</span>
                <DifficultyBadgeNew difficulty={r.difficulty} size="sm" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {(searching || !!search.error || (q.length >= 2 && results.length === 0)) && (
        <p role="status" className="pt-2 text-sm leading-5 text-text-secondary">
          {searching
            ? "Searching…"
            : search.error
              ? `Search failed. Try again${onTyped ? ", or use the name as typed" : ""}.`
              : "No question by that name."}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-4">
        {q && onTyped && (
          <button type="button" onClick={() => onTyped(q)} className={linkCls}>
            Use &ldquo;{q}&rdquo; as typed
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

/** One question from the library: the search, then the choice and a way to change it. */
export function QuestionPicker({
  label,
  labelCls,
  value,
  onChange,
}: {
  label: string;
  labelCls: string;
  value: Problem | null;
  onChange: (p: Problem | null) => void;
}) {
  const id = useId();
  return (
    <div>
      <span id={id} className={labelCls}>
        {label}
      </span>
      {value ? (
        <div className="flex items-center justify-between gap-3 border-y border-hairline py-2">
          <div className="min-w-0">
            <p className="truncate text-[15px] leading-6 text-text-primary">{value.title}</p>
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-text-secondary">
              <span className="tnum">Number {value.question_id}</span>
              <DifficultyBadgeNew difficulty={value.difficulty} size="sm" />
            </p>
          </div>
          <button type="button" onClick={() => onChange(null)} className={cn(linkCls, "shrink-0")}>
            Change
          </button>
        </div>
      ) : (
        <QuestionSearch labelledBy={id} onPick={onChange} />
      )}
    </div>
  );
}
