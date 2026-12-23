"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Check } from "lucide-react";
import { chapterId } from "@/lib/learnProgress";
import { cn } from "@/lib/utils";

export interface Chapter {
  title: string;
  /** How many of its rows are finished, or null when nobody is logged in. */
  done: number | null;
  total: number;
  body: React.ReactNode;
}

const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/**
 * An open book: chapters on the left page, the open chapter on the right. On
 * phones the chapters are a row to swipe above it. The open one is kept in the
 * address, so Back and shared links return to it.
 */
export function Chapters({
  label,
  chapters,
  start,
  extra,
  after,
}: {
  label: string;
  chapters: Chapter[];
  /** The chapter to open when the address doesn't name one. */
  start: number;
  /** Shown under every chapter. */
  extra?: React.ReactNode;
  /** Takes the place of "next chapter" under the last one. */
  after?: React.ReactNode;
}) {
  const hash = useSyncExternalStore(onHash, () => window.location.hash.slice(1), () => "");
  const [picked, setPicked] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const ids = chapters.map((c) => chapterId(c.title));
  const named = ids.indexOf(picked ?? hash);
  const at = named >= 0 ? named : start;
  const next = chapters[at + 1];

  const open = (i: number) => {
    setPicked(ids[i]);
    window.history.replaceState(null, "", `#${ids[i]}`);
    document.getElementById(`tab-${ids[i]}`)?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = chapters.length - 1;
    const to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    open(Math.min(last, Math.max(0, to)));
  };

  // Phones: keep the open chapter in sight in the row.
  useEffect(() => {
    const tab = list.current?.children[at] as HTMLElement | undefined;
    if (tab) list.current?.scrollTo({ left: tab.offsetLeft - 16 });
  }, [at]);

  return (
    <div ref={top} className="scroll-mt-16 lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="relative flex gap-2 overflow-x-auto border-b border-hairline px-4 py-2 scrollbar-none sm:px-8 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:rounded-bl-lg lg:border-b-0 lg:border-r lg:border-hairline-strong lg:bg-surface-raised lg:py-6 lg:pl-4 lg:pr-0"
      >
        {chapters.map((c, i) => {
          const on = i === at;
          return (
            <button
              key={ids[i]}
              type="button"
              role="tab"
              id={`tab-${ids[i]}`}
              aria-selected={on}
              aria-controls={`chapter-${ids[i]}`}
              tabIndex={on ? 0 : -1}
              onClick={() => open(i)}
              className={cn(
                "flex min-h-[44px] shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-full border px-4 text-left text-sm leading-5 transition-colors lg:whitespace-normal lg:rounded-r-none lg:rounded-l-md lg:px-3 lg:py-2",
                on
                  ? "border-hairline-strong bg-surface-overlay font-semibold text-text-primary lg:-mr-px lg:border-r-surface lg:bg-surface"
                  : "border-hairline text-text-secondary hover:text-text-primary lg:border-transparent lg:hover:bg-surface-overlay"
              )}
            >
              {c.title}
              {c.done === c.total ? (
                <Check className="h-4 w-4 shrink-0 text-verified" strokeWidth={2.25} role="img" aria-label="Done" />
              ) : (
                <span className="shrink-0 text-xs font-medium leading-4 text-text-tertiary tnum">
                  {c.done === null ? c.total : `${c.done}/${c.total}`}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {chapters.map((c, i) => (
        <div
          key={ids[i]}
          role="tabpanel"
          id={`chapter-${ids[i]}`}
          aria-labelledby={`tab-${ids[i]}`}
          hidden={i !== at}
          className="min-w-0 px-4 py-6 sm:px-8 lg:px-10"
        >
          {c.body}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div>{extra}</div>
            {i < chapters.length - 1
              ? next && (
                  <button
                    type="button"
                    onClick={() => {
                      open(at + 1);
                      if ((top.current?.getBoundingClientRect().top ?? 0) < 0) top.current?.scrollIntoView();
                    }}
                    className={chapterLink}
                  >
                    Next: {next.title}
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                  </button>
                )
              : after}
          </div>
        </div>
      ))}
    </div>
  );
}

export const chapterLink =
  "inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-hairline-strong bg-surface px-4 text-left text-sm font-semibold leading-5 text-text-primary transition-colors hover:bg-surface-raised md:min-h-[40px]";
