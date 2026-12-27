"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { introAction } from "@/components/practice/PracticeTabs";
import { ruled } from "@/components/ui/Paper";
import { START_POINTS, saveStartPoint } from "@/lib/startPoint";
import { cn } from "@/lib/utils";

const sheet = "rounded-lg border border-hairline-strong bg-surface shadow-lifted";

/** Asked on Home until we know, so nobody new to code is handed an interview question. */
export function StartQuestion() {
  const router = useRouter();
  useEffect(() => START_POINTS.forEach((s) => s.path && router.prefetch(s.path)), [router]);
  return (
    <section aria-labelledby="start-h" className={cn(sheet, "pb-2 pt-6")}>
      <h2 id="start-h" className="type-title px-4 text-text-primary sm:px-8">
        Where are you starting from?
      </h2>
      <p className="mb-4 mt-1 px-4 text-[15px] leading-6 text-text-secondary sm:px-8">Pick one and we&apos;ll open the right page for you.</p>
      <ul className={cn(ruled, "border-b-0")}>
        {START_POINTS.map((s) => (
          <li key={s.value}>
            <button
              type="button"
              onClick={() => {
                saveStartPoint(s.value);
                if (s.path) router.push(s.path);
              }}
              className="group flex min-h-[60px] w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-surface-raised sm:px-8"
            >
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-6 text-text-primary">{s.label}</span>
                <span className="block text-sm leading-5 text-text-secondary">{s.hint}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The main thing on Home for someone still learning to code. */
export function NextLesson({ lessonsRead }: { lessonsRead: number }) {
  return (
    <section aria-labelledby="next-h" className={cn(sheet, "flex flex-col gap-5 px-4 py-7 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10 lg:py-9")}>
      <div>
        <h2 id="next-h" className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary">
          {lessonsRead ? "Carry on learning to code" : "Start with your first program"}
        </h2>
        <p className="mt-2 max-w-[52ch] text-base leading-[26px] text-text-secondary tnum">
          {lessonsRead
            ? `You've finished ${lessonsRead} ${lessonsRead === 1 ? "lesson" : "lessons"}. The daily question can wait until you're ready.`
            : "Pick a language and learn it from the first line. The daily question can wait until you're ready."}
        </p>
      </div>
      <Link href={lessonsRead ? "/learn/basics" : "/learn/start"} className={cn(introAction, "min-h-[48px] px-5 text-[15px]")}>
        {lessonsRead ? "Open my lessons" : "Start"}
        <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
      </Link>
    </section>
  );
}
