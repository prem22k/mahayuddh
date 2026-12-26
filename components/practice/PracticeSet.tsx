"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { SiteActions, siteLink } from "@/components/practice/SiteActions";
import { BeforeThis } from "@/components/learn/BeforeThis";
import { Crumbs } from "@/components/learn/Crumbs";
import { InlineText } from "@/components/notebook/RichText";
import { MoreQuestions } from "@/components/practice/MoreQuestions";
import { introAction, SheetIntro } from "@/components/practice/PracticeTabs";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { saveLessonLevel } from "@/components/primers/LevelTabs";
import { SameSteps } from "@/components/primers/Recipe";
import { useSolving } from "@/components/providers/SolvingProvider";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Fold } from "@/components/ui/Fold";
import { ruled } from "@/components/ui/Paper";
import { StatusGlyph } from "@/components/ui/ProblemRow";
import type { QuestionGuide } from "@/content/primers/types";
import type { PracticeQuestion, PracticeSetDoc } from "@/lib/practice";
import { cn } from "@/lib/utils";

export interface PracticeNav {
  title: string;
  sets: { slug: string; title: string; href: string }[];
}

const LEVELS = [
  ["beginner", "Beginner"],
  ["intermediate", "Intermediate"],
  ["advanced", "Advanced"],
] as const;

