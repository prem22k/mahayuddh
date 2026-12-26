import React from "react";
import Link from "next/link";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { Fold } from "@/components/ui/Fold";
import { ruled } from "@/components/ui/Paper";
import type { PublicApproach, PublicLesson } from "@/lib/data/profilePublic";
import { titleFromSlug } from "@/lib/format";

const rowTitle = "break-words text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] group-hover:underline";

/** What someone has written for everyone: three of each, the rest under a fold. */
export function PublicProfileBody({ approaches, lessons }: { approaches: PublicApproach[]; lessons: PublicLesson[] }) {
  return (
    <>
      <Written title="Approaches" more={(n) => `${n} more ${n === 1 ? "approach" : "approaches"}`} rows={approaches.map((a) => <ApproachRow key={a.id} approach={a} />)} />
      <Written title="Lessons" more={(n) => `${n} more ${n === 1 ? "lesson" : "lessons"}`} rows={lessons.map((l) => <LessonRow key={l.id} lesson={l} />)} />
    </>
  );
}

function Written({ title, rows, more }: { title: string; rows: React.ReactElement[]; more: (n: number) => string }) {
  if (rows.length === 0) return null;
  const list = (part: React.ReactElement[], className: string) => (
    <ul className={className}>
      {part.map((row) => (
        <li key={row.key}>{row}</li>
      ))}
    </ul>
  );
  return (
    <section className="border-t border-hairline-strong px-4 py-6 sm:px-8 md:py-8">
      <h2 className="type-title text-text-primary">{title}</h2>
      {list(rows.slice(0, 3), `mt-3 ${ruled}`)}
      {rows.length > 3 && (
        <div className="mt-4">
          <Fold label={more(rows.length - 3)}>{list(rows.slice(3), "divide-y divide-hairline")}</Fold>
        </div>
      )}
    </section>
  );
}

function ApproachRow({ approach: a }: { approach: PublicApproach }) {
  const q = a.question;
  const copies = a.fork_count ?? 0;
  const published = new Date(a.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  return (
    <Link href={`/a/${a.id}`} className="group flex flex-col gap-1 py-3.5 sm:flex-row sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <h3 className={rowTitle}>
          {q?.question_id && <span className="mr-1 font-normal text-text-secondary tnum">{q.question_id}. </span>}
          {q?.title ?? titleFromSlug(a.problem_slug)}
        </h3>
        {(q?.difficulty || a.pattern) && (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {q?.difficulty && <DifficultyBadgeNew difficulty={q.difficulty} />}
            {a.pattern && <PatternChip label={a.pattern} />}
          </div>
        )}
        <p className="mt-1 line-clamp-2 text-sm leading-5 text-text-secondary">{a.core_idea.trim()}</p>
      </div>
      <div className="shrink-0 text-sm leading-5 text-text-secondary tnum sm:text-right">
        <p>{published}</p>
        {copies > 0 && (
          <p>
            Copied {copies} {copies === 1 ? "time" : "times"}
          </p>
        )}
      </div>
    </Link>
  );
}

function LessonRow({ lesson: l }: { lesson: PublicLesson }) {
  const starters = l.starter_slugs?.length ?? 0;
  return (
    <Link href={`/primers/${l.slug}`} className="group block py-3.5">
      <h3 className={rowTitle}>{l.title}</h3>
      <span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
        <PatternChip label={l.pattern} />
        {starters > 0 && (
          <span>
            {starters} starter {starters === 1 ? "question" : "questions"}
          </span>
        )}
      </span>
      {l.recognize_when?.length > 0 && <span className="mt-1 line-clamp-2 text-sm leading-5 text-text-secondary">{l.recognize_when[0]}</span>}
    </Link>
  );
}
