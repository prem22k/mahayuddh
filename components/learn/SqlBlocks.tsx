"use client";

import React, { createContext, useCallback, useContext, useEffect, useId, useState } from "react";
import { ChevronDown, Play, RotateCcw } from "lucide-react";
import { InlineText } from "@/components/notebook/RichText";
import { compareResults, explainSqlError, runSql, tablesIn, type SqlResult } from "@/lib/sqlRunner";
import type { LessonBlockDoc } from "@/types/database";
import { cn } from "@/lib/utils";

/** The statements that create the course's tables. */
export const SqlSetup = createContext("");

type Outcome = { result: SqlResult | null } | { error: string };

function useSql() {
  const setup = useContext(SqlSetup);
  return useCallback(
    async (sql: string): Promise<Outcome> => {
      try {
        return { result: await runSql(setup, sql) };
      } catch (e) {
        return { error: explainSqlError(e instanceof Error ? e.message : String(e)) };
      }
    },
    [setup]
  );
}

function ResultTable({ result, label, compact }: { result: SqlResult; label: string; compact?: boolean }) {
  return (
    <div
      className={cn("overflow-x-auto rounded-md border border-hairline-strong bg-surface", compact && "max-h-[280px] overflow-y-auto")}
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      <table className={cn("w-full border-collapse text-left", compact ? "text-sm leading-5" : "text-[15px] leading-6")}>
        <thead className={cn(compact && "sticky top-0")}>
          <tr className="border-b border-hairline-strong bg-surface-overlay">
            {result.columns.map((c, i) => (
              <th key={i} scope="col" className={cn("whitespace-nowrap font-mono text-[13px] font-semibold text-text-primary", compact ? "px-2 py-1 md:px-3" : "px-3 py-2")}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((r, i) => (
            <tr key={i} className="border-b border-hairline last:border-b-0">
              {r.map((v, k) => (
                <td key={k} className={cn("whitespace-nowrap tnum", compact ? "px-2 py-1 md:px-3" : "px-3 py-1.5", v === null ? "italic text-text-tertiary" : "text-text-primary")}>
                  {v === null ? "NULL" : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {result.rows.length === 0 && <p className="px-3 py-2 text-[15px] leading-6 text-text-secondary">No rows match.</p>}
    </div>
  );
}

function OutcomeView({ outcome, label, compact }: { outcome: Outcome; label: string; compact?: boolean }) {
  if ("error" in outcome) {
    return <p className="rounded-md border border-error bg-error-tint px-4 py-3 text-[15px] leading-6 text-text-primary">{outcome.error}</p>;
  }
  if (!outcome.result) return <p className="text-[15px] leading-6 text-text-secondary">Done. This statement changes data and returns no rows.</p>;
  return <ResultTable result={outcome.result} label={label} compact={compact} />;
}

export function TableBlock({ table, compact }: { table: string; compact?: boolean }) {
  const run = useSql();
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  useEffect(() => {
    let live = true;
    void run(`select * from ${table}`).then((o) => live && setOutcome(o));
    return () => {
      live = false;
    };
  }, [run, table]);
  return (
    <figure className="flex flex-col gap-2">
      {!compact && <figcaption className="font-mono text-sm font-semibold leading-5 text-text-primary">{table}</figcaption>}
      {outcome ? <OutcomeView outcome={outcome} label={`The ${table} table`} compact={compact} /> : <p className="text-[15px] leading-6 text-text-secondary">Loading the table…</p>}
    </figure>
  );
}

function Editor({ value, onChange, onRun, label }: { value: string; onChange: (v: string) => void; onRun: () => void; label: string }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            onRun();
          }
        }}
        // field-sizing also counts lines that wrap on a phone; browsers without it use rows.
        rows={Math.max(3, value.split("\n").length)}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        className="block field-sizing-content min-h-[98px] w-full resize-y rounded-md border border-hairline-strong bg-well px-4 py-3 font-mono text-base leading-6 text-text-primary focus:border-pattern md:text-[15px]"
      />
    </>
  );
}

export const runButton =
  "inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold leading-5 text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed disabled:opacity-60 md:h-10 md:min-h-0";

/** A query to run, change and run again. In a lesson, `seen` is the SQL above it, and the tables it uses come with it. */
export function SqlPlayground({ query, seen }: { query: string; seen?: string }) {
  const run = useSql();
  const [text, setText] = useState(query);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState(false);
  const go = async (sql: string) => {
    setBusy(true);
    setOutcome(await run(sql));
    setBusy(false);
  };
  return (
    <div className="flex flex-col gap-3">
      {seen !== undefined && <Links sql={query} />}
      <Editor value={text} onChange={setText} onRun={() => void go(text)} label="SQL query" />
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => void go(text)} disabled={busy} className={runButton}>
          <Play className="h-4 w-4" strokeWidth={2} aria-hidden />
          Run
        </button>
        {text !== query && (
          <button
            type="button"
            onClick={() => {
              setText(query);
              setOutcome(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-sm font-medium leading-5 text-text-secondary transition-colors hover:text-text-primary md:h-10 md:min-h-0"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Put it back
          </button>
        )}
      </div>
      <Bench sql={seen === undefined ? "" : query} seen={seen} outcome={outcome} label="Result" />
    </div>
  );
}

/** Which columns tie a query's tables together. */
function Links({ sql }: { sql: string }) {
  const { links } = tablesIn(useContext(SqlSetup), sql);
  if (links.length === 0) return null;
  return (
    <p className="text-[15px] leading-6 text-text-secondary">
      <InlineText text={`${links.map(([a, b]) => `\`${a}\` matches \`${b}\``).join(", and ")}.`} />
    </p>
  );
}

/**
 * What a query gives and what it works on, in one place right under it: the result first, then the tables. One shows at a
 * time, so the query never leaves the screen; a wide page has room for the result beside a single table. Tables the page
 * has already shown (`seen`, the SQL above this) wait behind their names, so a lesson doesn't repeat them.
 */
function Bench({ sql, seen = "", outcome, label }: { sql: string; seen?: string; outcome: Outcome | null; label: string }) {
  const setup = useContext(SqlSetup);
  const { names } = tablesIn(setup, sql);
  // A pick (null: folded away) lasts until the next run, which shows its result.
  const [pick, setPick] = useState<{ name: string | null; on: Outcome | null } | null>(null);
  if (names.length === 0) return <div aria-live="polite">{outcome && <OutcomeView outcome={outcome} label={label} />}</div>;
  const before = tablesIn(setup, seen).names;
  const all = outcome ? [label, ...names] : names;
  const first = !outcome && names.every((n) => before.includes(n)) ? null : all[0];
  const shown = pick && pick.on === outcome ? pick.name : first;
  const beside = names.length === 1;
  const panel = (name: string, body: React.ReactNode) => (
    <div key={name} className={cn("flex min-w-0 max-w-full flex-col gap-1", name !== shown && (beside ? "max-md:hidden" : "hidden"))}>
      {beside && <div className={cn("text-sm font-semibold leading-5 text-text-primary max-md:hidden", name !== label && "font-mono")}>{name}</div>}
      {body}
    </div>
  );
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label="Result and tables" className={cn("flex gap-1 overflow-x-auto border-b border-hairline-strong", shown && beside && "md:hidden")}>
        {all.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === shown}
            onClick={() => setPick({ name: name === shown ? null : name, on: outcome })}
            className={cn(
              "inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1 border-b-2 px-3 text-sm font-semibold leading-5",
              name !== label && "font-mono",
              name === shown ? "border-pattern text-text-primary" : "border-transparent text-pattern"
            )}
          >
            {name}
            {!shown && <ChevronDown className="h-4 w-4" strokeWidth={1.75} aria-hidden />}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-4 empty:hidden md:flex-row md:flex-wrap md:items-start">
        <div aria-live="polite" className="contents">
          {outcome && shown && panel(label, <OutcomeView outcome={outcome} label={label} compact />)}
        </div>
        {shown && names.map((name) => panel(name, <TableBlock table={name} compact />))}
      </div>
    </div>
  );
}

/** The reader writes the query; it's checked by running it beside the answer. */
export function SqlTask({ block: b }: { block: Extract<LessonBlockDoc, { kind: "sqltask" }> }) {
  const run = useSql();
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [verdict, setVerdict] = useState<{ right: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const uses = `${b.answer}\n${b.look ?? ""}`;

  const check = async () => {
    if (!text.trim()) return;
    setBusy(true);
    // On its own line, so a comment at the end of the answer can't swallow it.
    const tail = b.look ? `\n;\n${b.look}` : "";
    const [mine, theirs] = [await run(text.replace(/;\s*$/, "") + tail), await run(b.answer.replace(/;\s*$/, "") + tail)];
    setOutcome(mine);
    if ("error" in mine) setVerdict(null);
    else {
      const wrong = compareResults(mine.result, "error" in theirs ? null : theirs.result, !!b.ordered);
      setVerdict({ right: !wrong, text: wrong ?? "That's it." });
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-pattern-tint p-4 md:p-6">
      <p className="text-base leading-[26px] text-text-primary">
        <InlineText text={b.task} />
      </p>
      <Links sql={uses} />
      <Editor
        value={text}
        onChange={(v) => {
          setText(v);
          setVerdict(null);
        }}
        onRun={() => void check()}
        label="Your query"
      />
      <button type="button" onClick={() => void check()} disabled={busy || !text.trim()} className={cn(runButton, "self-start")}>
        <Play className="h-4 w-4" strokeWidth={2} aria-hidden />
        Check my query
      </button>
      <div aria-live="polite" className="empty:hidden">
        {verdict && (
          <p className="text-[15px] leading-6 text-text-primary">
            <span className={cn("font-semibold", verdict.right ? "text-verified" : "text-error")}>{verdict.right ? "Right." : "Not yet."}</span> {verdict.text}
          </p>
        )}
      </div>
      <Bench sql={uses} outcome={outcome} label="Your result" />
    </div>
  );
}
