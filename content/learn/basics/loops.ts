import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "loops",
  title: "Doing it again and again",
  summary: "Repeat lines of code a set number of times, and follow each round on paper.",
  blocks: [
    {
      kind: "text",
      heading: "Five laps",
      body: `A coach says, "Run 5 laps." The coach doesn't say "run a lap" five separate times. One instruction and one number are enough.

Say the laps get longer: you take 1 minute for the first, 2 for the second, and so on up to 5 for the last. How long is that in all? You keep a running total and add each lap as you finish it.

A **loop** is how you tell a computer to repeat lines like this.`,
    },
    {
      kind: "cells",
      caption: "Adding up 1 to 5",
      cells: ["1", "2", "3", "4", "5"],
      cellLabels: ["lap 1", "lap 2", "lap 3", "lap 4", "lap 5"],
      readouts: ["i", "total"],
      steps: [
        { values: ["-", "0"], note: "Before the loop, `total` is 0. Nothing has been added." },
        { lit: [0], values: ["1", "1"], note: "First round: `i` is 1. 0 + 1 is 1." },
        { lit: [1], done: [0], values: ["2", "3"], note: "`i` is 2. 1 + 2 is 3." },
        { lit: [2], done: [0, 1], values: ["3", "6"], note: "`i` is 3. 3 + 3 is 6." },
        { lit: [3], done: [0, 1, 2], values: ["4", "10"], note: "`i` is 4. 6 + 4 is 10." },
        { lit: [4], done: [0, 1, 2, 3], values: ["5", "15"], note: "`i` is 5. 10 + 5 is 15. That was the last round." },
      ],
    },
    {
      kind: "code",
      heading: "The for loop",
      code: "add-up",
      output: "15",
      notes: [
        { part: "i", text: "is a variable that counts the rounds. Programmers often name it `i`." },
        { part: "The brackets", text: "[cpp, java] hold three things: where to start (`int i = 1`), the test that must be true to run another round (`i <= 5`), and what to do after each round (`i++`, which adds 1 to `i`)." },
        { part: "for i in", text: "[python] `for i in range(1, 6):` gives `i` each number from the range in turn, and runs the lines below once for each." },
        { part: "range", text: "[python] `range(1, 6)` gives 1, 2, 3, 4, 5. It stops **before** the second number." },
        { part: "Inside the loop", text: "[cpp, java] are the lines in `{ }`. Only these repeat. The print comes after, so it happens once." },
        { part: "Inside the loop", text: "[python] are the pushed-in lines. Only these repeat. The print comes after, so it happens once." },
        { part: "total = 0", text: "goes before the loop. Inside the loop it would be wiped every round." },
      ],
    },
    {
      kind: "check",
      question: "How many times does the inside of this loop run?\n\n[cpp, java] `for (int i = 1; i < 5; i++)`\n\n[python] `for i in range(1, 5)`",
      options: ["5", "4", "6"],
      answer: 1,
      why: "`i` takes the values 1, 2, 3, 4. The loop stops when `i` reaches 5. Being wrong by one round like this is so common that it has a name: an **off by one** mistake.",
    },
    {
      kind: "code",
      heading: "Bigger steps",
      intro: "A loop doesn't have to start at 1 or go up by 1. This one prints the even numbers up to 10.",
      code: "count-by-two",
      output: "2\n4\n6\n8\n10",
      notes: [
        { part: "Start, stop, step", text: "[cpp, java] The loop starts at 2, runs while `i <= 10`, and `i = i + 2` adds 2 after each round." },
        { part: "Start, stop, step", text: "[python] They are the three numbers in `range(2, 11, 2)`. The stop is 11 so that 10 is included." },
        { part: "Counting down", text: "[cpp, java] works too. Use `i--`, which takes 1 away, with a test like `i >= 1`." },
        { part: "Counting down", text: "[python] works too. Write `range(5, 0, -1)` to get 5, 4, 3, 2, 1." },
      ],
    },
    {
      kind: "text",
      heading: "Follow it on paper",
      body: `When a loop surprises you, don't stare at it. Make a small table. Write one column for each variable, \`i\` and \`total\` here, and add one row for every round, like the picture above.

Use a small number of rounds. If it's right for 5, the same lines will work for 100.

[cpp, java] To add up 1 to 100, change the 5 to 100 and you get 5050.

[python] To add up 1 to 100, change the 6 to 101 and you get 5050.`,
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[python] Writing `range(1, 5)` and expecting 5 to be included. It isn't.",
        "[cpp, java] Using `<` where you meant `<=`, or the other way round. Check the first round and the last round by hand.",
        "[cpp, java] A semicolon right after `for (...)`. The loop then repeats nothing.",
        "Setting the total to 0 inside the loop.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Print the 7 times table: the ten numbers 7, 14, 21 and so on up to 70, one per line.",
      hint: "Count `i` from 1 to 10, and print 7 times `i`.",
      code: "seven-table",
      output: "7\n14\n21\n28\n35\n42\n49\n56\n63\n70",
    },
  ],
};
