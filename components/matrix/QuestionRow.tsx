import React from "react";
import Link from "next/link";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { ProblemLink } from "@/components/ui/ProblemLink";
import { cn } from "@/lib/utils";

/** One ruled line of a question list: status, title, difficulty, what you can do. */
export function QuestionRow({
  lead,
  slug,
  title,
  difficulty,
  detail,
  next = false,
  action,
  onAction,
}: {
  lead: React.ReactNode;
  slug: string;
  title: string;
  difficulty: string;
  detail?: React.ReactNode;
  /** Highlights the question to do next. */
  next?: boolean;
  action: string;
  onAction: () => void;
}) {
  return (
    <li className="flex items-center gap-2 py-2 sm:gap-3">
      <span className="flex w-11 shrink-0 justify-center md:w-8">{lead}</span>
      <div className="min-w-0 flex-1">
        <Link
          href={`/practice/${slug}`}
          className="inline-flex min-h-[44px] max-w-full items-center text-[15px] font-semibold leading-6 text-text-primary underline-offset-[3px] hover:underline md:min-h-0"
        >
          <span className={cn("min-w-0 break-words", next && "rounded-sm bg-primary-tint px-1")}>{title}</span>
        </Link>
        <p className="flex flex-wrap items-center gap-x-2 text-[13px] leading-5 text-text-secondary">
          <DifficultyBadgeNew difficulty={difficulty} size="sm" className="sm:hidden" />
          {detail}
        </p>
      </div>
      <DifficultyBadgeNew difficulty={difficulty} size="sm" className="hidden w-28 justify-end sm:inline-flex" />
      <button
        type="button"
        onClick={onAction}
        aria-label={`${action}: ${title}`}
        className="inline-flex min-h-[44px] shrink-0 items-center rounded-md px-2 text-sm font-semibold text-pattern underline-offset-[3px] hover:underline sm:w-[76px] sm:justify-end md:min-h-[36px]"
      >
        {action}
      </button>
      <ProblemLink
        slug={slug}
        title={`Open ${title} on LeetCode`}
        className="inline-flex h-11 w-8 shrink-0 items-center justify-center rounded-md text-text-tertiary transition-colors hover:text-text-primary md:h-9"
      />
    </li>
  );
}
