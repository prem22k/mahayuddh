"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { introAction, SheetIntro } from "@/components/practice/PracticeTabs";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { ruled, sheetPad } from "@/components/ui/Paper";
import type { PracticeEntry } from "@/lib/practice";

export function SqlTab({ groups }: { groups: PracticeEntry[] }) {
  const { ready, countSolved } = useMyStatuses({ hackerRank: true });
  const next = ready ? groups.find((g) => countSolved(g.questions) < g.questions.length) : groups[0];
  const started = ready && countSolved(groups.flatMap((g) => g.questions)) > 0;
  return (
    <>
      <SheetIntro
        action={
          next && (
            <Link href={`/practice/sql/${next.slug}`} className={introAction}>
              {started ? `Continue: ${next.title}` : "Start"}
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            </Link>
          )
        }
      >
        Every free database question on LeetCode and all 58 SQL questions on HackerRank, grouped by what you need to know. New to SQL?{" "}
        <Link href="/learn/sql" className="font-semibold text-pattern underline-offset-[3px] hover:underline">
          Start with the lessons
        </Link>
        . Solved one on another site?{" "}
        <Link href="/practice/sheets#other-sites" className="font-semibold text-pattern underline-offset-[3px] hover:underline">
          Add it to your log
        </Link>
        .
      </SheetIntro>
      <div className={sheetPad}>
        <ol className={ruled}>
          {groups.map((g, i) => (
            <PracticeRow key={g.slug} href={`/practice/sql/${g.slug}`} number={i + 1} entry={g} solved={ready ? countSolved(g.questions) : null} here={started && g === next} />
          ))}
        </ol>
      </div>
    </>
  );
}

/** One set of questions as a ruled row: name, what it's for, how many you've solved. */
export function PracticeRow({ href, number, entry, solved, here }: { href: string; number: number; entry: PracticeEntry; solved: number | null; here: boolean }) {
  const total = entry.questions.length;
  return (
    <li>
      <Link href={href} className="group grid min-h-[44px] grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-x-3 py-3">
        <span className="text-right text-[15px] leading-6 text-text-tertiary tnum">{number}</span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold leading-6 text-text-primary group-hover:text-pattern">
            {/* The highlighter marks where you are. */}
            <span className={here ? "-mx-1 rounded-xs bg-primary-tint px-1" : undefined}>{entry.title}</span>
          </span>
          <span className="block text-sm leading-5 text-text-secondary">{entry.blurb}</span>
        </span>
        <span className="flex items-center gap-1.5 pl-2 text-sm leading-6 text-text-secondary tnum">
          {solved === total && <Check className="h-4 w-4 text-verified" strokeWidth={2.25} role="img" aria-label="All solved" />}
          {solved === null ? `${total} questions` : `${solved} of ${total}`}
        </span>
      </Link>
    </li>
  );
}
