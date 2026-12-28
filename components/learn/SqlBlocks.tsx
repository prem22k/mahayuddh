"use client";

import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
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

type TableLook = { label: string; compact?: boolean; empty?: string };

function ResultTable({ result, label, compact, empty = "No rows match." }: { result: SqlResult } & TableLook) {
  return (
    <div
      className={cn("overflow-x-auto rounded-md border border-hairline-strong bg-surface", compact && "max-h-[var(--rows,280px)] overflow-y-auto")}
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      <table className={cn("w-full border-collapse text-left", compact ? "text-sm leading-5" : "text-[15px] leading-6")}>
        <thead className={cn(compact && "sticky top-0")}>
          <tr className="border-b border-hairline-strong bg-surface-overlay">
            {result.columns.map((c, i) => (
              <th key={i} scope="col" className={cn("whitespace-nowrap font-mono text-[13px] font-semibold text-text-primary", compact ? "px-2 py-1" : "px-3 py-2")}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((r, i) => (
            <tr key={i} className="border-b border-hairline last:border-b-0">
              {r.map((v, k) => (
                <td key={k} className={cn("whitespace-nowrap tnum", compact ? "px-2 py-1" : "px-3 py-1.5", v === null ? "italic text-text-tertiary" : "text-text-primary")}>
                  {v === null ? "NULL" : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {result.rows.length === 0 && <p className="px-3 py-2 text-[15px] leading-6 text-text-secondary">{empty}</p>}
    </div>
  );
}

function OutcomeView({ outcome, ...look }: { outcome: Outcome } & TableLook) {
  if ("error" in outcome) {
    return <p className="rounded-md border border-error bg-error-tint px-4 py-3 text-[15px] leading-6 text-text-primary">{outcome.error}</p>;
  }
  if (!outcome.result) return <p className="text-[15px] leading-6 text-text-secondary">Done. This statement changes data and returns no rows.</p>;
  return <ResultTable result={outcome.result} {...look} />;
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
      {outcome ? <OutcomeView outcome={outcome} label={`The ${table} table`} compact={compact} empty="No rows in it yet." /> : <p className="text-[15px] leading-6 text-text-secondary">Loading the table…</p>}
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

/** Tells the lesson a result has come out, so it can be brought into view. */
export const RESULT_EVENT = "sqlresult";
function useResultEvent(outcome: Outcome | null) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (outcome) ref.current?.dispatchEvent(new Event(RESULT_EVENT, { bubbles: true }));
  }, [outcome]);
  return ref;
}

/** A query to run, change and run again. */
export function SqlPlayground({ query, compact }: { query: string; compact?: boolean }) {
  const run = useSql();
  const [text, setText] = useState(query);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState(false);
  const result = useResultEvent(outcome);
  const go = async (sql: string) => {
    setBusy(true);
    setOutcome(await run(sql));
    setBusy(false);
  };
  return (
    <div className="flex flex-col gap-3">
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
      <div ref={result} aria-live="polite">
        {outcome && <OutcomeView outcome={outcome} label="Result" compact={compact} />}
      </div>
    </div>
  );
}

/** Which columns tie a query's tables together. */
export function TableLinks({ sql }: { sql: string }) {
  const { links } = tablesIn(useContext(SqlSetup), sql);
  if (links.length === 0) return null;
  return (
    <p className="text-[15px] leading-6 text-text-secondary">
      <InlineText text={`${links.map(([a, b]) => `\`${a}\` matches \`${b}\``).join(", and ")}.`} />
    </p>
  );
}

/** The reader writes the query; it's checked by running it beside the answer. */
export function SqlTask({ block: b }: { block: Extract<LessonBlockDoc, { kind: "sqltask" }> }) {
  const run = useSql();
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [verdict, setVerdict] = useState<{ right: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const result = useResultEvent(outcome);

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
      <TableLinks sql={`${b.answer}\n${b.look ?? ""}`} />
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
      <div ref={result} aria-live="polite" className="flex flex-col gap-3 empty:hidden">
        {verdict && (
          <p className="text-[15px] leading-6 text-text-primary">
            <span className={cn("font-semibold", verdict.right ? "text-verified" : "text-error")}>{verdict.right ? "Right." : "Not yet."}</span> {verdict.text}
          </p>
        )}
        {outcome && <OutcomeView outcome={outcome} label="Your result" compact />}
      </div>
    </div>
  );
}
