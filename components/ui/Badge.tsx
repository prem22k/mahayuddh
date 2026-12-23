"use client";

import React from "react";
import { Check, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-sm bg-verified-tint px-2 text-xs font-medium leading-4 text-verified",
        className
      )}
    >
      <Check className="h-3 w-3" strokeWidth={1.5} />
      Verified
    </span>
  );
}

export function SelfReportedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-sm border border-hairline-strong bg-transparent px-2 text-xs font-medium leading-4 text-text-secondary",
        className
      )}
    >
      Self-reported
    </span>
  );
}

export function DifficultyBadgeNew({
  difficulty,
  size = "md",
  className,
}: {
  difficulty: string;
  /** `sm` sits in rows, `md` beside a heading. */
  size?: "sm" | "md";
  className?: string;
}) {
  const level =
    difficulty.toLowerCase() === "easy" ? 1 : difficulty.toLowerCase() === "medium" ? 2 : 3;
  const sm = size === "sm";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 font-medium leading-5 text-text-secondary",
        sm ? "text-[13px]" : "text-sm",
        className
      )}
    >
      {difficulty}
      <span className="flex items-center gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              "rounded-full",
              "h-1.5 w-1.5",
              i <= level ? "bg-text-secondary" : "border border-text-tertiary"
            )}
          />
        ))}
      </span>
    </span>
  );
}

export function PatternChip({
  label,
  href,
  className,
}: {
  label: string;
  href?: string;
  className?: string;
}) {
  const cls = cn(
    "inline-flex items-center text-sm font-medium leading-5 text-pattern",
    href && "underline-offset-[3px] hover:underline",
    className
  );
  if (href) {
    return (
      // eslint-disable-next-line @next/next/no-html-link-for-pages
      <a href={href} className={cls}>
        {label}
      </a>
    );
  }
  return <span className={cls}>{label}</span>;
}

export function StreakChip({
  count,
  alive,
  title,
  className,
}: {
  count: number;
  alive: boolean;
  /** Tooltip; defaults to the squad streak wording. */
  title?: string;
  className?: string;
}) {
  return (
    <span
      title={title ?? `${count}-day squad streak`}
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-md bg-primary-tint px-2 text-[13px] font-semibold leading-none text-text-primary tnum",
        className
      )}
    >
      <Flame
        className="h-3.5 w-3.5 text-primary"
        strokeWidth={1.75}
        fill={alive ? "currentColor" : "none"}
      />
      {count}
    </span>
  );
}
