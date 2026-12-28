"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Table2, X } from "lucide-react";
import { RESULT_EVENT, TableBlock } from "@/components/learn/SqlBlocks";
import { partAt } from "@/lib/tableDock";
import { cn } from "@/lib/utils";

const KEY = "mahayuddh_tables_hidden";
const HEADER = 56;

const plainButton = "inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 px-2 text-sm font-semibold leading-5 text-pattern md:min-h-10";

/**
 * The part of the page that can be seen, in the numbers `getBoundingClientRect` gives. A phone's keyboard leaves a
 * shorter window onto the page and slides it down, past anything stuck to the top. iPhones count from that window and
 * others from the page behind it, so `offsetTop` alone is wrong on one of them.
 */
function visiblePart() {
  const view = window.visualViewport;
  if (!view || view.scale > 1.05) return { from: 0, height: window.innerHeight };
  return { from: view.pageTop - window.scrollY, height: view.height };
}

/** Whether the reader keeps the tables showing, remembered across lessons. */
export function useTablesOpen(): [boolean, (next: boolean) => void] {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is only readable after mount
      if (localStorage.getItem(KEY)) setOpen(false);
    } catch {
      // Storage can throw in private mode; start open.
    }
  }, []);
  const choose = useCallback((next: boolean) => {
    setOpen(next);
    try {
      if (next) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, "1");
    } catch {
      // Not remembered; still changes this page.
    }
  }, []);
  return [open, choose];
}

/** Beside a question's heading while the tables are hidden. */
export function ShowTable({ many, onClick }: { many: boolean; onClick: () => void }) {
  return (
    <button type="button" data-show-table onClick={onClick} className={cn(plainButton, "-my-2 -mr-2")}>
      <Table2 className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      {many ? "Show tables" : "Show table"}
    </button>
  );
}

/**
 * The table a lesson part works on, kept under the header while the reader is at that part and swapped when they reach
 * one that uses another. It leaves on parts that use none. Parts name their tables in `data-tables`.
 */
