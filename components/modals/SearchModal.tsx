"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, CornerDownLeft, Search } from "lucide-react";
import { getAllProblems } from "@/lib/data/sheets";
import { getCatalogBySlugs, searchCatalogProblems } from "@/lib/data/problems";
import { listPrimers, primerReadMinutes } from "@/lib/data/primers";
import { getActiveSquadMembers } from "@/lib/data/squads";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { StatusGlyph } from "@/components/ui/ProblemRow";
import { ProblemLink } from "@/components/ui/ProblemLink";
import { ModalShell } from "@/components/ui/ModalShell";
import { Avatar } from "@/components/ui/Avatar";
import { ruled } from "@/components/ui/Paper";
import { ListProblem, Primer, Problem } from "@/types/database";
import { useSolving } from "@/components/providers/SolvingProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { cn } from "@/lib/utils";

const NO_PROBLEMS: ListProblem[] = [];
const NO_CATALOG_ROWS: Problem[] = [];
const NO_PRIMERS: Primer[] = [];
const NO_MEMBERS: { id: string; username: string }[] = [];

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ProblemHit {
  id: string | number;
  title: string;
  title_slug: string;
  difficulty: string;
  category: string;
  order_index: number;
  /** LeetCode question number for display. Sheet rows only know their
   * position in the sheet, which is a different number, so it comes from
   * the catalog and stays empty until the catalog says. */
  number?: string;
}

type Item =
  | { kind: "problem"; key: string; problem: ProblemHit }
  | { kind: "primer"; key: string; primer: Primer }
  | { kind: "pattern"; key: string; topic: string }
  | { kind: "person"; key: string; person: { id: string; username: string } }
  | { kind: "action"; key: string; action: PaletteAction };

type GroupId = "problems" | "patterns" | "people" | "actions";
type Filter = "all" | "problems" | "patterns" | "people";

interface PaletteAction {
  label: string;
  hint: string;
  href: string;
  keywords: string;
}

/** Plain navigation: every target is a real route, nothing is promised. */
const ACTIONS: PaletteAction[] = [
  { label: "Home", hint: "Today's question", href: "/home", keywords: "arena home today battle daily" },
  { label: "Learn", hint: "Lessons, from the first line of code", href: "/learn", keywords: "learn lessons courses primers basics" },
  { label: "Practice", hint: "Sheets and patterns", href: "/practice", keywords: "practice sheets problems questions" },
  { label: "Squad", hint: "Goals, streak, wall", href: "/squad", keywords: "squad team invite join" },
  { label: "Feed", hint: "What your squad solved", href: "/feed", keywords: "feed posts discussions squad" },
  { label: "Challenges", hint: "Send or answer a 1v1", href: "/challenges", keywords: "challenge 1v1 duel send" },
  { label: "Leaderboard", hint: "Points this week", href: "/leaderboard", keywords: "leaderboard rank" },
  { label: "Notebook", hint: "Your notes", href: "/notebook", keywords: "notebook notes vault" },
  { label: "SQL practice", hint: "152 questions with hints", href: "/practice/sql", keywords: "sql database queries practice hackerrank" },
  { label: "Companies", hint: "What each hiring test looks like", href: "/companies", keywords: "company companies placement hiring test tcs infosys wipro cognizant accenture capgemini deloitte zoho amazon microsoft flipkart" },
  { label: "Rewind", hint: "Your year in a notebook", href: "/rewind", keywords: "rewind year recap" },
  { label: "Your profile", hint: "Your year, solves, ratings", href: "/profile", keywords: "profile stats" },
  { label: "Settings", hint: "LeetCode, notifications, privacy", href: "/settings", keywords: "settings profile account leetcode notifications privacy" },
];

const GROUP_LABEL: Record<GroupId, string> = {
  problems: "Questions",
  patterns: "Patterns and lessons",
  people: "People",
  actions: "Go to",
};

