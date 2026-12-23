"use client";

import React from "react";
import Link from "next/link";
import { useLearnProgress } from "@/components/learn/useLearnProgress";
import { NEED_NAMES, NEEDS } from "@/content/primers/needs";
import { lessonHref } from "@/lib/learnProgress";

const link = "font-semibold text-pattern underline-offset-[3px] hover:underline";

/** What a pattern takes for granted, so nobody starts in the middle. Lessons already read drop off the list. */
export function BeforeThis({ pattern }: { pattern: string }) {
  const { isDone } = useLearnProgress();
  const left = (NEEDS[pattern] ?? []).filter((s) => !isDone("basics", s));
  if (left.length === 0) return null;
  return (
    <>
      You need to know{" "}
      {left.map((s, i) => (
        <React.Fragment key={s}>
          {i > 0 && (i === left.length - 1 ? " and " : ", ")}
          <Link href={lessonHref("basics", s)} className={link}>
            {NEED_NAMES[s]}
          </Link>
        </React.Fragment>
      ))}{" "}
      first. Never written code?{" "}
      <Link href="/learn/start" className={link}>
        Start from zero
      </Link>
      .
    </>
  );
}
