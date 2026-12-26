"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import { siteLink } from "@/components/practice/HackerRankActions";
import { introAction } from "@/components/practice/PracticeTabs";
import { QuestionList, useSolvedCount } from "@/components/practice/QuestionList";
import { SettingsSwitch } from "@/components/settings/SettingsCard";
import { Button } from "@/components/ui/Button";
import { ModalShell } from "@/components/ui/ModalShell";
import { sheetPad } from "@/components/ui/Paper";
import { EmptyState, ErrorCard, Skeleton } from "@/components/ui/States";
import { useCachedQuery } from "@/lib/cache/query";
import { getQuestionPage, getQuestions } from "@/lib/data/questions";
import { LEVELS, PAGE_SIZE, SITES, TOPICS, type QuestionRow } from "@/lib/questions";
import { cn } from "@/lib/utils";

const FILTERS = ["q", "site", "topic", "level", "todo"] as const;

/** A native select drawn like the inputs, the same in every browser. */
function Select({ label, value, onChange, className, children }: { label: string; value: string; onChange: (value: string) => void; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("relative block min-w-0 sm:w-auto", className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full appearance-none rounded-md border border-hairline-strong bg-well pl-3 pr-9 text-[15px] text-text-primary md:h-10"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" strokeWidth={1.75} aria-hidden />
    </span>
  );
}

export function RowsSkeleton() {
  return (
    <div className={sheetPad} aria-busy="true" aria-label="Loading questions">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="mt-3 h-[148px] w-full sm:h-11 md:h-10" />
      <div className="mt-5 flex flex-col gap-1">
        <Skeleton className="mb-2 h-11 w-full md:h-10" />
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    </div>
  );
}

export function AllQuestions() {
  const router = useRouter();
  const search = useSearchParams();

  // Only what we understand goes to the server, in one order, so the same view is one cache entry.
  const active = new URLSearchParams();
  for (const name of FILTERS) {
    const value = search.get(name);
    if (value) active.set(name, value);
  }
  const params = active.toString();
  const filtered = params !== "";

  /** The address holds the filters, so Back works and a link can be sent. */
  const go = (changes: Partial<Record<(typeof FILTERS)[number], string>>, how: "pushState" | "replaceState" = "pushState") => {
    const next = new URLSearchParams(active);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    const qs = next.toString();
    window.history[how](null, "", qs ? `/practice/all?${qs}` : "/practice/all");
  };

  // The box follows the address when it changes from outside (Back, ⌘K), and the address follows the box.
  const urlQ = search.get("q") ?? "";
  const [text, setText] = useState(urlQ);
  const [sent, setSent] = useState(urlQ);
  const [seen, setSeen] = useState(urlQ);
  // The address catches up a render after we write it, so only react when it moves.
  if (urlQ !== seen) {
    setSeen(urlQ);
    if (urlQ !== sent) {
      setSent(urlQ);
      setText(urlQ);
    }
  }
  useEffect(() => {
    const q = text.trim();
    if (q === sent.trim()) return;
    const timer = setTimeout(() => {
      setSent(q);
      go({ q }, "replaceState");
    }, 200);
    return () => clearTimeout(timer);
  });

  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      e.preventDefault();
      box.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // "Show 50 more" belongs to one view; a new one starts at one page.
  const [more, setMore] = useState({ params, pages: 1 });
  const pages = more.params === params ? more.pages : 1;
  const query = useCachedQuery(["questions", params, pages], () => getQuestions(params, pages));
  // Keep the old rows on screen, faded, until the new ones arrive.
  const [last, setLast] = useState<{ params: string; data: NonNullable<typeof query.data> }>();
  if (query.data && query.data !== last?.data) setLast({ params, data: query.data });
  const data = query.data ?? last?.data;
  const stale = !query.data && !!last && last.params !== params;
  const solved = useSolvedCount(data);

  const [picked, setPicked] = useState<{ row: QuestionRow; only: boolean } | null>(null);
  const [picking, setPicking] = useState(false);
  const [pickNote, setPickNote] = useState<{ params: string; text: string } | null>(null);

  const pick = async (not?: string) => {
    if (picking) return;
    setPicking(true);
    setPickNote(null);
    try {
      const unsolved = new URLSearchParams(active);
      unsolved.set("todo", "1");
      const qs = unsolved.toString();
      const first = await getQuestions(qs);
      if (!first.total) {
        setPicked(null);
        setPickNote({ params, text: "Nothing unsolved fits. Clear a filter and try again." });
        return;
      }
      let at = Math.floor(Math.random() * first.total);
      const rowAt = async (i: number) => {
        const page = Math.floor(i / PAGE_SIZE) + 1;
        const found = page === 1 ? first : await getQuestionPage(`${qs}&page=${page}`);
        return found.rows[i % PAGE_SIZE];
      };
      let row = await rowAt(at);
      if (row?.key === not && first.total > 1) row = await rowAt((at = (at + 1) % first.total));
      if (!row) return;
      if (row.site === "leetcode") router.push(`/practice/${row.key}`);
      else setPicked({ row, only: first.total === 1 });
    } catch {
      setPickNote({ params, text: "Couldn't pick one. Try again." });
    } finally {
      setPicking(false);
    }
  };

  const counted = (name: string, count: number | undefined) =>
    data && !stale ? `${name} (${(count ?? 0).toLocaleString("en-US")})` : name;
  const options = (pattern: boolean) =>
    TOPICS.filter((t) => t.pattern === pattern).map((t) => (
      <option key={t.id} value={t.id}>
        {counted(t.name, data?.counts.topic[t.id])}
      </option>
    ));
  const clear = () => {
    setText("");
    setSent("");
    window.history.pushState(null, "", "/practice/all");
  };

  return (
    <div className={sheetPad}>
      <label className="relative block">
        <span className="sr-only">Search questions</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-tertiary" strokeWidth={1.75} aria-hidden />
        <input
          ref={box}
          type="search"
          value={text}
          maxLength={100}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by name or number"
          autoComplete="off"
          className="h-12 w-full rounded-md border border-hairline-strong bg-well pl-11 pr-3 text-base text-text-primary placeholder:text-text-tertiary"
        />
      </label>

      <div className="mt-3 grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:gap-3">
        <Select label="Topic" className="col-span-2 sm:max-w-[240px]" value={search.get("topic") ?? ""} onChange={(topic) => go({ topic })}>
          <option value="">All topics</option>
          <optgroup label="Patterns">{options(true)}</optgroup>
          <optgroup label="Other topics">{options(false)}</optgroup>
        </Select>
        <Select label="Site" value={search.get("site") ?? ""} onChange={(site) => go({ site })}>
          <option value="">All sites</option>
          {Object.entries(SITES).map(([id, name]) => (
            <option key={id} value={id}>
              {counted(name, data?.counts.site[id])}
            </option>
          ))}
        </Select>
        <Select label="Level" value={search.get("level")?.toLowerCase() ?? ""} onChange={(level) => go({ level })}>
          <option value="">All levels</option>
          {LEVELS.map((l) => (
            <option key={l} value={l.toLowerCase()}>
              {counted(l, data?.counts.level[l])}
            </option>
          ))}
        </Select>
        <span className="flex items-center gap-2 text-[15px] text-text-primary max-sm:-ml-2">
          <SettingsSwitch label="Hide solved" on={search.get("todo") === "1"} onToggle={() => go({ todo: search.get("todo") === "1" ? "" : "1" })} />
          <span aria-hidden>Hide solved</span>
        </span>
        {filtered && (
          <Button variant="ghost" className="h-11 justify-self-end sm:justify-self-auto md:h-10" onClick={clear}>
            Clear
          </Button>
        )}
      </div>

      {query.error && !query.data ? (
        <div className="mt-5">
          <ErrorCard message={query.error instanceof Error ? query.error.message : "Couldn't load the questions."} onRetry={() => void query.refresh()} />
        </div>
      ) : !data ? (
        <div className="mt-5 flex flex-col gap-1" aria-busy="true" aria-label="Loading questions">
          <Skeleton className="mb-2 h-11 w-full md:h-10" />
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <div className={stale ? "opacity-60" : undefined} aria-busy={stale}>
          <div className="mb-3 mt-5 flex items-center justify-between gap-3">
            <p role="status" className="min-w-0 text-[15px] leading-6 text-text-secondary tnum">
              {urlQ && !stale
                ? `${data.total.toLocaleString("en-US")} ${data.total === 1 ? "question matches" : "questions match"} '${urlQ}'.`
                : `${data.total.toLocaleString("en-US")} ${data.total === 1 ? "question" : "questions"}.${solved > 0 ? ` You've solved ${solved.toLocaleString("en-US")}.` : ""}`}
            </p>
            {/* It picks from these results, so it sits with their count. */}
            <button type="button" onClick={() => void pick()} aria-disabled={picking} className={cn(introAction, "h-11 shrink-0 cursor-pointer aria-disabled:opacity-60 md:h-10 md:min-h-0")}>
              {picking ? "Picking..." : "Pick one for me"}
            </button>
          </div>
          <p role="status" className="mb-3 text-sm leading-5 text-text-secondary empty:hidden">
            {pickNote?.params === params ? pickNote.text : ""}
          </p>
          {data.partial && (
            <p className="mb-3 text-sm leading-5 text-error">LeetCode questions can&apos;t be loaded right now. The other sites are all here. Try again in a minute.</p>
          )}
          {data.rows.length ? (
            <QuestionList rows={data.rows} inTopic={search.get("topic")} />
          ) : (
            <EmptyState
              heading={search.get("todo") && data.solved ? "You've solved every question here." : "No question matches that."}
              body={search.get("todo") && data.solved ? "Turn off Hide solved to see them again." : "Try fewer words, or clear the filters."}
              action={
                <Button variant="secondary" onClick={clear}>
                  Clear
                </Button>
              }
            />
          )}
          {data.rows.length < data.total && !stale && (
            <div className="mt-5 flex justify-center">
              <Button variant="secondary" className="h-11 md:h-10" loading={!query.data} onClick={() => setMore({ params, pages: pages + 1 })}>
                Show {Math.min(PAGE_SIZE, data.total - data.rows.length)} more
              </Button>
            </div>
          )}
        </div>
      )}

      {picked && (
        <PickedDialog
          row={picked.row}
          note={pickNote?.params === params ? pickNote.text : ""}
          picking={picking}
          onAgain={picked.only ? undefined : () => void pick(picked.row.key)}
          onClose={() => setPicked(null)}
        />
      )}
    </div>
  );
}

/** A question from another site, named before we send you there. */
function PickedDialog({ row, note, picking, onAgain, onClose }: { row: QuestionRow; note: string; picking: boolean; onAgain?: () => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);

  // ModalShell closes on Esc; keeping the keyboard inside, and giving focus back, is ours to do.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const items = () => Array.from(box.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const all = items();
      const at = all.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      all[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus();
    };
  }, []);

  return (
    <ModalShell label={`Picked for you: ${row.title}`} onClose={onClose} variant="sheet" maxWidthClass="max-w-md">
      <div ref={box}>
        <h2 className="type-title text-text-primary" aria-live="polite">
          {row.title}
        </h2>
        <p className="mt-1 text-[15px] leading-6 text-text-secondary">{row.level ? `${SITES[row.site]}, ${row.level}` : SITES[row.site]}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a href={row.url} target="_blank" rel="noopener noreferrer" className={siteLink}>
            Solve it on {SITES[row.site]}
          </a>
          {onAgain && (
            <Button variant="ghost" className="h-11 md:h-10" aria-disabled={picking} onClick={onAgain}>
              {picking ? "Picking..." : "Pick another"}
            </Button>
          )}
        </div>
        <p role="status" className="mt-3 text-sm leading-5 text-text-secondary empty:hidden">
          {note}
        </p>
      </div>
    </ModalShell>
  );
}
