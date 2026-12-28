"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Chapters, chapterLink } from "@/components/learn/Chapters";
import { EasyStartRow } from "@/components/learn/EasyStartRow";
import { useLearnProgress } from "@/components/learn/useLearnProgress";
import { useNewCoder } from "@/components/learn/useNewCoder";
import { folderTab } from "@/components/primers/LevelTabs";
import { Progress } from "@/components/ui/Paper";
import type { LearnOutline } from "@/lib/learn";
import { lessonHref, PATTERNS, readCourse, saveCourse } from "@/lib/learnProgress";
import { cn } from "@/lib/utils";

const never = () => () => {};

/** One course at a time, with the others a tab away. Without a slug it opens the course last read on this device. */
export function CoursePage({ courses, slug, easyStart }: { courses: LearnOutline[]; slug?: string; easyStart: number }) {
  const { isDone } = useLearnProgress();
  const last = useSyncExternalStore(never, readCourse, () => null);
  const { answer } = useNewCoder();
  // A look at one pattern shouldn't make Learn open past the beginning.
  const kept = last === PATTERNS && answer !== "no" ? null : last;
  const course = courses.find((c) => c.slug === (slug ?? kept)) ?? courses[0];
  const after = courses[courses.indexOf(course) + 1];

  useEffect(() => {
    if (slug) saveCourse(slug);
  }, [slug]);

  const lessonsOf = (c: LearnOutline) => c.parts.flatMap((p) => p.lessons);
  const doneIn = (c: LearnOutline) => lessonsOf(c).filter((l) => isDone(c.slug, l.slug)).length;
  const next = lessonsOf(course).find((l) => !isDone(course.slug, l.slug));
  const [done, total] = [doneIn(course), lessonsOf(course).length];
  const started = done > 0;
  const start = Math.max(0, course.parts.findIndex((p) => p.lessons.some((l) => l === next)));
  const extra = EXTRA[course.slug];
  const numbers = new Map(lessonsOf(course).map((l, i) => [l.slug, i + 1]));

  return (
    <div className="mx-auto max-w-[1040px]">
      {/* The app's top bar already says Learn. */}
      <h1 className="sr-only">Learn</h1>

      <nav aria-label="Courses" className="relative z-10 -mb-px flex items-end gap-1 md:gap-1.5 md:pl-6">
        {courses.map((c) => {
          const on = c === course;
          return (
            <Link key={c.slug} href={`/learn/${c.slug}`} aria-current={on ? "page" : undefined} className={folderTab(on)}>
              <span className="text-sm font-semibold leading-[18px] md:text-[15px] md:leading-5">{c.title}</span>
              <span className="hidden text-xs leading-4 text-text-secondary tnum sm:block">
                {doneIn(c)} of {lessonsOf(c).length} done
              </span>
            </Link>
          );
        })}
      </nav>

      <div
        className={cn(
          "rounded-b-lg border border-hairline-strong bg-surface shadow-lifted md:rounded-lg",
          // The chapter list only rounds its corner when it ends the sheet.
          course.slug === "basics" && "lg:[&_[role=tablist]]:rounded-bl-none"
        )}
      >
        <div className="flex flex-col gap-4 border-b border-hairline-strong px-4 py-5 sm:px-8 md:flex-row md:items-center md:justify-between md:gap-10">
          <div className="flex min-w-0 max-w-[60ch] flex-col gap-4">
            <p className="text-[15px] leading-6 text-text-secondary">{course.intro}</p>
            {/* Not before the first lesson: 0% only says how far there is to go. */}
            {started && (
              <div>
                <p className="flex justify-between gap-4 text-sm leading-5 text-text-secondary tnum">
                  <span>
                    {done} of {total} lessons done
                  </span>
                  <span className="font-semibold text-text-primary">{Math.round((done / total) * 100)}%</span>
                </p>
                <Progress value={done} total={total} label={`Lessons done in ${course.title}`} className="mt-2" />
              </div>
            )}
          </div>
          {next && (
            <Link
              href={course.slug === "basics" && !started ? "/learn/start" : lessonHref(course.slug, next.slug)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold leading-5 text-on-primary transition-colors hover:bg-primary-hover md:max-w-[320px]"
            >
              {started ? `Continue: ${next.title}` : "Start"}
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            </Link>
          )}
        </div>
        <Chapters
          key={course.slug}
          label={`Chapters of ${course.title}`}
          start={start}
          chapters={course.parts.map((p) => ({
            title: p.title,
            done: p.lessons.filter((l) => isDone(course.slug, l.slug)).length,
            total: p.lessons.length,
            body: (
              <>
                <h2 className="type-title text-text-primary">{p.title}</h2>
                <ol className="mt-3 divide-y divide-hairline border-y border-hairline">
                  {p.lessons.map((l) => (
                    <li key={l.slug}>
                      <Link
                        href={lessonHref(course.slug, l.slug)}
                        className="group grid min-h-[44px] grid-cols-[24px_minmax(0,1fr)_20px] items-start gap-x-3 py-2.5"
                      >
                        <span className="text-right text-[15px] leading-6 text-text-tertiary tnum">{numbers.get(l.slug)}</span>
                        <span className="min-w-0">
                          <span className="block text-[15px] font-semibold leading-6 text-text-primary group-hover:text-pattern">
                            {/* The highlighter marks where you are. */}
                            <span className={started && l === next ? "-mx-1 rounded-xs bg-primary-tint px-1" : undefined}>{l.title}</span>
                          </span>
                          <span className="block text-sm leading-5 text-text-secondary">{l.summary}</span>
                        </span>
                        {isDone(course.slug, l.slug) && (
                          <Check className="mt-1 h-4 w-4 text-verified" strokeWidth={2.25} role="img" aria-label="Done" />
                        )}
                      </Link>
                    </li>
                  ))}
                </ol>
              </>
            ),
          }))}
          extra={
            extra ? (
              <Link href={extra.href} className="inline-flex min-h-[44px] items-center text-sm font-semibold leading-5 text-pattern underline-offset-[3px] hover:underline md:min-h-0">
                {extra.label}
              </Link>
            ) : null
          }
          after={
            after && (
              <Link href={`/learn/${after.slug}`} className={chapterLink}>
                Next: {after.title}
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
              </Link>
            )
          }
        />
        {course.slug === "basics" && (
          <div className="border-t border-hairline-strong px-4 sm:px-8">
            <EasyStartRow count={easyStart} />
          </div>
        )}
      </div>
    </div>
  );
}

const EXTRA: Record<string, { label: string; href: string }> = {
  basics: { label: "Compare C++, Java and Python", href: "/learn/start" },
  [PATTERNS]: { label: "See which pattern leads to which", href: "/practice#pattern-map" },
  sql: { label: "SQL practice questions", href: "/practice/sql" },
};
