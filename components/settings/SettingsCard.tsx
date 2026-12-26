"use client";

import React, { useState } from "react";
import { SheetHeading, ruled } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";

/**
 * Settings on a sheet: a heading, then ruled rows with the label and what it
 * means on the left and the control on the right (below on phones).
 *
 * The switch is white-on, not green: green is reserved for verified proof.
 */

/** Small secondary action (Edit, Open, Import, Disconnect). 44px tall on phones. */
export const outlineAction =
  "inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-hairline-strong bg-surface px-3.5 text-sm font-semibold text-text-primary transition-colors hover:bg-surface-raised disabled:cursor-not-allowed disabled:text-text-disabled md:h-9";

export function SettingsSection({
  id,
  title,
  note,
  aside,
  children,
}: {
  id: string;
  title: string;
  note?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24">
      <SheetHeading id={`${id}-h`} title={title} note={note} aside={aside} />
      <div className={cn(ruled, "mt-4")}>{children}</div>
    </section>
  );
}

export function SettingsRow({
  label,
  caption,
  children,
  inline = false,
}: {
  label: React.ReactNode;
  caption?: React.ReactNode;
  children?: React.ReactNode;
  /** Keep a small control beside the label on phones too. */
  inline?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex gap-x-6 gap-y-2 py-3.5",
        inline ? "items-center justify-between" : "flex-col sm:flex-row sm:items-center sm:justify-between"
      )}
    >
      <div className="min-w-0">
        <div className="break-words text-[15px] font-semibold leading-6 text-text-primary">{label}</div>
        {caption && <div className="break-words text-sm leading-5 text-text-secondary">{caption}</div>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function SettingsSwitch({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  // What it was when it was last pressed. The squash plays once the switch has really
  // changed from that, so never on load and never while a slow save is still out.
  const [from, setFrom] = useState<boolean | null>(null);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => {
        setFrom(on);
        onToggle();
      }}
      className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-end"
    >
      <span
        className={cn(
          "inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-75 md:w-10",
          on ? "bg-text-primary" : "border border-hairline-strong bg-surface-overlay"
        )}
      >
        <span
          className={cn(
            // Track and knob swap light and dark. Fast, or the knob is lost halfway.
            "h-4 w-4 rounded-full shadow-xs transition-[translate,background-color] duration-[200ms,75ms] ease-out",
            on ? "translate-x-4 bg-canvas md:translate-x-5" : "scale-[0.875] bg-text-secondary",
            from === !on && (on ? "animate-[squash-on_220ms_ease-out]" : "animate-[squash-off_220ms_ease-out]")
          )}
        />
      </span>
    </button>
  );
}
