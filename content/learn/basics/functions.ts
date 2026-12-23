import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "functions",
  title: "Giving steps a name",
  summary: "Write steps once, give them a name, and use them as often as you like.",
  blocks: [
    {
      kind: "text",
      heading: "Ordering chai",
      body: `At a tea stall you say "one ginger chai". You don't say: boil water, add leaves, add ginger, pour in milk. The stall owner knows those steps by that name.

In code, a named set of steps is called a **function**. You write the steps once. After that, one line runs all of them. You can also pass in details that change, like how many cups.`,
    },
    {
      kind: "code",
      heading: "Write once, use twice",
      intro: "A bill has 3 teas at 20 rupees and 2 buns at 15. Both need the same sum: price times count.",
      code: "shop-bill",
      output: "90",
      notes: [
        { part: "cost", text: "[cpp] is the function's name. Before it comes the kind of value it gives back, `int` here." },
        { part: "cost", text: "[java] is the function's name. Before it comes the kind of value it gives back, `int` here. It also needs `static`; treat that as part of the frame for now." },
        { part: "cost", text: "[python] is the function's name. `def` comes before it." },
        { part: "price and count", text: "are **parameters**: empty boxes that get filled each time the function is used." },
        { part: "cost(20, 3)", text: "is a **call**. It runs the steps with `price` as 20 and `count` as 3. Order matters." },
        { part: "return", text: "hands a value back to the line that called, and leaves the function at once." },
        { part: "main", text: "[cpp, java] was a function all along. It's the one the computer calls first. Put your functions above the code that uses them." },
        { part: "Order in the file", text: "[python] matters: put your functions above the code that uses them." },
      ],
    },
    {
      kind: "cells",
      caption: "What happens during the two calls",
      cells: ["", "", "", ""],
      cellLabels: ["price", "count", "tea", "buns"],
      readouts: ["Now running"],
      steps: [
        { values: ["main"], note: "The program starts in its main part, the lines that use `cost`. Writing `cost` ran nothing yet." },
        { cells: ["20", "3", "", ""], lit: [0, 1], values: ["cost"], note: "`cost(20, 3)` is called. The two numbers go into `price` and `count`." },
        { cells: ["", "", "60", ""], lit: [2], values: ["main"], note: "It returns 60, which lands in `tea`. `price` and `count` are thrown away." },
        { cells: ["15", "2", "60", ""], lit: [0, 1], values: ["cost"], note: "Second call. Fresh boxes are filled with 15 and 2." },
        { cells: ["", "", "60", "30"], lit: [3], values: ["main"], note: "It returns 30. Now the program can add 60 and 30." },
      ],
    },
    {
      kind: "text",
      heading: "return is not print",
      body: `**Print** shows a value on the screen for a person. **Return** hands a value to the program, so it can keep working with it. \`cost\` prints nothing. The last line adds the two results and prints once.

If \`cost\` only printed 60, you couldn't add it to anything.

Variables made inside a function, parameters included, stay inside it. The main part can't see \`price\`. And if a function changes a number it was given, the caller's number stays as it was, because the function got a copy.`,
    },
    {
      kind: "code",
      heading: "Functions calling functions",
      intro: "Once you can find the bigger of two numbers, three numbers take one line.",
      code: "biggest-of-three",
      output: "45",
      notes: [
        { part: "Two returns", text: "If `a > b`, the first one runs and the function is over. So the last line is reached only when it isn't." },
        { part: "Inside out", text: "`bigger(a, b)` runs first and gives 45. Then `bigger(45, c)` runs." },
      ],
    },
    {
      kind: "check",
      question: "A function `twice(n)` returns `n * 2`. What is `twice(twice(3)) + 1`?",
      options: ["7", "13", "14"],
      answer: 1,
      why: "The inner call gives 6. The outer call doubles that to 12. Then 1 is added. 14 would mean adding the 1 before the last doubling.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Writing a function and never calling it. Nothing happens.",
        "Printing inside the function when the caller needs the value back.",
        "[cpp] Forgetting `return` on one path. Anything can happen, often a junk value.",
        "[java] Forgetting `return` on one path. The program refuses to run.",
        "[python] Forgetting `return` on one path. You get `None`, which means no value.",
        "Calling with the values in the wrong order.",
        "[cpp, java] Writing `int` for a function that only does a job and gives nothing back. Those are marked with `void`.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Write a function `sumUpTo(n)` that returns 1 + 2 + ... up to `n`. Call it with 5 and with 10, and print each result.",
      hint: "Move your adding loop inside the function, and end with `return total`.",
      code: "sum-up-to",
      output: "15\n55",
    },
  ],
};
