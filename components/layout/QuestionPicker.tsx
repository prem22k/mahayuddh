"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Check, X } from "lucide-react";
import { problemUrl } from "@/components/ui/ProblemLink";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalShell } from "@/components/ui/ModalShell";
import { EmptyState, ErrorCard, Handoff, Skeleton } from "@/components/ui/States";
import { Repeat, SkeletonLine } from "@/components/skeletons/parts";
import { useCachedQuery } from "@/lib/cache/query";
import { getAllProblems, getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import type { StatusMap } from "@/lib/statusMap";
import type { ListProblem } from "@/types/database";

const FILTERS_KEY = "mahayuddh_picker_filters";

export interface PickerFilters {
  difficulty: string;
  category: string;
}

export function loadPickerFilters(): PickerFilters {
  try {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(FILTERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          difficulty: typeof parsed.difficulty === "string" ? parsed.difficulty : "",
          category: typeof parsed.category === "string" ? parsed.category : "",
        };
      }
    }
  } catch {
    // ignore
  }
  return { difficulty: "", category: "" };
}

export function savePickerFilters(filters: PickerFilters): void {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
    }
  } catch {
    // ignore
  }
}

export interface QuestionCatalog {
  problems: ListProblem[];
  topics: string[];
  statusMap: StatusMap;
  isLoading: boolean;
  error: Error | null;
  refresh: () => void;
}

/**
 * Loads problems and user statuses using the shared client cache.
 * Only fetches while idle (pass isIdle = false when a battle is running).
 */
