import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "arrays",
  title: "A row of boxes",
  summary: "Keep many values under one name, reach any of them by its position, and go through them all.",
  blocks: [
    {
      kind: "text",
      heading: "Five overs",
      body: `A cricket team scores 12, 7, 25, 3 and 18 runs in five overs. You could make five variables: \`over1\`, \`over2\` and so on. Now picture 50 overs, or a lakh of exam marks. That breaks down quickly, and a loop can't walk through separate names.

What you want is one name for a whole row of boxes.

[cpp, java] That's an **array**.

[python] That's a **list**. In many books it is called an **array**.

Each box has a number, its **index**, and counting starts at 0, not 1. So \`runs[0]\` is the first box and \`runs[4]\` is the fifth.`,
    },
    {
      kind: "code",
      heading: "Making, reading and changing",
      code: "runs-row",
      output: "12 9 18",
      notes: [
        { part: "Making one", text: "[cpp] You write `int runs[] = {...}`." },
        { part: "Making one", text: "[java] You write `int[] runs = {...}`." },
        { part: "Making one", text: "[python] You write `runs = [...]`." },
        { part: "runs[1] = 9", text: "puts 9 in the second box. The 7 is gone." },
        { part: "Length", text: "[cpp] is how many boxes there are. A plain array like this doesn't offer it easily, so we keep the count in `n`." },
        { part: "Length", text: "[java] is how many boxes there are. Write `runs.length`." },
        { part: "Length", text: "[python] is how many boxes there are. Write `len(runs)`." },
        { part: "runs[n - 1]", text: "is the last box. With 5 boxes the indexes are 0 to 4, so there is no `runs[5]`." },
        { part: "Size", text: "[cpp, java] An array's size is fixed once made. Rows that grow come in a later lesson." },
        { part: "Size", text: "[python] A list can grow. That comes in a later lesson." },
      ],
    },
    {
      kind: "cells",
      caption: "Finding the biggest score",
      cells: ["12", "7", "25", "3", "18"],
      readouts: ["i", "best"],
      steps: [
        { lit: [0], values: ["-", "12"], note: "Start by taking the first score as the best so far." },
        { lit: [1], done: [0], values: ["1", "12"], note: "7 is not more than 12. Keep 12." },
        { lit: [2], done: [0, 1], values: ["2", "25"], note: "25 is more than 12, so it becomes the best." },
        { lit: [3], done: [0, 1, 2], values: ["3", "25"], note: "3 is not more than 25." },
        { lit: [4], done: [0, 1, 2, 3], values: ["4", "25"], note: "18 is not more than 25." },
        { done: [0, 1, 2, 3, 4], values: ["-", "25"], note: "Every box has been seen, so the biggest is 25." },
      ],
    },
    {
      kind: "code",
      heading: "Looping over a row",
      intro: "The loop counter does double duty: it counts rounds and picks the box.",
      code: "highest-score",
      output: "25",
      notes: [
        { part: "best = runs[0]", text: "starts from a real score. Starting from 0 would give a wrong answer if every number were below zero." },
        { part: "Why i starts at 1", text: "box 0 is already in `best`." },
        { part: "i < n", text: "[cpp, java] uses `<`, not `<=`, because the last index is `n - 1`." },
        { part: "range(1, n)", text: "[python] stops before `n`, because the last index is `n - 1`." },
      ],
    },
    {
      kind: "check",
      question: "`marks` has 4 values: 60, 72, 81, 90. What is `marks[2]`?",
      options: ["72", "81", "90"],
      answer: 1,
      why: "Indexes start at 0, so 60 is at 0, 72 at 1 and 81 at 2. If you said 72, you counted from 1.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[cpp] Asking for `runs[5]` when there are 5 boxes. Nothing checks it. You may get a random number or a crash.",
        "[java] Asking for `runs[5]` when there are 5 boxes. The program stops with an \"out of bounds\" error.",
        "[python] Asking for `runs[5]` when there are 5 boxes. The program stops with an \"out of range\" error.",
        "[python] Expecting `runs[-1]` to be an error. It gives the last value, so a wrong index can go unnoticed.",
        "[cpp, java] Using `i <= n` in the loop. That goes one box too far.",
        "[python] Using `range(n + 1)` in the loop. That goes one box too far.",
        "Using an array with no values in it for the biggest search. There is no `runs[0]` to start from.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Using the same five scores, count how many overs had more than 10 runs, and print the count.",
      hint: "Start a counter at 0. Loop from index 0, and add 1 when the score passes the test.",
      code: "big-overs",
      output: "3",
    },
  ],
};
