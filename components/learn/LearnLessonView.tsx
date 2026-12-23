"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Clock, ExternalLink } from "lucide-react";
import { LessonBlocks, lessonReadMinutes } from "@/components/primers/LessonBlocks";
import { LevelTabs, useLessonLevel } from "@/components/primers/LevelTabs";
import { Crumbs } from "@/components/learn/Crumbs";
import { SqlSetup } from "@/components/learn/SqlBlocks";
import { ruled, SheetHeading } from "@/components/ui/Paper";
import { useLearnProgress } from "@/components/learn/useLearnProgress";
import { useInvalidate } from "@/lib/cache/query";
import { markPrimerRead } from "@/lib/data/primerProgress";
import type { LearnLessonDoc, LearnOutline } from "@/lib/learn";
import { chapterId, learnKey, PATTERNS, saveCourse } from "@/lib/learnProgress";
import { cn } from "@/lib/utils";

export function LearnLessonView({ track, lesson, setup = "", practice }: { track: LearnOutline; lesson: LearnLessonDoc; setup?: string; practice?: string }) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const { user, isDone } = useLearnProgress();
  const [level, setLevel] = useLessonLevel();
  const beginner = { intro: lesson.summary, blocks: lesson.blocks };
  const shown = !lesson.levels || level === "beginner" ? beginner : lesson.levels[level];
  const all = track.parts.flatMap((p) => p.lessons);
  const at = all.findIndex((l) => l.slug === lesson.slug);
  const prev = all[at - 1];
  const next = all[at + 1];
  const part = track.parts.find((p) => p.lessons.some((l) => l.slug === lesson.slug)) ?? track.parts[0];
  const nextHref = next ? `/learn/${track.slug}/${next.slug}` : track.slug === "sql" ? "/practice/sql" : `/learn/${PATTERNS}`;
  useEffect(() => saveCourse(track.slug), [track.slug]);

  // Moving on is never held up by saving: a failed save only leaves the tick off.
  const finish = () => {
    if (user) {
      void markPrimerRead(learnKey(track.slug, lesson.slug))
        .then(() => invalidate("primer-progress"))
        .catch(() => {});
    }
    router.push(nextHref);
  };

  return (
    <div
      className={cn(
        "mx-auto max-w-[1040px] lg:grid lg:grid-cols-[minmax(0,776px)_208px] lg:justify-center lg:gap-10",
        !user && "px-4 pb-12 pt-6 md:px-6 md:pt-10"
      )}
    >
      <article className="flex min-w-0 flex-col gap-6">
        <header className="flex flex-col gap-3">
          <Crumbs trail={[["Learn", "/learn"], [track.title, `/learn/${track.slug}`], [part.title, `/learn/${track.slug}#${chapterId(part.title)}`]]} />
          <h1 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-text-primary md:text-[34px]">
            {lesson.title}
          </h1>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-5 text-text-secondary tnum">
            Lesson {at + 1} of {all.length}
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4 text-text-tertiary" strokeWidth={1.5} aria-hidden />
              about {lessonReadMinutes(shown)} min read
            </span>
            {isDone(track.slug, lesson.slug) && (
              <span className="inline-flex items-center gap-1 font-medium text-verified">
                <Check className="h-4 w-4" strokeWidth={2} aria-hidden />
                Done
              </span>
            )}
          </p>
        </header>

        <div>
          {lesson.levels && <LevelTabs level={level} onChange={setLevel} />}
        <div
          id="lesson-sheet"
          {...(lesson.levels && { role: "tabpanel", "aria-labelledby": `level-${level}` })}
          className={cn(
            "flex flex-col gap-12 rounded-lg border border-hairline-strong bg-surface px-4 py-8 shadow-lifted sm:px-8 md:gap-14 md:px-12 md:py-12",
            lesson.levels && "max-md:rounded-t-none"
          )}
        >
          <p className="text-[17px] leading-[27px] text-text-secondary">{shown.intro}</p>
          <SqlSetup value={setup}>
            {/* Keyed so a figure or question starts fresh when the level changes. */}
            <LessonBlocks key={level} lesson={shown} />
          </SqlSetup>
          {(lesson.practice || practice) && (
            <section aria-labelledby="practice-h">
              <SheetHeading id="practice-h" title="Now try these" note={practice && "The practice page has hints for each one, so you're never stuck for long."} />
              {lesson.practice && (
                <ol className={cn("mt-4", ruled)}>
                  {lesson.practice.map((q) => (
                    <li key={q.href}>
                      <a
                        href={q.hints ?? q.href}
                        {...(!q.hints && { target: "_blank", rel: "noopener noreferrer" })}
                        className="group flex items-start justify-between gap-4 py-3.5"
                      >
                        <span>
                          <span className="block text-base font-semibold leading-6 text-text-primary group-hover:text-pattern">{q.title}</span>
                          <span className="block text-[15px] leading-6 text-text-secondary">{q.note}</span>
                        </span>
                        {!q.hints && <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-text-tertiary" strokeWidth={1.75} aria-label="Opens in a new tab" />}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
              {practice && (
                <Link href={practice} className="mt-4 inline-flex min-h-[44px] items-center text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline">
                  All practice questions for {part.title.toLowerCase()}
                </Link>
              )}
            </section>
          )}
        </div>
        </div>

        <nav aria-label="Lessons" className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {prev ? (
            <Link
              href={`/learn/${track.slug}/${prev.slug}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium leading-5 text-text-secondary transition-colors hover:text-text-primary"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={finish}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-primary px-5 text-[15px] font-semibold leading-5 text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed"
          >
            {next ? `Next: ${next.title}` : "Finish the course"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
        </nav>
        {!user && (
          <p className="text-sm leading-5 text-text-secondary sm:text-right">
            <Link href={`/login?next=${encodeURIComponent(nextHref)}`} className="font-medium underline underline-offset-[3px] hover:text-text-primary">
              Log in
            </Link>{" "}
            to keep your place.
          </p>
        )}
      </article>

      <aside className="hidden lg:block">
        <nav aria-label={track.title} className="sticky top-20 max-h-[calc(100vh-120px)] overflow-y-auto px-2 pb-4">
          {track.parts.map((p) => (
            // Sharing a name lets the browser keep one chapter open at a time.
            <details key={p.title} name="chapters" open={p === part} className="group/ch border-b border-hairline-strong">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-2.5 text-[13px] font-semibold leading-[18px] text-text-primary [&::-webkit-details-marker]:hidden">
                {p.title}
                <ChevronDown className="h-4 w-4 shrink-0 text-text-tertiary transition-transform group-open/ch:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
              </summary>
              <ul className="pb-3">
                {p.lessons.map((l) => {
                  const here = l.slug === lesson.slug;
                  return (
                    <li key={l.slug}>
                      <Link
                        href={`/learn/${track.slug}/${l.slug}`}
                        aria-current={here ? "page" : undefined}
                        className={cn(
                          "-mx-2 flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[13px] leading-[18px] transition-colors",
                          here ? "bg-surface font-semibold text-text-primary" : "text-text-secondary hover:text-text-primary"
                        )}
                      >
                        {l.title}
                        {isDone(track.slug, l.slug) && <Check className="h-3.5 w-3.5 shrink-0 text-verified" strokeWidth={2.25} role="img" aria-label="Done" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
        </nav>
      </aside>
    </div>
  );
}
