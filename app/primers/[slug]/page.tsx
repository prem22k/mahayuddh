"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { chapterLink } from "@/components/learn/Chapters";
import { BeforeThis } from "@/components/learn/BeforeThis";
import { Crumbs } from "@/components/learn/Crumbs";
import { ROADMAP, ROADMAP_PARTS } from "@/content/primers/roadmap";
import { chapterId, PATTERNS, saveCourse } from "@/lib/learnProgress";
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { ruled, SheetHeading } from "@/components/ui/Paper";
import { CodeBlock } from "@/components/approach/CodeBlock";
import { LessonBlocks, lessonHeadings, lessonReadMinutes } from "@/components/primers/LessonBlocks";
import { LevelTabs, useLessonLevel } from "@/components/primers/LevelTabs";
import { InlineText } from "@/components/notebook/RichText";
import { ErrorCard } from "@/components/ui/States";
import { ErrorScreen } from "@/components/errors/ErrorScreen";
import { PrimerSkeleton } from "@/components/skeletons/PrimersSkeleton";
import { ShareRow } from "@/components/ui/ShareRow";
import { TrackVisit } from "@/components/ui/TrackVisit";
import { getPrimer, primerReadMinutes } from "@/lib/data/primers";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import { copyPrimerToNotebook } from "@/lib/data/notebook";
import { getMyPrimerProgress, markPrimerRead } from "@/lib/data/primerProgress";
import { track } from "@/lib/analytics";
import { Problem, TriState } from "@/types/database";
import { cn } from "@/lib/utils";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

/**
 * A problem row: the ladder's when the primer has one, else the starter list.
 * `inCatalog` false means the slug has no catalog row, so no number or
 * difficulty is shown.
 */
type Starter = Omit<Problem, "difficulty"> & {
  difficulty: Problem["difficulty"] | "";
  inCatalog: boolean;
  tier?: "warm-up" | "core" | "stretch";
  note?: string;
};

/** The part of the ladder that goes with each lesson level. */
const LEVEL_TIER = { beginner: "warm-up", intermediate: "core", advanced: "stretch" } as const;

