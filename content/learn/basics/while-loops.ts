import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "while-loops",
  title: "Repeating until something changes",
  summary: "Keep repeating while something is true, and stop at the right moment.",
  blocks: [
    {
      kind: "text",
      heading: "Saving for shoes",
      body: `You want shoes that cost 500 rupees. Every week you put 150 in a jar. You don't decide the number of weeks first. You keep going **while** you have less than 500.

A \`for\` loop is for when you know the number of rounds. A **while loop** is for when you only know what makes you stop.`,
    },
    {
      kind: "code",
      heading: "The while loop",
      code: "piggy-bank",
      output: "4 600",
      notes: [
        { part: "while", text: "asks a question, like `if` does. If it's true, the lines inside run, and then it asks again. It goes on until the answer is false." },
        { part: "The test", text: "is checked before each round, not in the middle of one. After week 3 you have 450, which is less than 500, so a whole fourth round runs." },
        { part: "Something must change", text: "inside the loop, or the answer stays true for ever. Here `money` grows each round." },
      ],
    },
    {
      kind: "text",
      heading: "Taking a number apart",
      body: `From the numbers lesson: \`n % 10\` is the last digit, and dividing by 10 removes it. Do both again and again and you visit every digit, from right to left.

You don't need to know how many digits there are. When nothing is left, \`n\` is 0, and that's when to stop.`,
    },
    {
      kind: "cells",
      caption: "Adding the digits of 4729",
      cells: ["4", "7", "2", "9"],
      cellLabels: ["", "", "", ""],
      readouts: ["n", "total"],
      steps: [
        { values: ["4729", "0"], note: "Start. No digit has been added." },
        { lit: [3], values: ["472", "9"], note: "Last digit is 9. Add it, then remove it from `n`." },
        { lit: [2], done: [3], values: ["47", "11"], note: "Now the last digit is 2." },
        { lit: [1], done: [2, 3], values: ["4", "18"], note: "Then 7." },
        { lit: [0], done: [1, 2, 3], values: ["0", "22"], note: "Then 4. `n` is now 0." },
        { done: [0, 1, 2, 3], values: ["0", "22"], note: "Is 0 more than 0? No. The loop ends and the total is 22." },
      ],
    },
    {
      kind: "code",
      heading: "The same idea in code",
      code: "digit-sum",
      output: "22",
      notes: [
        { part: "n / 10", text: "[cpp, java] drops the last digit." },
        { part: "n // 10", text: "[python] drops the last digit." },
      ],
    },
    {
      kind: "code",
      heading: "Leaving from the middle",
      intro: "What is the first number from 50 upwards that 7 divides exactly?",
      code: "first-multiple",
      output: "56",
      notes: [
        { part: "while (true)", text: "[cpp, java] means keep going, with no real test at the top." },
        { part: "while True", text: "[python] means keep going, with no real test at the top. `True` has a capital T." },
        { part: "break", text: "leaves the loop at once. The program carries on with the line after the loop. It works in `for` loops too." },
      ],
    },
    {
      kind: "check",
      question: "[cpp, java] `n` starts at 0. The loop is `while (n > 0)`, and each round adds 1 to `digits`, which starts at 0. What is `digits` at the end?\n\n[python] `n` starts at 0. The loop is `while n > 0`, and each round adds 1 to `digits`, which starts at 0. What is `digits` at the end?",
      options: ["1", "0", "The loop never ends"],
      answer: 1,
      why: "The test comes first. 0 is not more than 0, so the inside never runs. But the number 0 has one digit, so a digit counter has to treat 0 as a special case.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Forgetting to change the variable in the test. The loop never ends. This is called an **infinite loop**. Stop the program with the Stop button on the site where you run it. In a terminal, a text window on your computer for running programs, press Ctrl and C.",
        "[cpp, java] Writing `while (n = 0)` when you meant `==`.",
        "[python] Writing `while n = 0` when you meant `==`.",
        "[python] Using `/` instead of `//`. `n` turns into a decimal and the loop runs far more rounds than you expect.",
        "Needing the original number after the loop. `n` has been cut down to 0, so keep a copy first.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Count the digits of 90210 and print how many there are.",
      hint: "It is the digit loop again, but add 1 each round instead of adding the digit.",
      code: "count-digits",
      output: "5",
    },
  ],
};