export function useQuestionCatalog(open: boolean, userId: string | null): QuestionCatalog {
  const all = useCachedQuery(open ? ["all-problems"] : null, getAllProblems, {
    freshForMs: 10 * 60_000,
  });
  const statuses = useCachedQuery(
    open && userId ? ["my-statuses"] : null,
    async () => toStatusMap(await getUserStatusesBySlugs(userId as string))
  );

  const statusMap = statuses.data ?? {};

  // Dedupe catalog by lowercase title_slug, keeping lowest order_index
  const problems = useMemo(() => {
    const rawProblems = all.data ?? [];
    const map = new Map<string, ListProblem>();
    for (const p of rawProblems) {
      const slug = p.title_slug.toLowerCase();
      const existing = map.get(slug);
      if (!existing || p.order_index < existing.order_index) {
        map.set(slug, p);
      }
    }
    return Array.from(map.values());
  }, [all.data]);

  // Distinct category values from the catalog, sorted A-Z
  const topics = useMemo(() => {
    const set = new Set<string>();
    for (const p of problems) {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [problems]);

  const refresh = useCallback(() => {
    void all.refresh();
    void statuses.refresh();
  }, [all, statuses]);

  return {
    problems,
    topics,
    statusMap,
    isLoading: all.isLoading,
    error: (all.error || statuses.error) as Error | null,
    refresh,
  };
}

/** A question to start on: one you haven't solved, or any when you've solved them all. */
function pickOne(problems: ListProblem[], statusMap: StatusMap): ListProblem | undefined {
  const unsolved = problems.filter((p) => statusMap[p.title_slug.toLowerCase()] !== "solved");
  const pool = unsolved.length > 0 ? unsolved : problems;
  return pool[Math.floor(Math.random() * pool.length)];
}

const selectCls =
  "h-11 min-w-0 rounded-md border border-hairline-strong bg-surface px-3 text-[15px] text-text-primary md:h-10";

interface QuestionPickerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: PickerFilters;
  onFilterChange: (filters: PickerFilters) => void;
  catalog: QuestionCatalog;
  /** `lucky` when the reader asked us to choose. */
  onStart: (problem: ListProblem, via: "list" | "lucky") => void;
}

/** Every question in the lists, to search, narrow down and start with the timer on. */
export function QuestionPicker({ isOpen, onClose, filters, onFilterChange, catalog, onStart }: QuestionPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => searchInputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [isOpen]);

  // Unsolved first, then in the lists' own order.
  const matching = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const solved = (p: ListProblem) => (catalog.statusMap[p.title_slug.toLowerCase()] === "solved" ? 1 : 0);
    return catalog.problems
      .filter(
        (p) =>
          (!filters.difficulty || p.difficulty.toLowerCase() === filters.difficulty.toLowerCase()) &&
          (!filters.category || p.category.toLowerCase() === filters.category.toLowerCase()) &&
          p.title.toLowerCase().includes(q)
      )
      .sort((a, b) => solved(a) - solved(b) || a.order_index - b.order_index);
  }, [catalog.problems, catalog.statusMap, filters, searchQuery]);

  if (!isOpen) return null;

  const narrowed = !!(filters.difficulty || filters.category || searchQuery);
  const clear = () => {
    onFilterChange({ difficulty: "", category: "" });
    setSearchQuery("");
  };
  const lucky = () => {
    const p = pickOne(matching, catalog.statusMap);
    if (!p) return;
    window.open(problemUrl(p.title_slug.toLowerCase()), "_blank", "noopener,noreferrer");
    onStart(p, "lucky");
  };

  return (
    <ModalShell
      label="Choose a question"
      onClose={onClose}
      variant="sheet"
      maxWidthClass="max-w-xl"
      panelClassName="p-0 flex flex-col max-h-[88vh] md:h-[640px] md:max-h-[84vh] overflow-hidden"
    >
      <div className="border-b border-hairline-strong px-4 pb-4 pt-6 md:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="type-title text-text-primary">Choose a question</h2>
            <p className="mt-0.5 text-sm leading-5 text-text-secondary">It opens on LeetCode, and your timer starts.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_132px_156px]">
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name"
            aria-label="Search questions by name"
            className="col-span-2 h-11 w-full rounded-md border border-hairline-strong bg-surface px-3 text-[15px] text-text-primary placeholder:text-text-tertiary md:col-span-1 md:h-10"
          />
          <select value={filters.difficulty} onChange={(e) => onFilterChange({ ...filters, difficulty: e.target.value })} aria-label="Difficulty" className={selectCls}>
            <option value="">Any level</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select value={filters.category} onChange={(e) => onFilterChange({ ...filters, category: e.target.value })} aria-label="Topic" className={selectCls}>
            <option value="">Any topic</option>
            {catalog.topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 md:px-6">
        <Handoff
          loading={catalog.isLoading}
          skeleton={
            // As tall as the real rows, so the sheet doesn't jump up when they come.
            <div className="divide-y divide-hairline" aria-hidden>
              <Repeat count={8}>
                {(i) => (
                  <div key={i} className="flex items-center justify-between gap-4 py-2.5">
                    <div className="min-w-0 flex-1">
                      <SkeletonLine className="h-6" bar="h-3.5" width={i % 2 ? "w-3/5" : "w-2/5"} />
                      <SkeletonLine bar="h-2.5" width="w-24" />
                    </div>
                    <Skeleton className="h-4 w-14 shrink-0" />
                  </div>
                )}
              </Repeat>
            </div>
          }
        >
          {catalog.error ? (
            <div className="py-4">
              <ErrorCard message="The questions couldn't load." onRetry={catalog.refresh} />
            </div>
          ) : matching.length === 0 ? (
            <EmptyState
              heading="No question fits"
              body="Try another name, level or topic."
              action={
                <Button variant="secondary" onClick={clear}>
                  Show all questions
                </Button>
              }
            />
          ) : (
            <>
              <ul className="divide-y divide-hairline">
                {matching.slice(0, 100).map((p) => {
                  const slug = p.title_slug.toLowerCase();
                  return (
                    <li key={`${p.id}-${slug}`}>
                      <a
                        href={problemUrl(slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onStart(p, "list")}
                        className="group flex min-h-[44px] items-center justify-between gap-4 py-2.5"
                      >
                        <span className="min-w-0">
                          <span className="block text-[15px] font-semibold leading-6 text-text-primary group-hover:text-pattern">{p.title}</span>
                          <span className="block text-sm leading-5 text-text-secondary">{p.category}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3">
                          {catalog.statusMap[slug] === "solved" && (
                            <Check className="h-4 w-4 text-verified" strokeWidth={2.25} role="img" aria-label="Solved" />
                          )}
                          <DifficultyBadgeNew difficulty={p.difficulty} size="sm" />
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
              {matching.length > 100 && (
                <p className="border-t border-hairline py-3 text-sm leading-5 text-text-secondary tnum">
                  The first 100 of {matching.length}. Search, or choose a level or topic, to see others.
                </p>
              )}
            </>
          )}
        </Handoff>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-hairline-strong bg-surface-raised px-4 py-3 md:px-6">
        <p className="text-sm leading-5 text-text-secondary">{narrowed ? "Can't decide between these?" : "Can't decide?"}</p>
        <Button variant="secondary" className="h-11 border border-hairline-strong bg-surface md:h-10" onClick={lucky} disabled={matching.length === 0}>
          Pick one for me
        </Button>
      </div>
    </ModalShell>
  );
}
