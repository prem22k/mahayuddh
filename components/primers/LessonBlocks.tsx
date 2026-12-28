"use client";

import React, { useContext, useState } from "react";
import dynamic from "next/dynamic";
import { Check, ChevronDown, X } from "lucide-react";
import type { LessonBlockDoc, LessonDoc } from "@/types/database";
import { CodeTabs, useCodeLang } from "@/components/primers/CodeTabs";
import { SqlPlayground, SqlSetup, SqlTask, TableBlock, TableLinks } from "@/components/learn/SqlBlocks";
import { ShowTable, TableDock, useTablesOpen } from "@/components/learn/TableDock";
import { CellsFigure } from "@/components/primers/CellsFigure";
import { GraphFigure } from "@/components/primers/GraphFigure";
import { Recipe } from "@/components/primers/Recipe";
import { WindowFigure } from "@/components/primers/WindowFigure";
import { InlineText } from "@/components/notebook/RichText";
import { forLang } from "@/lib/lessonCode";
import { tablesIn } from "@/lib/sqlRunner";
import { cn } from "@/lib/utils";

// Starts from what the reader typed last time, which only the browser knows.
const CodeBox = dynamic(() => import("@/components/learn/CodeBox").then((m) => m.CodeBox), {
  ssr: false,
  loading: () => <div className="min-h-[340px] rounded-lg bg-pattern-tint" />,
});

/** The headings a lesson level shows, for the contents list. */
export function lessonHeadings(lesson: LessonDoc): { id: string; label: string }[] {
  return lesson.blocks.flatMap((b, i) => ("heading" in b && b.heading ? [{ id: `part-${i}`, label: b.heading }] : []));
}