function prettify(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/** The parts of a lesson a squad member wrote. */
const TOC = [
  { id: "recognize", label: "When to use it" },
  { id: "mental-model", label: "The idea" },
  { id: "template", label: "The code" },
  { id: "complexity", label: "How fast it is" },
  { id: "mistakes", label: "Common mistakes" },
  { id: "starters", label: "Practice" },
] as const;

const NO_STARTERS: Starter[] = [];
const NO_STATUSES: Record<string, TriState> = {};

export default function PrimerPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const at = ROADMAP.findIndex((p) => p.slug === slug);
  const before = ROADMAP[at - 1];
  const after = at >= 0 ? ROADMAP[at + 1] : undefined;
  const chapter = ROADMAP_PARTS.find((p) => p.patterns.some((x) => x.slug === slug))?.title;
  useEffect(() => saveCourse(PATTERNS), []);
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const [copyMsg, setCopyMsg] = useState<string | null>(null);
  const [jumpTo, setJumpTo] = useState<string | null>(null);
  const [level, setLevel] = useLessonLevel();

  const primerQuery = useCachedQuery(
    slug ? ["primer", slug] : null,
    async () => {
      const p = await getPrimer(slug);
      if (!p) return null;
      const ladder = p.content?.ladder ?? p.starter_slugs.map((slug) => ({ slug, tier: undefined, note: undefined }));
      const slugs = ladder.map((l) => l.slug);
      const catalog = await getCatalogBySlugs(slugs).catch(() => []);
      const bySlug = new Map(catalog.map((c) => [c.title_slug, c]));
      // A slug missing from the catalog keeps its row (title from the slug)
      // but shows no number and no difficulty rather than a guessed one.
      const starters: Starter[] = ladder.map(({ slug: s, tier, note }) => {
        const hit = bySlug.get(s);
        if (hit) return { ...hit, inCatalog: true, tier, note };
        return {
          tier,
          note,
          title_slug: s,
          title: prettify(s),
          difficulty: "",
          question_id: "",
          paid_only: false,
          topics: [p.pattern],
          updated_at: new Date().toISOString(),
          inCatalog: false,
        };
      });
      return { primer: p, starters };
    },
    { freshForMs: 10 * 60_000 }
  );

  // Read state: set when the closing card has been on screen for a moment (you
  // got to the end), or from the button. Opening the page isn't reading it.
  const progressQ = useCachedQuery(userId ? ["primer-progress"] : null, () => getMyPrimerProgress());
  const isRead = !!progressQ.data?.[slug]?.read_at;
  const endRef = useRef<HTMLElement | null>(null);
  const markRead = React.useCallback(async () => {
    if (!userId) return;
    if (await markPrimerRead(slug).catch(() => false)) void invalidate("primer-progress");
  }, [slug, userId, invalidate]);

  const myStatuses = useCachedQuery(
    userId ? ["my-statuses"] : null,
    async () => toStatusMap(await getUserStatusesBySlugs(userId as string))
  );

  const primer = primerQuery.data?.primer ?? null;
  const starters = primerQuery.data?.starters ?? NO_STARTERS;
  const statusMap = myStatuses.data ?? NO_STATUSES;

  useEffect(() => {
    if (primer) {
      track("primer_read", { primer_slug: slug });
    }
  }, [primer, slug]);

  useEffect(() => {
    const el = endRef.current;
    if (!el || !userId || isRead || !progressQ.data) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) timer = setTimeout(() => void markRead(), 1500);
      else if (timer) clearTimeout(timer);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [userId, isRead, progressQ.data, markRead, primerQuery.data]);

  // Reading pages keep the solve dock out of the way: it is hidden while
  // this page is mounted and restored on unmount.
  useEffect(() => {
    const dock = document.querySelector<HTMLElement>(".solve-dock-wrap");
    if (!dock) return;
    const prev = dock.style.display;
    dock.style.display = "none";
    return () => {
      dock.style.display = prev;
    };
  }, []);

  const isSolved = (titleSlug: string) => statusMap[titleSlug.toLowerCase()] === "solved";

  // Only our own lessons: a table in one runs as a query in the reader's browser.
  const lesson = primer?.author_id ? null : (primer?.content?.levels?.[level] ?? null);
  // A lesson shows the problems for its own level first.
  const levelStarters = useMemo(
    () => (lesson ? starters.filter((s) => s.tier === LEVEL_TIER[level]) : starters),
    [lesson, starters, level]
  );

  // The contents list follows the section being read.
  useEffect(() => {
    if (!lesson) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setJumpTo(hit.target.id);
      },
      { rootMargin: "-15% 0px -75% 0px" }
    );
    document.querySelectorAll("#lesson-sheet section[id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lesson]);

  const nextStarter = useMemo(
    () => levelStarters.find((s) => !isSolved(s.title_slug)) ?? levelStarters[0] ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [levelStarters, statusMap]
  );

  // Honest, measurable progress only: read minutes estimated from content
  // length (words/200, min 1) and starters solved from the reader's own
  // user_problem_status rows. No read-state is rendered — it can't be measured.
  const readMinutes = useMemo(
    () => (lesson ? lessonReadMinutes(lesson) : primer ? primerReadMinutes(primer) : null),
    [lesson, primer]
  );
  const solvedStarters = useMemo(
    () => starters.filter((s) => isSolved(s.title_slug)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [starters, statusMap]
  );

  if (primerQuery.isLoading) return <PrimerSkeleton />;
  if (primerQuery.error && !primerQuery.data) {
    return (
      <div className="mx-auto max-w-reading">
        <ErrorCard
          message="Couldn't load this lesson. Check your connection and retry."
          onRetry={() => void primerQuery.refresh()}
        />
      </div>
    );
  }
  if (!primer) {
    return (
      <ErrorScreen
        variant="inline"
        code="404"
        title="Lesson not found"
        body="This lesson doesn't exist or may have been moved."
        actions={[
          { label: "All 23 patterns", href: `/learn/${PATTERNS}`, primary: true },
          { label: "Browse problems", href: "/practice" },
        ]}
      />
    );
  }

  const scrollTo = (id: string) => {
    setJumpTo(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Only sections with something in them are listed in the contents.
  const present: Record<(typeof TOC)[number]["id"], boolean> = {
    recognize: primer.recognize_when.length > 0,
    "mental-model": !!primer.mental_model,
    template: !!primer.template_md,
    complexity: !!primer.complexity,
    mistakes: primer.mistakes.length > 0,
    starters: true,
  };
  const toc: { id: string; label: string }[] = lesson
    ? [...lessonHeadings(lesson), { id: "starters", label: "Practice" }]
    : TOC.filter((t) => present[t.id]);
  const activeId = jumpTo ?? toc[0]?.id;
  const chooseLevel = (next: typeof level) => {
    setLevel(next);
    setJumpTo(null);
  };

  const actionBtn =
    "inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold leading-5 text-pattern underline-offset-[3px] hover:underline md:min-h-0";

  // Our own patterns have a practice page with hints; a squad's lesson links each question's page.
  const practiceHref = lesson ? `/practice/patterns/${primer.slug}` : null;
  const practice = (
    <section id="starters" aria-labelledby="starters-h" className="scroll-mt-24">
      <SheetHeading
        id="starters-h"
        title="Now try these"
        note={practiceHref ? "Each one opens with hints, so you're never stuck for long." : undefined}
        aside={
          user && starters.length > 0 ? (
            <span className="text-sm leading-5 text-text-secondary tnum">
              {solvedStarters} of {starters.length} solved
            </span>
          ) : undefined
        }
      />
      <ol className={cn("mt-4", ruled)}>
        {levelStarters.map((s) => {
          const solved = isSolved(s.title_slug);
          return (
            <li key={s.title_slug}>
              <Link
                href={practiceHref ? `${practiceHref}#${s.title_slug}` : `/practice/${s.title_slug}`}
                className="group flex items-start justify-between gap-4 py-3.5"
              >
                <span className="min-w-0">
                  <span className="block text-base font-semibold leading-6 text-text-primary group-hover:text-pattern">
                    <span className={cn(nextStarter?.title_slug === s.title_slug && "rounded-xs bg-primary-tint box-decoration-clone px-1 -mx-1")}>{s.title}</span>
                  </span>
                  {s.note && <span className="block text-[15px] leading-6 text-text-secondary">{s.note}</span>}
                </span>
                <span className="mt-0.5 flex shrink-0 items-center gap-3">
                  {s.difficulty && <DifficultyBadgeNew difficulty={s.difficulty} size="sm" />}
                  {solved && <Check className="h-4 w-4 text-verified" strokeWidth={2.25} role="img" aria-label="Solved" />}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      {practiceHref && (
        <Link
          href={practiceHref}
          className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-primary px-5 text-[15px] font-semibold leading-5 text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed max-sm:w-full"
        >
          Practise all {starters.length}, with hints
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        </Link>
      )}
    </section>
  );

  return (
    // Signed out there's no app shell, so no gutter: frame the page the way
    // the other public pages (/c/[id]) do, or text runs to the phone's edge.
    <div
      className={cn(
        "mx-auto lg:grid lg:justify-center",
        "max-w-[1040px] lg:grid-cols-[minmax(0,776px)_208px] lg:gap-10",
        !user && "px-4 pb-12 pt-6 md:px-6 md:pt-10"
      )}
    >
      <article className="flex min-w-0 flex-col gap-6">
        <Suspense fallback={null}>
          <TrackVisit artifact={`primer:${primer.slug}`} />
        </Suspense>

        <div className="flex flex-col gap-3">
          <Crumbs
            trail={[
              ["Learn", "/learn"],
              ["DSA patterns", `/learn/${PATTERNS}`],
              ...(chapter ? [[chapter, `/learn/${PATTERNS}#${chapterId(chapter)}`] as [string, string]] : []),
            ]}
          />

        </div>

        <header className="flex flex-col gap-3">
          <h1 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-text-primary md:text-[34px]">
            {primer.title}
          </h1>
          <div className="flex flex-col gap-x-6 gap-y-1 md:flex-row md:items-center md:justify-between">
            <p className="text-sm leading-5 text-text-secondary tnum">
              {!lesson && `${primer.pattern}. `}
              {readMinutes != null && `About ${readMinutes} minutes to read`}
              {starters.length > 0 && `, ${starters.length} ${starters.length === 1 ? "question" : "questions"} to practise`}
              {primer.visibility !== "public" && ". Only your squad can open this lesson"}
            </p>
            <div className="flex flex-wrap items-center gap-x-5">
              <button
                type="button"
                className={actionBtn}
                onClick={async () => {
                  try {
                    await copyPrimerToNotebook(primer.slug);
                    setCopyMsg("Copied to your notebook");
                    void invalidate("my-notes");
                    setTimeout(() => setCopyMsg(null), 4000);
                  } catch {
                    setCopyMsg("Log in to copy this lesson");
                  }
                }}
              >
                <span aria-live="polite">{copyMsg ?? "Copy to my notebook"}</span>
              </button>
              {/* A primer is shareable only when it is already public. Sending a
                  squad member's writing to a WhatsApp group is publishing it, and
                  the squad chose not to publish it. The link is also the whole
                  share: the text carries the pattern and title, never the body. */}
              {primer.visibility === "public" && (
                <ShareRow
                  path={`/primers/${primer.slug}`}
                  artifact={{ kind: "primer", id: primer.slug }}
                  text={`${primer.title} on Mahayuddh, explained at three levels`}
                  label="Share"
                  compact
                  className="h-9 px-3 text-sm"
                />
              )}
            </div>
          </div>
          <details className="group rounded-lg border border-hairline-strong bg-surface lg:hidden">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between px-4 text-[15px] font-semibold leading-6 text-pattern [&::-webkit-details-marker]:hidden">
              In this lesson
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
            </summary>
            <ol className="border-t border-hairline px-4 py-1.5">
              {toc.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => scrollTo(t.id)} className="flex min-h-[44px] w-full items-center text-left text-[15px] leading-6 text-text-primary">
                    {t.label}
                  </button>
                </li>
              ))}
            </ol>
          </details>
        </header>

        {lesson ? (
          <div>
            <LevelTabs level={level} onChange={chooseLevel} />
            <div
              id="lesson-sheet"
              role="tabpanel"
              aria-labelledby={`level-${level}`}
              className="flex flex-col gap-12 rounded-b-lg border border-hairline-strong bg-surface px-4 py-8 shadow-lifted sm:px-8 md:rounded-tr-lg md:gap-14 md:px-12 md:py-12"
            >
              <div className="flex flex-col gap-3">
                <p className="text-[17px] leading-[27px] text-text-secondary">{lesson.intro}</p>
                {level === "beginner" && (
                  <p className="text-[15px] leading-6 text-text-secondary empty:hidden">
                    <BeforeThis pattern={slug} />
                  </p>
                )}
              </div>
              {/* Keyed so a figure or question starts fresh when the level changes. */}
              <LessonBlocks key={level} lesson={lesson} />
              {practice}
            </div>
          </div>
        ) : (
          <div id="lesson-sheet" className="flex flex-col gap-12 rounded-lg border border-hairline-strong bg-surface px-4 py-8 shadow-lifted sm:px-8 md:px-12 md:py-12">
            {present.recognize && (
              <section id="recognize" className="scroll-mt-24">
                <SheetHeading title="When to use it" />
                <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 font-display text-base leading-[26px] text-text-primary marker:text-pattern">
                  {primer.recognize_when.map((r) => (
                    <li key={r} className="pl-1">
                      <InlineText text={r} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {primer.mental_model && (
              <section id="mental-model" className="scroll-mt-24">
                <SheetHeading title="The idea" />
                <div className="mt-3 flex flex-col gap-4 font-display text-base leading-[26px] text-text-primary">
                  {primer.mental_model
                    .split(/\n{2,}/)
                    .filter((para) => para.trim())
                    .map((para, i) => (
                      <p key={i} className="whitespace-pre-wrap">
                        <InlineText text={para.trim()} />
                      </p>
                    ))}
                </div>
              </section>
            )}
            {primer.template_md && (
              <section id="template" className="scroll-mt-24">
                <SheetHeading title="The code" />
                <div className="mt-3">
                  <CodeBlock code={primer.template_md} label="template" lineNumbers={false} />
                </div>
              </section>
            )}
            {primer.complexity && (
              <section id="complexity" className="scroll-mt-24">
                <SheetHeading title="How fast it is" />
                <p className="mt-3 font-display text-base leading-[26px] text-text-primary tnum">{primer.complexity}</p>
              </section>
            )}
            {primer.mistakes.length > 0 && (
              <section id="mistakes" className="scroll-mt-24">
                <SheetHeading title="Common mistakes" />
                <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 font-display text-base leading-[26px] text-text-primary marker:text-error">
                  {primer.mistakes.map((m) => (
                    <li key={m} className="pl-1">
                      <InlineText text={m} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {starters.length > 0 && practice}
          </div>
        )}

        <footer ref={endRef} className="text-[15px] leading-6 text-text-secondary">
          {!user ? (
            <p>
              <Link href={`/login?next=${encodeURIComponent(`/primers/${primer.slug}`)}`} className="font-semibold text-pattern underline-offset-[3px] hover:underline">
                Log in
              </Link>{" "}
              to keep track of what you&apos;ve read.
            </p>
          ) : isRead ? (
            <p className="inline-flex items-center gap-1.5 font-semibold text-verified">
              <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden />
              You&apos;ve read this lesson.
            </p>
          ) : (
            <button type="button" onClick={() => void markRead()} className={actionBtn}>
              Mark as read
            </button>
          )}
        </footer>

        {at >= 0 && (
          <nav aria-label="Patterns" className="flex flex-col gap-3 border-t border-hairline-strong pt-5 sm:flex-row sm:items-center sm:justify-between">
            {before ? (
              <Link href={`/primers/${before.slug}`} className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium leading-5 text-text-secondary hover:text-text-primary">
                <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                {before.pattern}
              </Link>
            ) : (
              <span />
            )}
            {after && (
              <Link href={`/primers/${after.slug}`} className={chapterLink}>
                Next pattern: {after.pattern}
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
              </Link>
            )}
          </nav>
        )}
      </article>

      {/* Sticky table of contents, desktop only */}
      <aside aria-label="On this page" className="hidden lg:block">
        <div className="sticky top-24 flex flex-col gap-3">
          <h2 className="text-[13px] font-semibold leading-[18px] text-text-primary">In this lesson</h2>
          <ol className="flex flex-col gap-0.5 border-t border-hairline-strong pt-2">
            {toc.map((t) => {
              const active = activeId === t.id;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    aria-current={active ? "location" : undefined}
                    onClick={() => scrollTo(t.id)}
                    className={cn(
                      "-mx-2 flex w-[calc(100%+16px)] rounded-md px-2 py-1.5 text-left text-[13px] leading-[18px] transition-colors",
                      active ? "bg-surface font-semibold text-text-primary" : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {t.label}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>
    </div>
  );
}