/** One pattern or SQL group: how it works on top, then its questions, each with hints that open one at a time. */
export function PracticeSet({ set, nav }: { set: PracticeSetDoc; nav: PracticeNav[] }) {
  const sql = set.kind === "sql";
  const { user, ready, solved, countSolved, glyph } = useMyStatuses({ marked: sql });
  const { guide } = set;
  const all = set.groups.flatMap((g) => g.questions);
  const next = ready ? all.find((q) => !solved(q.slug)) : all[0];
  const flat = nav.flatMap((n) => n.sets);
  const after = flat[flat.findIndex((s) => s.slug === set.slug) + 1];
  const elsewhere = all.filter((q) => q.hackerRank).length;

  // A link to one question opens it.
  useEffect(() => {
    const el = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (!(el instanceof HTMLDetailsElement)) return;
    el.open = true;
    el.scrollIntoView();
  }, []);

  return (
    <div
      className={cn(
        "mx-auto max-w-[1040px] lg:grid lg:grid-cols-[minmax(0,776px)_208px] lg:justify-center lg:gap-10",
        !user && "px-4 pb-12 pt-6 md:px-6 md:pt-10"
      )}
    >
      <article className="flex min-w-0 flex-col gap-6">
        <header className="flex flex-col gap-3">
          <Crumbs trail={sql ? [["Practice", "/practice"], ["SQL", "/practice/sql"]] : [["Practice", "/practice"]]} />
          <h1 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-text-primary md:text-[34px]">
            {set.title}: practice
          </h1>
          <p className="text-sm leading-5 text-text-secondary tnum">
            {elsewhere ? `${all.length} questions: ${all.length - elsewhere} on LeetCode, ${elsewhere} on HackerRank` : `${all.length} questions, easiest first`}
            {ready && `. You've solved ${countSolved(all)}.`}
          </p>
        </header>

        <div className="overflow-hidden rounded-lg border border-hairline-strong bg-surface shadow-lifted">
          {/* Until the first solve here, the lesson comes before the questions. */}
          {!(ready && countSolved(all) > 0) && (
            <SheetIntro
              action={
                <Link href={set.lessons[0].href} onClick={() => !sql && saveLessonLevel("beginner")} className={introAction}>
                  Learn it first
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                </Link>
              }
            >
              <span className="font-semibold text-text-primary">New to this? Read the lesson before these questions.</span>{" "}
              {sql ? (
                <>
                  Never written SQL?{" "}
                  <Link href="/learn/sql" className={lessonLink}>
                    Start from zero
                  </Link>
                  .
                </>
              ) : (
                <BeforeThis pattern={set.slug} />
              )}
            </SheetIntro>
          )}
          <section aria-labelledby="how-h" className="flex flex-col gap-6 px-4 py-7 sm:px-8 md:px-12 md:py-10">
            <div>
              <h2 id="how-h" className="type-title text-text-primary">
                How to solve these
              </h2>
              <p className="mt-2 font-display text-[17px] leading-[27px] text-text-secondary">
                <InlineText text={guide.use} />
              </p>
            </div>
            <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2.5 text-base font-semibold leading-6 text-text-primary">The same every time</h3>
                <SameSteps steps={guide.same} />
              </div>
              <div>
                <h3 className="mb-2.5 text-base font-semibold leading-6 text-text-primary">You decide for each question</h3>
                <dl className="flex flex-col gap-3">
                  {guide.decide.map((d) => (
                    <div key={d.name}>
                      <dt className="text-base font-semibold leading-6 text-pattern">{d.name}</dt>
                      <dd className="text-[15px] leading-6 text-text-primary">
                        <InlineText text={d.ask} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <Fold label="How do I spot one of these?">
              <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] leading-6 text-text-primary marker:text-pattern">
                {guide.signs.map((s) => (
                  <li key={s} className="pl-1">
                    <InlineText text={s} />
                  </li>
                ))}
              </ul>
            </Fold>
            <Lessons set={set} />
          </section>

          <div className="border-t border-hairline-strong px-4 py-7 sm:px-8 md:px-12 md:py-10">
            <h2 className="type-title text-text-primary">The questions</h2>
            <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-text-secondary">
              Open one and try it on your own first. If you get stuck, open the hints one at a time.
            </p>
            {set.groups.map((g) => (
              <section key={g.title} aria-label={g.title} className="mt-7">
                <h3 className="mb-2 text-base font-semibold leading-6 text-text-primary">{g.title}</h3>
                {g.questions[0].hackerRank && (
                  <p className="mb-3 max-w-[62ch] text-[15px] leading-6 text-text-secondary">
                    More of the same kind, easiest first. You need a free HackerRank account. We can&apos;t see what you solve there, so mark it here when you&apos;re done.
                  </p>
                )}
                <div className={ruled}>
                  {g.questions.map((q) => (
                    <Question key={q.slug} q={q} set={set} guide={guide.questions[q.slug]} glyph={ready ? glyph(q.slug) : null} next={q === next} />
                  ))}
                </div>
              </section>
            ))}
          </div>
          {!sql && user && <MoreQuestions pattern={set.slug} />}
        </div>

        {after && (
          <div className="flex justify-end">
            <Link
              href={after.href}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-hairline-strong bg-surface px-4 text-sm font-semibold leading-5 text-text-primary transition-colors hover:bg-surface-raised"
            >
              Next: {after.title}
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            </Link>
          </div>
        )}
        {!user && (
          <p className="text-sm leading-5 text-text-secondary sm:text-right">
            <Link href={`/login?next=${encodeURIComponent(`/practice/${set.kind}/${set.slug}`)}`} className="font-medium underline underline-offset-[3px] hover:text-text-primary">
              Log in
            </Link>{" "}
            to keep track of what you&apos;ve solved.
          </p>
        )}
      </article>

      <aside className="hidden lg:block">
        <nav aria-label={sql ? "SQL practice" : "Patterns"} className="sticky top-20 max-h-[calc(100vh-120px)] overflow-y-auto px-2 pb-4">
          {nav.map((part) => (
            <details key={part.title} name="parts" open={part.sets.some((s) => s.slug === set.slug)} className="group/ch border-b border-hairline-strong">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-2.5 text-[13px] font-semibold leading-[18px] text-text-primary [&::-webkit-details-marker]:hidden">
                {part.title}
                <ChevronDown className="h-4 w-4 shrink-0 text-text-tertiary transition-transform group-open/ch:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
              </summary>
              <ul className="pb-3">
                {part.sets.map((s) => {
                  const here = s.slug === set.slug;
                  return (
                    <li key={s.slug}>
                      <Link
                        href={s.href}
                        aria-current={here ? "page" : undefined}
                        className={cn(
                          "-mx-2 block rounded-md px-2 py-1.5 text-[13px] leading-[18px] transition-colors",
                          here ? "bg-surface font-semibold text-text-primary" : "text-text-secondary hover:text-text-primary"
                        )}
                      >
                        {s.title}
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

const lessonLink = "font-semibold text-pattern underline-offset-[3px] hover:underline";

function Lessons({ set }: { set: PracticeSetDoc }) {
  return (
    <p className="text-[15px] leading-7 text-text-secondary">
      {set.kind === "patterns" ? (
        <>
          Not sure yet? The lesson explains it from the start:{" "}
          {LEVELS.map(([level, label], i) => (
            <React.Fragment key={level}>
              {i > 0 && (i === LEVELS.length - 1 ? " or " : ", ")}
              <Link href={set.lessons[0].href} onClick={() => saveLessonLevel(level)} className={lessonLink}>
                {label}
              </Link>
            </React.Fragment>
          ))}
          .
        </>
      ) : (
        <>
          Lessons that teach this, each at three levels:{" "}
          {set.lessons.map((l, i) => (
            <React.Fragment key={l.href}>
              {i > 0 && ", "}
              <Link href={l.href} className={lessonLink}>
                {l.title}
              </Link>
            </React.Fragment>
          ))}
          .
        </>
      )}
    </p>
  );
}

function Question({
  q,
  set,
  guide,
  glyph,
  next,
}: {
  q: PracticeQuestion;
  set: PracticeSetDoc;
  guide: QuestionGuide;
  glyph: React.ComponentProps<typeof StatusGlyph>["status"] | null;
  next: boolean;
}) {
  const { user } = useMyStatuses();
  const { startSolving, activeProblem } = useSolving();
  const url = q.hackerRank ?? `https://leetcode.com/problems/${q.slug}/`;
  const running = activeProblem?.slug === q.slug;

  const start = (id: number) => {
    startSolving({ id, title: q.title, slug: q.slug, difficulty: q.difficulty, category: set.kind === "sql" ? "Database" : set.title, openedOnLeetCode: true });
    window.open(url, "_blank", "noopener");
  };

  return (
    <details id={q.slug} name="question" className="group scroll-mt-20">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
        {glyph && <StatusGlyph status={glyph} />}
        <span className="min-w-0 flex-1 text-base font-medium leading-6 text-text-primary group-open:font-semibold group-hover:text-pattern">
          {/* The highlighter marks where you are. */}
          <span className={next ? "-mx-1 rounded-xs bg-primary-tint px-1" : undefined}>{q.title}</span>
        </span>
        <DifficultyBadgeNew difficulty={q.difficulty} size="sm" />
        <ChevronDown className="h-4 w-4 shrink-0 text-text-tertiary transition-transform group-open:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
      </summary>
      <div className="flex flex-col gap-4 pb-6 pt-1">
        <p className="max-w-[62ch] font-display text-base leading-[26px] text-text-primary">
          <InlineText text={guide.about} />
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {user && q.hackerRank !== undefined ? (
            <SiteActions q={{ site: "hackerrank", slug: q.slug, title: q.title, url: q.hackerRank, difficulty: q.difficulty }} />
          ) : user && q.hackerRank === undefined ? (
            <>
              <Button onClick={() => start(q.number)} disabled={running} className="h-11 md:h-10">
                {running ? "Timer is running" : "Solve it on LeetCode"}
              </Button>
              <Link href={`/practice/${q.slug}`} className="inline-flex min-h-[44px] items-center text-sm font-semibold leading-5 text-pattern underline-offset-[3px] hover:underline md:min-h-0">
                Notes and squad answers
              </Link>
            </>
          ) : (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={siteLink}
            >
              Solve it on {q.hackerRank ? "HackerRank" : "LeetCode"}
            </a>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Fold label="Hint 1: why does this pattern fit?">
            <p className="text-[15px] leading-6 text-text-primary">
              <InlineText text={guide.spot} />
            </p>
          </Fold>
          <Fold label="Hint 2: what do I decide?">
            <dl className="flex flex-col gap-3">
              {set.guide.decide.map((d, i) => (
                <div key={d.name} className="grid gap-x-5 sm:grid-cols-[132px_minmax(0,1fr)]">
                  <dt className="text-[15px] font-semibold leading-6 text-text-primary">{d.name}</dt>
                  <dd className="text-[15px] leading-6 text-text-primary">
                    <InlineText text={guide.picks[i]} />
                  </dd>
                </div>
              ))}
            </dl>
          </Fold>
          {guide.extra && (
            <Fold label="Hint 3: what's new in this one?">
              <p className="text-[15px] leading-6 text-text-primary">
                <InlineText text={guide.extra} />
              </p>
            </Fold>
          )}
        </div>
      </div>
    </details>
  );
}
