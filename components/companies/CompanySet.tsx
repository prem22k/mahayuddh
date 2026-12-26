"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { introAction } from "@/components/practice/PracticeTabs";
import { QuestionList } from "@/components/practice/QuestionList";
import { useStatusToggle } from "@/components/practice/useStatusToggle";
import type { QuestionRow } from "@/lib/questions";

/** The practice set with your own ticks, and the way into the first one you haven't solved. */
export function CompanySet({ rows }: { rows: QuestionRow[] }) {
  const { data } = useStatusToggle();
  const next = rows.find((r) => data?.[r.key] !== "solved");
  return (
    <div className="mt-4 flex flex-col gap-4">
      {next ? (
        <Link href={`/practice/${next.key}`} className={`${introAction} self-start`}>
          {next === rows[0] ? "Start with the first one" : "Solve the next one"}
          <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
        </Link>
      ) : (
        <p className="text-[15px] leading-6 text-text-primary">You&apos;ve solved all of these. Pick a topic above for more.</p>
      )}
      <QuestionList rows={rows} />
    </div>
  );
}
