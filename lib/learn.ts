import { readFileSync } from "node:fs";
import path from "node:path";
import { TRACKS } from "@/content/learn";
import ATCODER from "@/content/practice/atcoder.json";
import { atcoderRow, type AtcoderRow } from "@/lib/questions";
import type { LearnLesson, LearnTrack, Practice } from "@/content/learn/types";
import type { LessonBlock } from "@/content/primers/types";
import { ROADMAP, ROADMAP_PARTS } from "@/content/primers/roadmap";
import { visibleCode } from "@/lib/lessonCode";
import { SQL_PRACTICE } from "@/content/learn/sql/practice";
import { chapterId, PATTERNS } from "@/lib/learnProgress";
import type { LessonBlockDoc, LessonDoc, PrimerCode } from "@/types/database";

/** A lesson as the contents lists need it. */
export interface LearnEntry {
  slug: string;
  title: string;
  summary: string;
}
export interface LearnOutline {
  slug: string;
  title: string;
  intro: string;
  parts: { title: string; lessons: LearnEntry[] }[];
}
export type LearnLessonDoc = Omit<LearnLesson, "blocks" | "levels" | "practice"> & {
  /** `hints`: where the question sits on our own practice pages, when it does. */
  practice?: (Practice & { hints?: string })[];
  /** One of the first two lessons with HackerRank questions, so the page says what HackerRank is. */
  newToHackerRank?: boolean;
  blocks: LessonBlockDoc[];
  levels?: Record<"intermediate" | "advanced", LessonDoc>;
};

const entry = ({ slug, title, summary }: LearnLesson): LearnEntry => ({ slug, title, summary });

export const outline = (t: LearnTrack): LearnOutline => ({
  slug: t.slug,
  title: t.title,
  intro: t.intro,
  parts: t.parts.map((p) => ({ title: p.title, lessons: p.lessons.map(entry) })),
});

export const outlines = (): LearnOutline[] => TRACKS.map(outline);

/** Everything on the Learn page: the pattern lessons sit between the two courses. */
export function courses(): LearnOutline[] {
  const [basics, ...rest] = outlines();
  const patterns: LearnOutline = {
    slug: PATTERNS,
    title: "DSA patterns",
    intro: `Most interview questions are one of these ${ROADMAP.length} ideas in a different story. Each lesson comes in Beginner, Intermediate and Advanced.`,
    parts: ROADMAP_PARTS.map((p) => ({ title: p.title, lessons: p.patterns.map((x) => ({ slug: x.slug, title: x.pattern, summary: x.blurb })) })),
  };
  return [basics, patterns, ...rest];
}

/** How many questions the "Easy start" topic holds. */
export const easyStartCount = () => (ATCODER as unknown as AtcoderRow[]).filter((r) => atcoderRow(r).topics.includes("easy-start")).length;

/** A snippet in all three languages, read from disk. Build time only, like getLearnLesson. */
export function readSnippet(track: string, name: string): PrimerCode {
  const read = (ext: string) => visibleCode(readFileSync(path.join(process.cwd(), "content/learn", track, "code", `${name}.${ext}`), "utf8"));
  return { cpp: read("cpp"), java: read("java"), python: read("py") };
}

const sqlPage = (group: string) => `/practice/sql/${chapterId(group)}`;

function hintsFor(leetcode: string): string | undefined {
  const slug = leetcode.match(/problems\/([a-z0-9-]+)/)?.[1];
  const group = SQL_PRACTICE.find((g) => g.questions.some((q) => q.slug === slug));
  return group && `${sqlPage(group.title)}#${slug}`;
}

/**
 * A lesson with its snippets read from disk. Build time only: the lesson route
 * is fully static (dynamicParams = false), so no deployed function needs the files.
 */
export function getLearnLesson(
  track: string,
  slug: string
): { track: LearnOutline; lesson: LearnLessonDoc; setup?: string; practice?: string; easyStart?: number } | null {
  const t = TRACKS.find((x) => x.slug === track);
  const lesson = t?.parts.flatMap((p) => p.lessons).find((l) => l.slug === slug);
  if (!t || !lesson) return null;
  const withCode = (blocks: LessonBlock[]) => blocks.map((b) => ("code" in b ? { ...b, code: readSnippet(t.slug, b.code) } : b)) as LessonBlockDoc[];
  const { levels } = lesson;
  // SQL practice pages are named after the course's parts.
  const part = t.parts.find((p) => p.lessons.includes(lesson));
  const group = t.slug === "sql" ? SQL_PRACTICE.find((g) => g.title === part?.title) : undefined;
  const withHints = t.parts.flatMap((p) => p.lessons).filter((l) => l.practice?.some((q) => q.hint));
  return {
    track: outline(t),
    lesson: {
      ...lesson,
      newToHackerRank: withHints.slice(0, 2).includes(lesson),
      practice: lesson.practice?.map((q) => ({ ...q, hints: t.slug === "sql" ? hintsFor(q.href) : undefined })),
      blocks: withCode(lesson.blocks),
      levels: levels && {
        intermediate: { ...levels.intermediate, blocks: withCode(levels.intermediate.blocks) },
        advanced: { ...levels.advanced, blocks: withCode(levels.advanced.blocks) },
      },
    },
    setup: t.setup,
    practice: group && sqlPage(group.title),
    // Only after the last lesson of "Code from zero".
    easyStart: t.slug === "basics" && t.parts.at(-1)?.lessons.at(-1) === lesson ? easyStartCount() : undefined,
  };
}
