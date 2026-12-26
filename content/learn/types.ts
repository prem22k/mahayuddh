import type { Lesson, LessonBlock } from "../primers/types.ts";

/** One page of a course. Snippets named by its blocks live in <track>/code/. */
export interface LearnLesson {
  slug: string;
  title: string;
  /** What you'll be able to do after it, in one sentence. */
  summary: string;
  /** The beginner level; the only one when levels is left out. */
  blocks: LessonBlock[];
  levels?: Record<"intermediate" | "advanced", Lesson>;
  /** Questions to solve elsewhere, easiest first. */
  practice?: Practice[];
}

/** A question to try. No `lang` means it's for every language. Ours with a `hint` open on the page. */
export interface Practice {
  title: string;
  href: string;
  note: string;
  lang?: "cpp" | "java" | "python";
  difficulty?: "Easy" | "Medium" | "Hard";
  hint?: string;
  /** The trap that fails a right-looking answer. */
  watch?: string;
}

export interface LearnTrack {
  slug: string;
  title: string;
  intro: string;
  /** SQL courses: creates the tables every query runs on. */
  setup?: string;
  parts: { title: string; lessons: LearnLesson[] }[];
}
