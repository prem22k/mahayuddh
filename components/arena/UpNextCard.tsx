"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { openQuestionPicker } from "@/lib/questionPicker";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";

/** A second question to do after today's: one you gave up on, or an easy starter. */
export function UpNext({
  slug,
  title,
  difficulty,
  pattern,
  revenge,
  canSkip,
  onStart,
  onSkip,
}: {
  slug: string;
  title: string;
  difficulty: string;
  pattern: string;
  /** Your last failed attempt on this question, when there is one. */
  revenge: { time: string | null; when: string | null } | null;
  canSkip: boolean;
  onStart: () => void;
  onSkip: () => void;
}) {
  return (
    <section aria-labelledby="next-h">
      <h2 id="next-h" className="type-title text-text-primary">
        Got more time?
      </h2>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link href={`/practice/${slug}`} className="inline-flex min-h-[44px] items-center text-base font-semibold leading-6 text-text-primary hover:text-pattern md:min-h-0">
          {title}
        </Link>
        <DifficultyBadgeNew difficulty={difficulty} size="sm" />
        <PatternChip label={pattern} />
      </p>
      <p className="mt-1 text-[15px] leading-6 text-text-secondary tnum">
        {revenge
          ? `You didn't finish this one${revenge.when ? ` ${revenge.when}` : ""}${revenge.time ? `, stopping at ${revenge.time}` : ""}. Have another go.`
          : "The easiest one you haven't solved yet."}
      </p>
      <div className="mt-3 flex items-center gap-1">
        <Button variant="secondary" className="h-11 md:h-10" onClick={onStart}>
          {revenge ? "Try again" : "Start"}
        </Button>
        {canSkip && (
          <Button variant="ghost" className="h-11 md:h-10" onClick={onSkip}>
            Show another
          </Button>
        )}
        {/* Bigger screens have this in the top bar. */}
        <Button variant="ghost" className="h-11 md:hidden" onClick={openQuestionPicker}>
          Choose one
        </Button>
      </div>
    </section>
  );
}
