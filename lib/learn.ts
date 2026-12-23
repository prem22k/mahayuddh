import { readFileSync } from "node:fs";
import path from "node:path";
import { TRACKS } from "@/content/learn";
import type { LearnLesson, LearnTrack } from "@/content/learn/types";
import { ROADMAP, ROADMAP_PARTS } from "@/content/primers/roadmap";
import { visibleCode } from "@/lib/lessonCode";
import { PATTERNS } from "@/lib/learnProgress";
import type { LessonBlockDoc, PrimerCode } from "@/types/database";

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
export type LearnLessonDoc = Omit<LearnLesson, "blocks"> & { blocks: LessonBlockDoc[] };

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

/** A snippet in all three languages, read from disk. Build time only, like getLearnLesson. */
export function readSnippet(track: string, name: string): PrimerCode {
  const read = (ext: string) => visibleCode(readFileSync(path.join(process.cwd(), "content/learn", track, "code", `${name}.${ext}`), "utf8"));
  return { cpp: read("cpp"), java: read("java"), python: read("py") };
}

/**
 * A lesson with its snippets read from disk. Build time only: the lesson route
 * is fully static (dynamicParams = false), so no deployed function needs the files.
 */
export function getLearnLesson(track: string, slug: string): { track: LearnOutline; lesson: LearnLessonDoc; setup?: string } | null {
  const t = TRACKS.find((x) => x.slug === track);
  const lesson = t?.parts.flatMap((p) => p.lessons).find((l) => l.slug === slug);
  if (!t || !lesson) return null;
  const blocks = lesson.blocks.map((b) => ("code" in b ? { ...b, code: readSnippet(t.slug, b.code) } : b)) as LessonBlockDoc[];
  return { track: outline(t), lesson: { ...lesson, blocks }, setup: t.setup };
}
