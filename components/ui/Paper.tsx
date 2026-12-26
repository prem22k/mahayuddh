import React from "react";
import Link from "next/link";
import { folderTab } from "@/components/primers/LevelTabs";
import { cn } from "@/lib/utils";

/**
 * The app's page furniture: a sheet of paper, with folder tabs along its top
 * edge when a page has more than one part. Lists on a sheet are ruled lines,
 * not cards.
 */
export const sheetCls = "rounded-b-lg border border-hairline-strong bg-surface shadow-lifted md:rounded-lg";

/** Space between a sheet's edge and what's written on it. */
export const sheetPad = "px-4 py-6 sm:px-8 md:py-8";

/** A list of ruled rows. */
export const ruled = "divide-y divide-hairline border-y border-hairline";

export interface FolderTab {
  label: string;
  /** Said instead of the label on a phone. */
  short?: string;
  /** A short fact under the label: a count, or what's inside. */
  hint?: string;
  href: string;
  on: boolean;
}

/** Tabs that are links, so each part has its own address. */
export function FolderTabs({ label, tabs }: { label: string; tabs: FolderTab[] }) {
  // Five don't fit as equal tabs on a phone, or with hints beside the sidebar.
  const many = tabs.length > 4;
  return (
    <nav aria-label={label} className="relative z-10 -mb-px flex items-end gap-1 md:gap-1.5 md:pl-6">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} scroll={false} aria-current={t.on ? "page" : undefined} className={cn(folderTab(t.on), many && "max-sm:flex-auto md:px-3")}>
          <span className="text-sm font-semibold leading-[18px] md:text-[15px] md:leading-5">
            {t.short ? (
              <>
                <span className="sm:hidden">{t.short}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </>
            ) : (
              t.label
            )}
          </span>
          {t.hint && <span className={cn("hidden text-xs leading-4 text-text-secondary tnum", many ? "lg:block" : "sm:block")}>{t.hint}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** Tabs that switch what's on the sheet without leaving the page. Pair each with a role="tabpanel" of the same id. */
export function SwitchTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: { value: T; label: string; hint?: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex((t) => t.value === value) + step + tabs.length) % tabs.length].value;
    onChange(next);
    document.getElementById(`tab-${next}`)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="relative z-10 -mb-px flex items-end gap-1 md:gap-1.5 md:pl-6">
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            id={`tab-${t.value}`}
            aria-selected={on}
            aria-controls={`panel-${t.value}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.value)}
            className={cn(folderTab(on), "md:max-w-[240px] md:flex-initial")}
          >
            <span className="text-sm font-semibold leading-[18px] md:text-[15px] md:leading-5">{t.label}</span>
            {t.hint && <span className="hidden truncate text-xs leading-4 text-text-secondary tnum sm:block">{t.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** A heading on a sheet, with an optional line under it and something on its right. */
export function SheetHeading({ id, title, note, aside }: { id?: string; title: string; note?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="min-w-0">
        <h2 id={id} className="type-title text-text-primary">
          {title}
        </h2>
        {note && <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-text-secondary">{note}</p>}
      </div>
      {aside}
    </div>
  );
}

/** How far through something you are. */
export function Progress({ value, total, label, className }: { value: number; total: number; label: string; className?: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("block h-1.5 overflow-hidden rounded-full bg-surface-overlay", className)}
    >
      <span className="block h-full rounded-full bg-verified" style={{ width: `${pct}%` }} />
    </span>
  );
}
