"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function Pass({
  body,
  stub,
  className,
  stubClassName,
}: {
  body: React.ReactNode;
  stub: React.ReactNode;
  className?: string;
  /** e.g. `justify-between` for a stub with a header block and a footer block. */
  stubClassName?: string;
}) {
  return (
    <div className={cn("pass", className)}>
      <div className="pass-body">{body}</div>
      <div className={cn("pass-stub", stubClassName)}>{stub}</div>
    </div>
  );
}

/** A heading for the side page, with an optional glyph on the right. */
export function PassStubHeader({
  label,
  icon,
}: {
  label: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between text-[15px] font-semibold leading-6 text-text-primary">
      <span>{label}</span>
      {icon && <span aria-hidden>{icon}</span>}
    </div>
  );
}

/** One fact on the side page: what it is, then its value. */
export function PassField({
  label,
  children,
  className,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col tnum", className)}>
      <span className="text-[13px] leading-[18px] text-text-secondary">{label}</span>
      <span className="truncate text-[15px] font-semibold leading-5 text-text-primary tnum">
        {children}
      </span>
    </div>
  );
}

/** One dot per squad member: verified green when solved, hollow when not yet. */
export function PassDots({
  people,
  className,
}: {
  people: { name: string; done: boolean }[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {people.map((p, i) => (
        <span
          key={`${p.name}-${i}`}
          title={`${p.name} · ${p.done ? "solved" : "not yet"}`}
          className={cn(
            "h-2.5 w-2.5 rounded-full",
            p.done ? "bg-verified" : "border border-hairline-strong bg-surface-overlay"
          )}
        />
      ))}
    </div>
  );
}
