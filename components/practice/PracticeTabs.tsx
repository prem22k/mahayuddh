"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { FolderTabs, sheetCls } from "@/components/ui/Paper";

export function PracticeTabs({ patterns, sql, children }: { patterns: number; sql: number; children: React.ReactNode }) {
  const path = usePathname();
  const tabs = [
    { label: "Patterns", hint: `${patterns} questions`, href: "/practice" },
    { label: "SQL", hint: `${sql} questions`, href: "/practice/sql" },
    { label: "All questions", short: "All", hint: "Every site, one search", href: "/practice/all" },
    { label: "Lists", hint: "And other sites", href: "/practice/sheets" },
    { label: "Review", hint: "What to do again", href: "/practice/review" },
  ];
  return (
    <div className="mx-auto max-w-[1040px]">
      {/* The app's top bar already says Practice. */}
      <h1 className="sr-only">Practice</h1>
      <FolderTabs label="Practice" tabs={tabs.map((t) => ({ ...t, on: path === t.href }))} />
      <div className={sheetCls}>{children}</div>
    </div>
  );
}

/** The strip along the top of a sheet: what this is, and the next thing to do. */
export function SheetIntro({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-b border-hairline-strong px-4 py-5 sm:px-8 md:flex-row md:items-center md:justify-between md:gap-10">
      <p className="max-w-[60ch] text-[15px] leading-6 text-text-secondary">{children}</p>
      {action}
    </div>
  );
}

export const introAction =
  "inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold leading-5 text-on-primary transition-colors hover:bg-primary-hover md:max-w-[320px]";
