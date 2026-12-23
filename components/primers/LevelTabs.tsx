"use client";

import React, { useEffect, useState } from "react";
import type { LessonLevel } from "@/content/primers/types";
import { cn } from "@/lib/utils";

const LEVELS: { id: LessonLevel; label: string; hint: string }[] = [
  { id: "beginner", label: "Beginner", hint: "I'm new to this" },
  { id: "intermediate", label: "Intermediate", hint: "I can write a loop" },
  { id: "advanced", label: "Advanced", hint: "Show me the hard parts" },
];

// The reader's level, remembered across lessons like the code language is.
const KEY = "mahayuddh_lesson_level";

export function saveLessonLevel(next: LessonLevel) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Not remembered; still switches this page.
  }
}

export function useLessonLevel(): [LessonLevel, (next: LessonLevel) => void] {
  const [level, setLevel] = useState<LessonLevel>("beginner");
  useEffect(() => {
    try {
      const saved = LEVELS.find((l) => l.id === localStorage.getItem(KEY));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is only readable after mount
      if (saved) setLevel(saved.id);
    } catch {
      // Storage can throw in private mode; start at Beginner.
    }
  }, []);
  const choose = (next: LessonLevel) => {
    setLevel(next);
    saveLessonLevel(next);
  };
  return [level, choose];
}

/** One tab on the top edge of a sheet of paper. */
export const folderTab = (on: boolean) =>
  cn(
    "flex min-w-0 flex-1 flex-col justify-center rounded-t-lg border px-2 text-center transition-colors md:flex-none md:px-5 md:text-left",
    on
      ? "h-[60px] border-hairline-strong border-b-surface bg-surface text-text-primary"
      : "h-[52px] border-hairline bg-surface-overlay text-text-secondary hover:bg-surface-hover hover:text-text-primary"
  );

/** Page tabs along the top edge of the lesson sheet; the open one joins the paper. */
export function LevelTabs({ level, onChange }: { level: LessonLevel; onChange: (next: LessonLevel) => void }) {
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = LEVELS.findIndex((l) => l.id === level);
    const next = LEVELS[(i + step + LEVELS.length) % LEVELS.length].id;
    onChange(next);
    document.getElementById(`level-${next}`)?.focus();
  };
  return (
    <div role="tablist" aria-label="Explain it for" onKeyDown={onKeyDown} className="relative z-10 -mb-px flex items-end gap-1 md:gap-1.5 md:pl-6">
      {LEVELS.map((l) => {
        const on = l.id === level;
        return (
          <button
            key={l.id}
            type="button"
            role="tab"
            id={`level-${l.id}`}
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            aria-controls="lesson-sheet"
            onClick={() => onChange(l.id)}
            className={folderTab(on)}
          >
            <span className="text-sm font-semibold leading-5 md:text-[15px]">{l.label}</span>
            <span className="hidden text-xs leading-4 text-text-secondary md:block">{l.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