/** Marks the first match. Neutral weight + underline: gold is reserved. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-text-primary underline decoration-text-tertiary underline-offset-[3px]">
        {text.slice(i, i + q.length)}
      </mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const { startSolving } = useSolving();

  const allProblemsQuery = useCachedQuery(
    isOpen ? ["all-problems"] : null,
    getAllProblems,
    { freshForMs: 10 * 60_000 }
  );
  const problems = allProblemsQuery.data ?? NO_PROBLEMS;
  const loading = allProblemsQuery.isLoading;

  const primersQuery = useCachedQuery(
    isOpen ? ["list-primers"] : null,
    listPrimers,
    { freshForMs: 10 * 60_000 }
  );
  const primers = primersQuery.data ?? NO_PRIMERS;

  const membersQuery = useCachedQuery(
    isOpen ? ["active-squad-members"] : null,
    getActiveSquadMembers
  );
  const members = membersQuery.data ?? NO_MEMBERS;

  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setDebouncedQuery("");
      return;
    }
    const handler = setTimeout(() => {
      setDebouncedQuery(q);
    }, 150);
    return () => clearTimeout(handler);
  }, [query]);

  const catalogSearchQuery = useCachedQuery(
    isOpen && debouncedQuery ? ["search-catalog-problems", debouncedQuery, 40] : null,
    () => searchCatalogProblems(debouncedQuery, 40),
    { freshForMs: 10 * 60_000 }
  );
  const catalogResults = catalogSearchQuery.data ?? NO_CATALOG_ROWS;

  useEffect(() => {
    if (isOpen) {
      restoreFocus.current =
        typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null;
      setTimeout(() => inputRef.current?.focus(), 50);
      setActiveIndex(0);
    } else {
      setQuery("");
      setDebouncedQuery("");
      setFilter("all");
      // Hand focus back to whatever opened the palette (search button, page).
      const el = restoreFocus.current;
      restoreFocus.current = null;
      if (el && typeof el.focus === "function" && document.contains(el)) el.focus();
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return problems.slice(0, 3);
    return problems.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.title_slug.toLowerCase().includes(q) ||
        p.order_index.toString().includes(q)
    );
  }, [problems, query]);

  // LeetCode numbers for the sheet rows on screen (the catalog search only
  // covers rows that also matched it).
  const filteredSlugKey = useMemo(
    () =>
      Array.from(new Set(filtered.slice(0, 50).map((p) => p.title_slug)))
        .sort()
        .join(","),
    [filtered]
  );
  const catalogRowsQuery = useCachedQuery(
    isOpen && filteredSlugKey ? ["catalog-by-slugs", filteredSlugKey] : null,
    () => getCatalogBySlugs(filteredSlugKey.split(",")),
    { freshForMs: 10 * 60_000 }
  );
  const catalogRows = catalogRowsQuery.data ?? NO_CATALOG_ROWS;
  const sheetNumbers = useMemo(() => {
    const map: Record<string, string> = {};
    for (const r of catalogRows) {
      if (r.question_id) map[r.title_slug] = r.question_id;
    }
    return map;
  }, [catalogRows]);

  const combined = useMemo(() => {
    const map = new Map<string, ProblemHit>();

    for (const p of filtered) {
      map.set(p.title_slug, {
        id: p.id,
        title: p.title,
        title_slug: p.title_slug,
        difficulty: p.difficulty,
        category: p.category,
        order_index: p.order_index,
        number: sheetNumbers[p.title_slug],
      });
    }

    for (const c of catalogResults) {
      const existing = map.get(c.title_slug);
      if (existing) {
        existing.number = existing.number ?? (c.question_id || undefined);
        continue;
      }
      map.set(c.title_slug, {
        id: c.question_id || c.title_slug,
        title: c.title,
        title_slug: c.title_slug,
        difficulty: c.difficulty,
        category: c.topics?.[0] || "General",
        order_index: parseInt(c.question_id, 10) || 0,
        number: c.question_id || undefined,
      });
    }

    return Array.from(map.values());
  }, [filtered, catalogResults, sheetNumbers]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const problemItems: Item[] = combined
      .slice(0, 50)
      .map((p) => ({ kind: "problem", key: `p:${p.title_slug}`, problem: p }));
    if (q) {
      const typed = query.trim();
      problemItems.push({
        kind: "action",
        key: "a:search-every-site",
        action: {
          label: `Search every site for '${typed}'`,
          hint: "LeetCode, HackerRank, Codeforces, AtCoder and CSES",
          href: `/practice/all?q=${encodeURIComponent(typed.slice(0, 100))}`,
          keywords: "",
        },
      });
    }

    const patternItems: Item[] = [];
    const peopleItems: Item[] = [];
    if (q) {
      for (const p of primers) {
        if (patternItems.length >= 3) break;
        if (p.title.toLowerCase().includes(q) || p.pattern.toLowerCase().includes(q)) {
          patternItems.push({ kind: "primer", key: `pr:${p.slug}`, primer: p });
        }
      }
      // Hub topics come from primers and from the catalog hits' own topics,
      // so every link lands on a hub that exists.
      const topics = new Set<string>();
      for (const t of [...primers.map((p) => p.pattern), ...catalogResults.flatMap((c) => c.topics ?? [])]) {
        if (t && t.toLowerCase().includes(q)) topics.add(t);
      }
      Array.from(topics)
        .slice(0, 3)
        .forEach((t) => patternItems.push({ kind: "pattern", key: `t:${t}`, topic: t }));

      for (const m of members) {
        if (peopleItems.length >= 5) break;
        if (m.username.toLowerCase().includes(q)) {
          peopleItems.push({ kind: "person", key: `u:${m.id}`, person: m });
        }
      }
    }

    const actionItems: Item[] = (q
      ? ACTIONS.filter((a) => a.label.toLowerCase().includes(q) || a.keywords.includes(q))
      : ACTIONS.slice(0, 4)
    ).map((a) => ({ kind: "action", key: `a:${a.href}`, action: a }));

    const all: { id: GroupId; items: Item[] }[] = [
      { id: "problems", items: problemItems },
      { id: "patterns", items: patternItems },
      { id: "people", items: peopleItems },
      { id: "actions", items: actionItems },
    ];
    return all;
  }, [combined, primers, members, catalogResults, query]);

  const counts = {
    problems: groups[0].items.filter((i) => i.kind === "problem").length,
    patterns: groups[1].items.length,
    people: groups[2].items.length,
  };
  const visibleGroups = groups
    .filter((g) => (filter === "all" ? true : g.id === filter))
    .filter((g) => g.items.length > 0 || (g.id === "problems" && loading));
  const flat = visibleGroups.flatMap((g) => g.items);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, filter]);

  if (!isOpen) return null;

  const handleSelectProblem = (p: ProblemHit) => {
    startSolving({
      id: p.order_index,
      title: p.title,
      slug: p.title_slug,
      difficulty: p.difficulty,
      category: p.category,
    });
    onClose();
  };

  const go = (href: string) => {
    router.push(href);
    onClose();
  };

  const activate = (item: Item) => {
    switch (item.kind) {
      case "problem":
        handleSelectProblem(item.problem);
        return;
      case "primer":
        go(`/primers/${encodeURIComponent(item.primer.slug)}`);
        return;
      case "pattern":
        go(`/patterns/${encodeURIComponent(item.topic)}`);
        return;
      case "person":
        go(`/u/${encodeURIComponent(item.person.username)}`);
        return;
      case "action":
        go(item.action.href);
        return;
    }
  };

  const moveTo = (next: number) => {
    setActiveIndex(next);
    requestAnimationFrame(() => {
      listRef.current
        ?.querySelector<HTMLElement>(`[data-index="${next}"]`)
        ?.scrollIntoView({ block: "nearest" });
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveTo(Math.min(activeIndex + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveTo(Math.max(activeIndex - 1, 0));
    } else if (e.key === "Enter") {
      const item = flat[activeIndex];
      if (item) {
        e.preventDefault();
        activate(item);
      }
    }
  };

  const q = query.trim();
  const total = counts.problems + counts.patterns + counts.people;
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: total },
    { id: "problems", label: "Questions", count: counts.problems },
    { id: "patterns", label: "Patterns", count: counts.patterns },
    { id: "people", label: "Squad", count: counts.people },
  ];

  const optionId = (i: number) => `palette-opt-${i}`;
  const rowCls = (active: boolean) =>
    cn(
      "group flex min-h-[52px] cursor-pointer items-center gap-3 px-4 py-2.5",
      active && "bg-primary-tint"
    );
  const titleCls = "block truncate text-[15px] font-semibold text-text-primary";
  const detailCls = "block truncate text-sm text-text-secondary";
  const enterHint = (active: boolean) =>
    active ? (
      <kbd className="kbd hidden md:inline-flex" aria-hidden>
        <CornerDownLeft className="h-3 w-3" strokeWidth={1.5} />
      </kbd>
    ) : null;

  let index = -1;

  return (
    <ModalShell
      label="Search questions, patterns, people and pages"
      onClose={onClose}
      zIndexClass="z-300"
      maxWidthClass="max-w-[640px]"
      alignTop
      panelClassName="overflow-hidden rounded-lg p-0 max-md:rounded-xl"
    >
      <div className="flex h-14 items-center gap-3 border-b border-hairline-strong px-4">
        <Search className="h-5 w-5 shrink-0 text-text-secondary" strokeWidth={1.5} aria-hidden />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search questions, lessons, people…"
          className="h-full w-full bg-transparent text-[15px] text-text-primary placeholder:text-text-tertiary focus:outline-hidden"
          aria-label="Search"
          role="combobox"
          aria-expanded={flat.length > 0}
          aria-controls="palette-results"
          aria-autocomplete="list"
          aria-activedescendant={flat.length > 0 ? optionId(activeIndex) : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        <kbd className="kbd shrink-0">esc</kbd>
      </div>

      {q && (
        <div
          role="group"
          aria-label="Filter results"
          className="flex items-center gap-4 overflow-x-auto border-b border-hairline-strong px-4 scrollbar-none"
        >
          {filters.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setFilter(f.id);
                  inputRef.current?.focus();
                }}
                className={cn(
                  "h-11 shrink-0 cursor-pointer border-b-2 text-sm md:h-10",
                  on
                    ? "border-text-primary font-semibold text-text-primary"
                    : "border-transparent text-text-secondary hover:text-text-primary"
                )}
              >
                {f.label} <span className="text-text-tertiary tnum">{f.count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        ref={listRef}
        id="palette-results"
        role="listbox"
        aria-label="Results"
        className="max-h-[max(240px,min(60vh,calc(100dvh-20vw-13rem)))] overflow-y-auto"
      >
        {visibleGroups.length === 0 ? (
          <p className="px-4 py-8 text-[15px] leading-6 text-text-secondary">
            Nothing matches &lsquo;{query}&rsquo;. Search covers questions, patterns,
            lessons and people in your squad.
          </p>
        ) : (
          visibleGroups.map((g) => (
            <div key={g.id} role="group" aria-label={GROUP_LABEL[g.id]} className="border-t border-hairline-strong first:border-t-0">
              <div className="bg-surface-raised px-4 py-2 text-sm font-semibold text-text-secondary">
                {GROUP_LABEL[g.id]}
              </div>
              {g.id === "problems" && loading ? (
                <div className="space-y-2 px-4 py-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="skeleton h-11 w-full" />
                  ))}
                </div>
              ) : (
                <div className={ruled}>
                {g.items.map((item) => {
                  index += 1;
                  const i = index;
                  const active = i === activeIndex;
                  const common = {
                    id: optionId(i),
                    role: "option" as const,
                    "aria-selected": active,
                    "data-index": i,
                    onClick: () => activate(item),
                    onMouseEnter: () => setActiveIndex(i),
                    className: rowCls(active),
                  };

                  if (item.kind === "problem") {
                    const p = item.problem;
                    return (
                      <div key={item.key} {...common}>
                        <StatusGlyph status="none" />
                        <div className="min-w-0 flex-1 md:flex md:items-center md:gap-3">
                          <span className={cn(titleCls, "md:min-w-0 md:flex-1")}>
                            <Highlight text={p.title} query={q} />
                          </span>
                          <span className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 md:mt-0 md:shrink-0 md:flex-nowrap">
                            {p.number && (
                              <span className="shrink-0 text-sm text-text-tertiary tnum">
                                No. {p.number}
                              </span>
                            )}
                            <DifficultyBadgeNew difficulty={p.difficulty} size="sm" />
                            <PatternChip label={p.category} className="whitespace-nowrap" />
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {enterHint(active)}
                          <ProblemLink
                            slug={p.title_slug}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-text-tertiary hover:text-text-primary md:h-8 md:w-8"
                          />
                        </div>
                      </div>
                    );
                  }

                  if (item.kind === "person") {
                    const m = item.person;
                    return (
                      <div key={item.key} {...common}>
                        <Avatar name={m.username} size="md" />
                        <div className="min-w-0 flex-1">
                          <span className={titleCls}>
                            <Highlight text={m.username} query={q} />
                          </span>
                          <span className={detailCls}>@{m.username}</span>
                        </div>
                        <span className="flex shrink-0 items-center gap-1.5">
                          {enterHint(active)}
                          <a
                            href={`/challenges?to=${m.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              go(`/challenges?to=${m.id}`);
                            }}
                            className="inline-flex h-11 items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:h-8"
                          >
                            Challenge
                          </a>
                        </span>
                      </div>
                    );
                  }

                  let title: string;
                  let detail: string;
                  if (item.kind === "primer") {
                    const pr = item.primer;
                    const starters = pr.starter_slugs?.length ?? 0;
                    title = pr.title;
                    detail = `Lesson on ${pr.pattern}, about ${primerReadMinutes(pr)} min to read${
                      starters > 0 ? `, ${starters} starter ${starters === 1 ? "question" : "questions"}` : ""
                    }`;
                  } else if (item.kind === "pattern") {
                    title = item.topic;
                    detail = "Pattern page";
                  } else {
                    title = item.action.label;
                    detail = item.action.hint;
                  }

                  return (
                    <div key={item.key} {...common}>
                      <div className="min-w-0 flex-1">
                        <span className={titleCls}>
                          <Highlight text={title} query={q} />
                        </span>
                        <span className={detailCls}>{detail}</span>
                      </div>
                      {enterHint(active)}
                    </div>
                  );
                })}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="flex items-center gap-3 border-t border-hairline-strong bg-surface-raised px-4 py-3 text-[13px] text-text-tertiary md:gap-4">
        <span className="flex items-center gap-1.5">
          <kbd className="kbd" aria-hidden>
            <ArrowUp className="h-3 w-3" strokeWidth={1.5} />
          </kbd>
          <kbd className="kbd" aria-hidden>
            <ArrowDown className="h-3 w-3" strokeWidth={1.5} />
          </kbd>
          <span>
            <span className="md:hidden">move</span>
            <span className="hidden md:inline">to move</span>
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="kbd" aria-hidden>
            <CornerDownLeft className="h-3 w-3" strokeWidth={1.5} />
          </kbd>
          <span>
            <span className="md:hidden">open</span>
            <span className="hidden md:inline">to open</span>
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">esc</kbd>
          <span>
            <span className="md:hidden">close</span>
            <span className="hidden md:inline">to close</span>
          </span>
        </span>
      </div>
    </ModalShell>
  );
}
