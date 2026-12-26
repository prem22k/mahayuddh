import type { LearnLesson, LearnTrack } from "../types.ts";
import { hackerrank } from "./hackerrank.ts";
import { lesson as firstProgram } from "./first-program.ts";
import { lesson as variables } from "./variables.ts";
import { lesson as numbers } from "./numbers.ts";
import { lesson as decisions } from "./decisions.ts";
import { lesson as loops } from "./loops.ts";
import { lesson as whileLoops } from "./while-loops.ts";
import { lesson as functions } from "./functions.ts";
import { lesson as arrays } from "./arrays.ts";
import { lesson as strings } from "./strings.ts";
import { lesson as grids } from "./grids.ts";
import { lesson as countingSteps } from "./counting-steps.ts";
import { lesson as bigO } from "./big-o.ts";
import { lesson as lists } from "./lists.ts";
import { lesson as sorting } from "./sorting.ts";
import { lesson as hashMaps } from "./hash-maps.ts";
import { lesson as sets } from "./sets.ts";
import { lesson as stacksAndQueues } from "./stacks-and-queues.ts";
import { lesson as heaps } from "./heaps.ts";
import { lesson as pairs } from "./pairs.ts";
import { lesson as sortedMaps } from "./sorted-maps.ts";
import { lesson as handyFunctions } from "./handy-functions.ts";
import { lesson as whichTool } from "./which-tool.ts";
import { lesson as recursion } from "./recursion.ts";
import { lesson as classes } from "./classes.ts";
import { lesson as nodes } from "./nodes.ts";
import { lesson as readingAQuestion } from "./reading-a-question.ts";
import { lesson as firstTen } from "./first-ten.ts";

const course: LearnTrack = {
  slug: "basics",
  title: "Code from zero",
  intro: "Never written code? Begin here. Every program is shown in C++, Java and Python, and you can switch at any time.",
  parts: [
    { title: "Writing programs", lessons: [firstProgram, variables, numbers, decisions, loops, whileLoops, functions, arrays, strings, grids] },
    { title: "How fast is it?", lessons: [countingSteps, bigO] },
    { title: "The ready-made tools (STL)", lessons: [lists, sorting, pairs, hashMaps, sets, stacksAndQueues, heaps, sortedMaps, handyFunctions, whichTool] },
    { title: "Three bigger ideas", lessons: [recursion, classes, nodes] },
    { title: "Your first questions", lessons: [readingAQuestion, firstTen] },
  ],
};

/** The small HackerRank exercises come before whatever a lesson already lists. */
function withExercises(lesson: LearnLesson): LearnLesson {
  const practice = [...(hackerrank[lesson.slug] ?? []), ...(lesson.practice ?? [])];
  return practice.length ? { ...lesson, practice } : lesson;
}

export const basics: LearnTrack = { ...course, parts: course.parts.map((p) => ({ ...p, lessons: p.lessons.map(withExercises) })) };