export function TableDock({ first, all, open, onHide }: { first: string[]; all: string[]; open: boolean; onHide: () => void }) {
  const dock = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  // The part the reader last pressed or typed in, and the one they're at.
  const held = useRef<HTMLElement | null>(null);
  const here = useRef<HTMLElement | null>(null);
  // How far down it's moved to stay in sight while a keyboard is open.
  const lift = useRef(0);
  // Where a part stood on the screen when something was pressed.
  const mark = useRef<{ part: HTMLElement; top: number } | null>(null);
  const [at, setAt] = useState(first.join(" "));
  const [away, setAway] = useState(false);
  const [pick, setPick] = useState("");

  const look = useCallback(() => {
    const el = dock.current;
    const paper = band.current;
    const lesson = el?.parentElement;
    if (!el || !paper || !lesson) return;
    const { from, height } = visiblePart();
    const rest = el.getBoundingClientRect().top - lift.current;
    const top = Math.max(rest, from);
    if (top - rest !== lift.current) {
      lift.current = top - rest;
      el.style.translate = lift.current ? `0 ${lift.current}px` : "";
    }
    const edge = top + paper.offsetHeight;
    const end = from + height;
    el.style.setProperty("--seen", `${height}px`);
    lesson.style.setProperty("--dock", `${paper.offsetHeight}px`);
    const parts = [...lesson.querySelectorAll<HTMLElement>("[data-tables]")].map((part) => {
      const box = part.getBoundingClientRect();
      const editor = part.querySelector("textarea")?.getBoundingClientRect().bottom ?? 0;
      return { part, top: box.top, bottom: box.bottom, held: part === held.current && editor > edge && box.top < end };
    });
    const now = partAt(parts, edge, edge + (end - edge) * 0.45);
    // Still at its own place on the page, it's the first part's table.
    const resting = rest > HEADER + 1;
    setAway(paper.offsetHeight > 0 && !now && !resting);
    if (!now && !resting) return;
    const { part } = now ?? parts[0];
    here.current = part;
    setAt(part.dataset.tables ?? "");
  }, []);

  useEffect(() => {
    const lesson = dock.current?.parentElement;
    if (!lesson || !band.current) return;
    let frame = 0;
    let still = 0;
    let last = "";
    let moving = false;
    let keyboard = false;
    let result: Element | null = null;
    // Moves the box being typed in out from under the table, as far as the keyboard leaves room.
    const uncover = (editor?: Element | null) => {
      const paper = band.current;
      if (!(editor instanceof HTMLTextAreaElement) || !lesson.contains(editor) || !paper?.offsetHeight || getComputedStyle(paper).visibility === "hidden") return;
      const { top, bottom } = editor.getBoundingClientRect();
      const { from, height } = visiblePart();
      const over = Math.min(paper.getBoundingClientRect().bottom + 12 - top, from + height - 8 - bottom);
      if (over > 0) window.scrollBy({ top: -over, behavior: "instant" });
    };
    // Shows a new result with its query still above it: as much of the result as fits, but always how it starts.
    const reveal = (out: Element) => {
      const editor = out.parentElement?.querySelector("textarea");
      if (!editor || !band.current) return;
      const { top, bottom } = out.getBoundingClientRect();
      const { from, height } = visiblePart();
      const above = editor.getBoundingClientRect().top - 12 - Math.max(band.current.getBoundingClientRect().bottom, from + HEADER);
      // Phones have the tab bar along the bottom.
      const limit = from + height - (window.innerWidth < 768 ? 76 : 16);
      const by = Math.max(Math.min(above, Math.max(bottom - limit, 0)), top + 64 - limit);
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (Math.abs(by) > 1) window.scrollBy({ top: by, behavior: calm ? "instant" : "smooth" });
    };
    const follow = (now: number) => {
      look();
      if (!moving) return;
      const { from, height } = visiblePart();
      const seen = `${from} ${height} ${window.scrollY}`;
      if (seen !== last) still = now;
      last = seen;
      // An iPhone says nothing until its keyboard has gone, and loses track if the page moves before that.
      const short = height < document.documentElement.clientHeight - 100;
      const closing = short && !(document.activeElement instanceof HTMLTextAreaElement);
      moving = now - still < (closing ? 1500 : 300);
      if (moving) return soon();
      // Then it leaves whatever is stuck to the top off the screen until the page next moves.
      const closed = keyboard && !short;
      if (closed) window.scrollBy(0, 1);
      keyboard = short;
      if (result) reveal(result);
      else uncover(closed ? held.current?.querySelector("textarea") : document.activeElement);
      result = null;
    };
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };
    // A keyboard takes a moment to slide in or out, so the page is only moved once everything has stopped.
    const settle = () => {
      moving = true;
      last = "";
      soon();
    };
    const answered = (e: Event) => {
      result = e.target as Element;
      settle();
    };
    // A reader who scrolls on their own is left alone.
    const letGo = () => {
      moving = false;
      result = null;
    };
    const hold = (e: Event) => {
      const pressed = (e.target as Element).closest<HTMLElement>("[data-tables]");
      held.current = pressed ?? held.current;
      const part = pressed ?? here.current;
      mark.current = part && { part, top: part.getBoundingClientRect().top };
      settle();
    };
    const size = new ResizeObserver(soon);
    size.observe(band.current);
    window.addEventListener("scroll", soon, { passive: true });
    window.visualViewport?.addEventListener("scroll", soon);
    window.visualViewport?.addEventListener("resize", settle);
    lesson.addEventListener("focusin", hold);
    lesson.addEventListener("click", hold);
    lesson.addEventListener(RESULT_EVENT, answered);
    window.addEventListener("wheel", letGo, { passive: true });
    window.addEventListener("touchmove", letGo, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("scroll", soon);
      window.visualViewport?.removeEventListener("scroll", soon);
      window.visualViewport?.removeEventListener("resize", settle);
      lesson.removeEventListener("focusin", hold);
      lesson.removeEventListener("click", hold);
      lesson.removeEventListener(RESULT_EVENT, answered);
      window.removeEventListener("wheel", letGo);
      window.removeEventListener("touchmove", letGo);
    };
  }, [look]);

  // The question stays where it was on the screen when the table comes or goes, unless the table would cover it.
  useLayoutEffect(() => {
    const was = mark.current;
    if (!was) return;
    window.scrollBy({ top: was.part.getBoundingClientRect().top - was.top, behavior: "instant" });
    look();
    if (open) was.part.querySelector("h2")?.scrollIntoView({ block: "nearest" });
    // The button that was pressed is gone, so the one that undoes it takes the focus.
    (open ? dock.current : was.part)?.querySelector<HTMLElement>("[data-show-table], [data-hide-table]")?.focus({ preventScroll: true });
  }, [open, look]);

  const names = at.split(" ");
  const shown = names.includes(pick) ? pick : names[0];
  // Two fit beside each other on a wide page. Otherwise one shows at a time.
  const pair = names.length === 2;

  return (
    <div
      ref={dock}
      data-table-dock
      className={cn(
        "pointer-events-none sticky top-14 z-10 -mx-4 [--room:min(264px,26svh)] sm:-mx-8 md:-mx-12 md:[--room:min(264px,32svh)]",
        open ? "h-[calc(56px+var(--room))] md:h-[calc(52px+var(--room))]" : "-mb-10 h-0 md:-mb-12"
      )}
    >
      <div
        ref={band}
        className={cn(
          "pointer-events-auto border-y border-hairline-strong bg-well px-4 transition-[translate,opacity,visibility] duration-200 ease-out sm:px-8 md:px-12",
          away && "invisible -translate-y-full opacity-0",
          !open && "hidden"
        )}
      >
        <div className="flex h-11 items-center justify-between gap-2 md:h-10">
          <div role="group" aria-label="Tables for this part" className={cn("flex h-full min-w-0 items-center gap-1 overflow-x-auto", pair && "md:invisible")}>
            {names.map((name) =>
              names.length === 1 ? (
                <span key={name} className="table-new rounded-xs px-1 font-mono text-sm font-semibold leading-6 text-text-primary">
                  {name}
                </span>
              ) : (
                <button
                  key={name}
                  type="button"
                  aria-pressed={name === shown}
                  onClick={() => setPick(name)}
                  className={cn(
                    "h-full shrink-0 cursor-pointer border-b-2 px-2 font-mono text-sm font-semibold",
                    name === shown ? "border-pattern text-text-primary" : "border-transparent text-pattern"
                  )}
                >
                  <span className="table-new rounded-xs px-1 leading-6">{name}</span>
                </button>
              )
            )}
          </div>
          <button type="button" data-hide-table onClick={onHide} className={cn(plainButton, "relative z-10 -mr-2")}>
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Hide
            <span className="sr-only">{names.length > 1 ? "tables" : "table"}</span>
          </button>
        </div>
        <div className={cn("flex gap-3 pb-3 [--rows:min(var(--room),calc(var(--seen,100svh)*0.32))]", pair && "md:-mt-10 md:[&_:is(th,td)]:px-1.5")}>
          {all.map((name) => (
            <div key={name} className={cn("min-w-0 max-w-full", name !== shown && (pair && names.includes(name) ? "max-md:hidden" : "hidden"))}>
              {pair && (
                <p className="font-mono text-sm font-semibold leading-10 text-text-primary max-md:hidden">
                  <span className="table-new rounded-xs px-1 py-0.5">{name}</span>
                </p>
              )}
              <TableBlock table={name} compact />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
