import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "counting-steps",
  title: "Counting steps",
  summary: "Judge how fast a program is by counting its work, and see how that work grows.",
  blocks: [
    {
      kind: "text",
      heading: "Why not use a stopwatch",
      body: `Ravi and Meena time the same program. Ravi's new laptop takes 1 second. Meena's old one takes 4. Who is right? Both. The clock measures the laptop as much as the program.

So we count something the laptop can't change: how many **steps** the program does. A step is one small piece of work, such as adding two numbers, comparing two values or reading one box.

The count depends on how much you give the program. That size is called \`n\`: \`n\` marks to add, \`n\` names to search.`,
    },
    {
      kind: "code",
      heading: "Count them for real",
      intro: "Here are two shapes you know: one loop, and a loop inside a loop. Each counts how often its inside line runs.",
      code: "step-count",
      output: "10 10 100\n100 100 10000\n1000 1000 1000000",
      notes: [
        { part: "One loop", text: "does `n` steps." },
        { part: "Two nested loops", text: "do `n` times `n` steps, written n² and read as \"n squared\"." },
        { part: "The count", text: "is not exact: moving `i` along is work too. It doesn't change the picture, as the next lesson shows." },
      ],
    },
    {
      kind: "cells",
      caption: "How the two counts grow",
      cols: 3,
      cells: ["?", "?", "?", "?", "?", "?", "?", "?", "?"],
      cellLabels: ["n", "one loop", "nested", "n", "one loop", "nested", "n", "one loop", "nested"],
      readouts: ["Nested is bigger by"],
      steps: [
        { values: ["-"], note: "Three sizes to try. Fill in one row at a time." },
        { cells: ["10", "10", "100", "?", "?", "?", "?", "?", "?"], lit: [0, 1, 2], values: ["10 times"], note: "With 10 items, 100 steps is nothing. Both are instant." },
        { cells: ["10", "10", "100", "100", "100", "10000", "?", "?", "?"], lit: [3, 4, 5], done: [0, 1, 2], values: ["100 times"], note: "10 times more items. One loop does 10 times more work, nested does 100 times more." },
        { cells: ["10", "10", "100", "100", "100", "10000", "1000", "1000", "1000000"], lit: [6, 7, 8], done: [0, 1, 2, 3, 4, 5], values: ["1000 times"], note: "A thousand items, and nested loops already do a million steps." },
      ],
    },
    {
      kind: "text",
      heading: "What the numbers mean in seconds",
      body: `[cpp, java] As a rough guide, a computer does about 100 million simple steps a second.

[python] As a rough guide, a computer does a few million to a few tens of millions of simple steps a second.

[cpp, java] Take \`n\` as 1 lakh (100,000). One loop does 100,000 steps: about a thousandth of a second. Nested loops do 10,000,000,000 steps: about 100 seconds. Nobody waits that long for a search box.

[python] Take \`n\` as 1 lakh (100,000). One loop does 100,000 steps: a small fraction of a second. Nested loops do 10,000,000,000 steps: many minutes. Nobody waits that long for a search box.

[cpp, java] A faster laptop might turn 100 seconds into 25. A better method turns it into almost nothing. That is why people study methods.

[python] A faster laptop might cut those minutes to a quarter. A better method turns them into almost nothing. That is why people study methods.`,
    },
    {
      kind: "check",
      question: "A program with a loop inside a loop takes 1 second for n = 5,000. Both loops run n times. About how long for n = 10,000?",
      options: ["2 seconds", "4 seconds", "1 second"],
      answer: 1,
      why: "Doubling `n` doubles the outer loop and the inner loop, so the work is 2 × 2 = 4 times bigger. 2 seconds is what one loop would do.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Judging a method by trying it on 10 items. Everything is fast on 10.",
        "Counting lines of code. Three short lines with a loop inside a loop can do far more work than fifty plain lines.",
        "Thinking two loops always means n². Two loops one after the other do n + n steps. Only one inside another multiplies.",
        "Forgetting the work hidden in a function you call. A call inside a loop costs its own steps on every round.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "10 people each shake hands once with everyone else. Count the handshakes with a loop inside a loop, and print the number.",
      hint: "Person `i` shakes only with people after them, so start the inner loop at `i + 1`. That way no pair is counted twice.",
      code: "handshakes",
      output: "45",
    },
  ],
};
