/**
 * The shape of a hand-written primer, one directory per pattern under
 * content/primers/<slug>/. Text lives here; code lives in ./code/<name>.{py,cpp,java}
 * and is compiled and checked by scripts/check-primer-code.mjs before it can
 * ship. scripts/primers-to-sql.mjs turns every primer into the upsert
 * migration that loads it into public.primers.
 */

export type PrimerLang = "cpp" | "java" | "python";

/** A code snippet by file name in ./code, without the extension. */
export type CodeRef = string;

export interface PrimerStep {
  /** The state after this step, as the reader would draw it (columns[0]). */
  window: string;
  /** What the code just did (columns[1]). */
  action: string;
  /** The answer so far (columns[2]). */
  best: string;
}

export interface PrimerVariant {
  name: string;
  /** How to tell you're in this variant. */
  when: string;
  /** The one change from the main template. */
  idea: string;
  code: CodeRef;
  /** The ladder problem it's taken from. */
  problemSlug: string;
}

export type LadderTier = "warm-up" | "core" | "stretch";

export interface LadderProblem {
  slug: string;
  tier: LadderTier;
  /** What this problem adds over the ones before it. */
  note: string;
}

export type LessonLevel = "beginner" | "intermediate" | "advanced";

/**
 * One piece of a lesson. Text may use `code` and **key term**; blank lines
 * split paragraphs. Write for someone reading it alone: short sentences,
 * everyday words, and explain a term before (or right where) it's first used.
 * A paragraph, list item or note starting with "[python] " or "[cpp, java] "
 * is shown only to readers of those languages.
 */
export type LessonBlock =
  | { kind: "text"; heading?: string; body: string }
  /** ordered numbers the items, for steps that must be done in turn. */
  | { kind: "list"; heading: string; items: string[]; ordered?: boolean }
  /** Terms this level needs, before the first code. */
  | { kind: "words"; heading: string; items: { word: string; meaning: string }[] }
  /** A row of boxes with a window over boxes from..to, stepped through by the reader. */
  | {
      kind: "window";
      caption: string;
      cells: string[];
      /** Printed under each box; box numbers when left out. */
      cellLabels?: string[];
      valueLabel: string;
      bestLabel: string;
      steps: { from: number; to: number; note: string; value: string; best: string }[];
    }
  /**
   * Boxes in a row, or a grid when cols is set, stepped through by the reader.
   * lit = being looked at now, done = finished with. at names a box, like
   * { left: 0, right: 5 }. A step's own cells replace the starting ones.
   */
  | {
      kind: "cells";
      caption: string;
      cells: string[];
      cols?: number;
      cellLabels?: string[];
      /** Names of the values shown under the figure; each step gives one value per name. */
      readouts: string[];
      steps: {
        cells?: string[];
        lit?: number[];
        done?: number[];
        at?: Record<string, number>;
        values: string[];
        note: string;
      }[];
    }
  /**
   * Circles joined by lines: trees, graphs, linked lists. x runs 0 to 100, y
   * from 0 down; keep circles 14 apart. edges are [from, to, label?]. In a
   * step, path lights edges ("a-b"), links replaces all edges, and tags prints
   * a short text under a circle.
   */
  | {
      kind: "graph";
      caption: string;
      directed?: boolean;
      nodes: { id: string; label?: string; x: number; y: number }[];
      edges: string[][];
      readouts: string[];
      steps: {
        lit?: string[];
        done?: string[];
        path?: string[];
        links?: string[][];
        tags?: Record<string, string>;
        values: string[];
        note: string;
      }[];
    }
  /** output is what the program prints, for snippets that are whole programs. */
  | { kind: "code"; heading: string; intro?: string; code: CodeRef; output?: string; notes: { part: string; text: string }[] }
  /** Something to write alone, with one answer behind a button. */
  | { kind: "try"; heading: string; task: string; hint?: string; code: CodeRef; output?: string }
  /** SQL course only: every row of one of the course's tables. */
  | { kind: "table"; table: string }
  /** SQL course only: a query to run and change. Every run starts from fresh tables. */
  | { kind: "sql"; heading: string; intro?: string; query: string; notes?: { part: string; text: string }[] }
  /**
   * SQL course only: the reader writes the query; it's right when it returns
   * the same rows as answer. Set ordered when row order matters. For tasks
   * that change data, look is the query run after both to compare the tables.
   */
  | { kind: "sqltask"; heading: string; task: string; hint?: string; answer: string; ordered?: boolean; look?: string }
  /**
   * The pattern itself: the steps that never change, and the choices that do,
   * filled in for several different questions. picks follow decide's order.
   */
  | { kind: "recipe"; heading: string; intro?: string; same: string[]; decide: string[]; rows: { question: string; picks: string[] }[] }
  /** One question with a single right answer (an index into options). */
  | { kind: "check"; question: string; options: string[]; answer: number; why: string };

/**
 * How a pattern solves every one of its practice questions, in guide.ts beside
 * the lesson. It teaches the pattern, not answers: no code, and no line that
 * hands over a finished solution.
 */
export interface PatternGuide {
  /** What this pattern is for, in one or two plain sentences. */
  use: string;
  /** Things in a new question that point at this pattern. */
  signs: string[];
  /** The steps that are the same in every question, in order. */
  same: string[];
  /** The choices you make for each question: a short name, and the question to ask yourself. */
  decide: { name: string; ask: string }[];
  /** One entry for every practice question, by slug. */
  questions: Record<string, QuestionGuide>;
}

export interface QuestionGuide {
  /** What the question asks, retold in one or two short sentences of our own. */
  about: string;
  /** The words or facts in it that point at the pattern. */
  spot: string;
  /** One answer for each of the guide's choices, in the same order. */
  picks: string[];
  /** The one idea it needs beyond the usual steps, explained. Left out when there is none. */
  extra?: string;
}

export interface Lesson {
  /** What this level covers, in one or two plain sentences. */
  intro: string;
  blocks: LessonBlock[];
}

export interface PrimerContent {
  slug: string;
  pattern: string;
  title: string;
  /** Position on the roadmap; also the order primers are suggested in. */
  order: number;
  /** Primer slugs worth reading first. Advisory, never a lock. */
  prerequisites: string[];
  /** One or two sentences: what the pattern is for. */
  summary: string;
  recognizeWhen: string[];
  /** The idea and why it works, in short paragraphs. */
  coreIdea: string;
  walkthrough: {
    problemSlug: string;
    input: string;
    /** How the steps go, after the input: "one step per character." */
    intro: string;
    /** Headings for the three columns, e.g. ["Window", "What happened", "Best"]. */
    columns: [string, string, string];
    steps: PrimerStep[];
    result: string;
  };
  template: { code: CodeRef; note: string };
  variants: PrimerVariant[];
  complexity: { time: string; space: string; why: string };
  mistakes: string[];
  /** When it looks like this pattern but isn't, and what to use instead. */
  notThis: string[];
  ladder: LadderProblem[];
  /** The three-level lesson. Primers without one show the older single page. */
  levels?: Record<LessonLevel, Lesson>;
}
