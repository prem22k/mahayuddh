import type { LessonBlock } from "../primers/types.ts";

/** One page of a course. Snippets named by its blocks live in <track>/code/. */
export interface LearnLesson {
  slug: string;
  title: string;
  /** What you'll be able to do after it, in one sentence. */
  summary: string;
  blocks: LessonBlock[];
  /** Questions to solve elsewhere, easiest first. */
  practice?: { title: string; href: string; note: string }[];
}

export interface LearnTrack {
  slug: string;
  title: string;
  intro: string;
  /** SQL courses: creates the tables every query runs on. */
  setup?: string;
  parts: { title: string; lessons: LearnLesson[] }[];
}