/** Minutes at 200 words each, counting everything but the code itself. */
export function lessonReadMinutes(lesson: LessonDoc): number {
  const text = JSON.stringify([lesson.intro, lesson.blocks.map((b) => ("code" in b ? { ...b, code: null } : b))]);
  return Math.max(1, Math.ceil((text.match(/[A-Za-z']{2,}/g)?.length ?? 0) / 200));
}

export function LessonBlocks({ lesson }: { lesson: LessonDoc }) {
  const setup = useContext(SqlSetup);
  const tables = lesson.blocks.map((b) =>
    b.kind === "sql" ? tablesIn(setup, b.query).names : b.kind === "sqltask" ? tablesIn(setup, `${b.answer}\n${b.look ?? ""}`).names : []
  );
  const first = tables.findIndex((names) => names.length > 0);
  const [open, setOpen] = useTablesOpen();
  return (
    // The table that follows the reader sets its own scroll position, so the browser's correction stays out of it.
    <div className={cn("lesson-prose flex flex-col gap-10 md:gap-12", first >= 0 && "[overflow-anchor:none]")}>
      {lesson.blocks.map((b, i) => (
        <React.Fragment key={i}>
          {i === first && <TableDock first={tables[i]} all={[...new Set(tables.flat())]} open={open} onHide={() => setOpen(false)} />}
          {"heading" in b && b.heading ? (
            <section id={`part-${i}`} aria-labelledby={`part-${i}-h`} data-tables={tables[i].join(" ") || undefined} className="flex scroll-mt-24 flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <h2 id={`part-${i}-h`} className="type-title text-balance text-text-primary">
                  {b.heading}
                </h2>
                {!open && tables[i].length > 0 && <ShowTable many={tables[i].length > 1} onClick={() => setOpen(true)} />}
              </div>
              <Block block={b} />
            </section>
          ) : (
            <Block block={b} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

/** Keeps the texts meant for the reader's language. */
function useForLang() {
  const lang = useCodeLang();
  return (texts: string[]) => texts.flatMap((t) => forLang(t.trim(), lang) ?? []);
}

function Prose({ text }: { text: string }) {
  const mine = useForLang();
  return (
    <div className="flex flex-col gap-4">
      {mine(text.split(/\n{2,}/)).map((para, i) => (
        <p key={i} className="text-base leading-[26px] text-text-primary">
          <InlineText text={para} />
        </p>
      ))}
    </div>
  );
}

function Bullets({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const mine = useForLang();
  const List = ordered ? "ol" : "ul";
  return (
    <List className={cn("flex flex-col gap-3 pl-5 text-base leading-[26px] text-text-primary marker:text-pattern", ordered ? "list-decimal" : "list-disc")}>
      {mine(items).map((item, i) => (
        <li key={i} className="pl-1">
          <InlineText text={item} />
        </li>
      ))}
    </List>
  );
}

function Block({ block: b }: { block: LessonBlockDoc }) {
  switch (b.kind) {
    case "text":
      return <Prose text={b.body} />;
    case "window":
      return <WindowFigure block={b} />;
    case "cells":
      return <CellsFigure block={b} />;
    case "graph":
      return <GraphFigure block={b} />;
    case "check":
      return <CheckQuestion block={b} />;
    case "recipe":
      return (
        <>
          {b.intro && <Prose text={b.intro} />}
          <Recipe same={b.same} decide={b.decide} rows={b.rows} />
        </>
      );
    case "list":
      return <Bullets items={b.items} ordered={b.ordered} />;
    case "words":
      return <Definitions items={b.items.map((w) => [w.word, w.meaning])} />;
    case "code":
      return (
        <>
          {b.intro && <Prose text={b.intro} />}
          <CodeTabs code={b.code} label="code" />
          {b.output && <Output text={b.output} />}
          <Definitions items={b.notes.map((n) => [n.part, n.text])} />
        </>
      );
    case "try":
      return <TryIt block={b} />;
    case "table":
      return <TableBlock table={b.table} />;
    case "sql":
      return (
        <>
          {b.intro && <Prose text={b.intro} />}
          <TableLinks sql={b.query} />
          <SqlPlayground query={b.query} compact />
          {b.notes && <Definitions items={b.notes.map((n) => [n.part, n.text])} />}
        </>
      );
    case "sqltask":
      return (
        <>
          <SqlTask block={b} />
          {b.hint && <Reveal label="Give me a hint">{<Prose text={b.hint} />}</Reveal>}
          <Reveal label="Show one answer">
            <pre className="overflow-x-auto tnum text-[15px] leading-6 text-text-primary">{b.answer}</pre>
          </Reveal>
        </>
      );
  }
}

function Output({ text, title = "It prints" }: { text: string; title?: string }) {
  return (
    <div className="rounded-md border border-hairline-strong bg-surface-overlay px-4 py-3">
      <p className="text-xs font-semibold leading-4 text-text-secondary">{title}</p>
      <pre className="mt-1.5 overflow-x-auto tnum text-sm leading-[22px] text-text-primary">{text}</pre>
    </div>
  );
}

function TryIt({ block: b }: { block: Extract<LessonBlockDoc, { kind: "try" }> }) {
  return (
    <>
      <Prose text={b.task} />
      {b.output && <Output text={b.output} title="It should print" />}
      {b.output && <CodeBox answer={b.code} output={b.output} heading={b.heading} />}
      {b.hint && <Reveal label="Give me a hint">{<Prose text={b.hint} />}</Reveal>}
      <Reveal label="Show one answer">
        <CodeTabs code={b.code} label="one answer" />
      </Reveal>
    </>
  );
}

function Reveal({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-md border border-hairline-strong bg-surface">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between px-4 text-[15px] font-semibold leading-6 text-pattern [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" strokeWidth={1.75} aria-hidden />
      </summary>
      <div className="border-t border-hairline p-4">{children}</div>
    </details>
  );
}

function Definitions({ items }: { items: [string, string][] }) {
  const lang = useCodeLang();
  const mine = items.flatMap(([term, text]) => {
    const meaning = forLang(text, lang);
    return meaning === null ? [] : [[term, meaning]];
  });
  return (
    <dl className="divide-y divide-hairline border-y border-hairline">
      {mine.map(([term, meaning], i) => (
        <div key={i} className="grid gap-x-6 gap-y-1 py-3.5 sm:grid-cols-[152px_minmax(0,1fr)]">
          <dt className="text-[15px] font-semibold leading-6 text-text-primary">{term}</dt>
          <dd className="text-[15px] leading-6 text-text-primary">
            <InlineText text={meaning} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CheckQuestion({ block: b }: { block: Extract<LessonBlockDoc, { kind: "check" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === b.answer;
  const mine = useForLang();
  return (
    <section aria-label="Check yourself" className="rounded-lg bg-pattern-tint p-5 md:p-6">
      <h3 className="text-base font-semibold leading-[25px] text-text-primary">
        {mine(b.question.split(/\n{2,}/)).map((q, i) => (
          <span key={i} className="block">
            <InlineText text={q} />
          </span>
        ))}
      </h3>
      <div className="mt-4 flex flex-col gap-2">
        {b.options.map((o, i) => {
          const chosen = picked === i;
          const Mark = i === b.answer ? Check : X;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={chosen}
              onClick={() => setPicked(i)}
              className={cn(
                "flex min-h-[48px] items-center justify-between gap-3 rounded-md border bg-surface px-4 py-2.5 text-left text-base leading-6 text-text-primary transition-colors",
                !chosen && "border-hairline-strong hover:border-pattern",
                chosen && (right ? "border-verified" : "border-error")
              )}
            >
              <span>
                <InlineText text={o} />
              </span>
              {chosen && (
                <Mark className={cn("h-5 w-5 shrink-0", right ? "text-verified" : "text-error")} strokeWidth={2} aria-hidden />
              )}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className={cn("text-[15px] leading-6 text-text-primary", picked !== null && "mt-4")}>
        {picked !== null && (
          <>
            <span className={cn("font-semibold", right ? "text-verified" : "text-error")}>{right ? "Right." : "Not quite."}</span>{" "}
            <InlineText text={mine(b.why.split(/\n{2,}/)).join(" ")} />
          </>
        )}
      </p>
    </section>
  );
}
