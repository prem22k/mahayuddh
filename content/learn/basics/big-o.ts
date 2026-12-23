import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "big-o",
  title: "Big O in plain words",
  summary: "Name how a program's work grows, and tell whether it will be fast enough.",
  blocks: [
    {
      kind: "text",
      heading: "A short name for growth",
      body: `One loop over \`n\` items does about \`n\` steps. A loop inside a loop does about n². Programmers write these as **O(n)** and **O(n²)**, read "O of n" and "O of n squared". This is **Big O**: it says how the work grows as \`n\` grows.

Big O throws details away on purpose. \`3n + 5\` steps (3 times \`n\`, plus 5) is O(n), because doubling \`n\` still roughly doubles the work. \`n² + n\` is O(n²), because for large \`n\` the n² part is nearly all of it: at \`n\` = 1,000 that is a million against a thousand.`,
    },
    {
      kind: "cells",
      caption: "Guess the number, from 1 to 16",
      cols: 8,
      cells: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16"],
      readouts: ["Guess", "Still possible"],
      steps: [
        { values: ["-", "16"], note: "A friend picks a number. After each guess they say: higher, lower or correct." },
        { lit: [7], values: ["8", "16"], note: "Guess the middle, 8. The answer is \"higher\"." },
        { lit: [11], done: [0, 1, 2, 3, 4, 5, 6, 7], values: ["12", "8"], note: "Half are gone. Guess 12: \"lower\"." },
        { lit: [9], done: [0, 1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15], values: ["10", "3"], note: "Guess 10: \"higher\"." },
        { lit: [10], done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15], values: ["11", "1"], note: "Only 11 is left. Four guesses instead of up to sixteen." },
      ],
    },
    {
      kind: "code",
      heading: "How many halvings",
      intro: "Each good guess cuts what's left in half. Here is how often a million can be halved before 1 remains.",
      code: "halving",
      output: "19",
      notes: [{ part: "O(log n)", text: "is the name for this, read \"log n\". It is roughly how many times `n` can be halved before 1 is left. A thousand times more items adds only about 10 steps." }],
    },
    {
      kind: "list",
      heading: "The names, best first, with n = 100,000",
      items: [
        "**O(1)**: the same work whatever `n` is, like reading `runs[0]`. 1 step.",
        "**O(log n)**: halving, as above. About 17 steps.",
        "**O(n)**: look at each item once. 100,000 steps.",
        "**O(n log n)**: about log n steps for each item. About 1.7 million. Good sorting, which you'll meet later, costs this.",
        "**O(n²)**: every item with every item. 10 billion.",
        "**O(2^n)**, where 2^n means 2 multiplied by itself `n` times: try every yes or no combination, such as every set of pizza toppings. 3 toppings give 8 choices, and each extra one doubles that. Hopeless here.",
      ],
    },
    {
      kind: "text",
      heading: "Reading the limit",
      body: `Practice questions tell you how large \`n\` can be. With a rough speed in mind, you know what will pass.

[cpp, java] Use about 100 million simple steps a second as that guide.

[python] Use about 10 million simple steps a second as that guide, and leave more room below each limit here.

If \`n\` is up to 20, even O(2^n) works. Up to 5,000, O(n²) is fine. Up to 100,000, you need O(n log n) or better. Up to 10 million, aim for O(n).

**Memory** is counted the same way. A few variables is O(1) memory. A second array as long as the first is O(n).

[cpp, java] A million \`int\` values take about 4 MB (megabytes, the unit memory is measured in).

[python] A list of a million numbers takes tens of MB (megabytes, the unit memory is measured in).`,
    },
    {
      kind: "check",
      question: "A program loops over `n` marks to find the total. Then it loops over them again to find the biggest. What is its Big O?",
      options: ["O(n²)", "O(n)", "O(1)"],
      answer: 1,
      why: "The loops run one after the other, so it's about 2n steps, and Big O drops the 2. n² needs one loop inside the other.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Thinking Big O gives seconds. It only says how work grows. An O(n) program can lose to an O(n²) one when `n` is tiny.",
        "Calling every loop O(n). A loop that halves `n` each round is O(log n), and a loop that always runs 10 times is O(1).",
        "Treating O(n²) as a little slower than O(n). At 100,000 items it does 100,000 times more work.",
        "Forgetting memory. An array of a billion numbers won't fit, however fast the loop is.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Adding 1 to `n` with a loop is O(n). There's an O(1) way: `n` times `n + 1`, divided by 2. Write it as a function `quickSum(n)` and print the results for 100 and 10000.",
      hint: "No loop. The function is a single `return` line.",
      code: "quick-sum",
      output: "5050\n50005000",
    },
  ],
};
