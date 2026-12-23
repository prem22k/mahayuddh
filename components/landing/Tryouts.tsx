"use client";

import React, { useState } from "react";
import { SqlPlayground, SqlSetup } from "@/components/learn/SqlBlocks";
import { InlineText } from "@/components/notebook/RichText";
import { WindowFigure } from "@/components/primers/WindowFigure";
import { SwitchTabs } from "@/components/ui/Paper";
import type { LessonLevel } from "@/content/primers/types";
import type { LessonBlockDoc } from "@/types/database";

export interface LevelPeek {
  value: LessonLevel;
  label: string;
  hint: string;
  question: string;
  figure: Extract<LessonBlockDoc, { kind: "window" }>;
}

/** The right-hand page of the opening spread: one real lesson, at the level the visitor picks. */
export function LessonPeek({ title, levels, children }: { title: string; levels: LevelPeek[]; children: React.ReactNode }) {
  const [level, setLevel] = useState<LessonLevel>("beginner");
  const now = levels.find((l) => l.value === level)!;
  return (
    <div className="flex min-w-0 flex-col">
      <SwitchTabs label="Explain it for" tabs={levels} value={level} onChange={setLevel} />
      <div
        role="tabpanel"
        id={`panel-${level}`}
        aria-labelledby={`tab-${level}`}
        className="flex flex-1 flex-col rounded-b-lg border border-hairline-strong bg-surface px-4 py-6 shadow-lifted sm:px-8 md:rounded-tr-lg lg:min-h-[590px] lg:rounded-bl-none lg:border-l-hairline"
      >
        <h2 className="type-title text-text-primary">{title}</h2>
        <p className="mb-5 mt-1.5 font-display text-[17px] leading-[27px] text-text-primary">
          <InlineText text={now.question} />
        </p>
        <WindowFigure key={level} block={now.figure} />
        {children}
      </div>
    </div>
  );
}

/** A query the visitor can run and change, on the SQL course's own tables. */
export function SqlTry({ setup, query }: { setup: string; query: string }) {
  return (
    <SqlSetup value={setup}>
      <SqlPlayground query={query} />
    </SqlSetup>
  );
}
