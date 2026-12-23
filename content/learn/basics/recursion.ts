import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "recursion",
  title: "A function that calls itself",
  summary: "Solve a problem by handing a smaller piece of it to the same function, and know when it stops.",
  blocks: [
    {
      kind: "text",
      heading: "Asking down the queue",
      body: `You're far back in a long line and want to know your place. You can't see the front. So you ask the person ahead, "What's your number?" They don't know either, so they ask the person ahead of them. This goes on until someone at the very front says "I'm 1".

Then the answers travel back. Each person adds 1 to what they heard. When it reaches you, you know your place.

Each person did the same small job and passed a smaller question on. A function can do this by calling **itself**. That is **recursion**.

It needs two parts. A **base case**: the question small enough to answer straight away, like the person at the front. And a **step**: call itself on something smaller, then use the answer.`,
    },
    {
      kind: "code",
      heading: "Counting down",
      code: "countdown",
      output: "3\n2\n1\nGo",
      notes: [
        { part: "n == 0", text: "The base case. It prints and returns without calling again." },
        { part: "countdown(n - 1)", text: "The same function, with a smaller number. Each call has its own `n`." },
        { part: "return", text: "With nothing after it, `return` leaves the function early." },
      ],
    },
    {
      kind: "text",
      heading: "Calls that wait",
      body: `A factorial is a number multiplied by every whole number below it: 4 × 3 × 2 × 1 = 24. Put another way, the factorial of 4 is 4 times the factorial of 3.

The call for 4 can't multiply until the call for 3 has answered. So it **waits**. The waiting calls pile up like the stack of plates: the newest one finishes first. This pile is called the **call stack**.`,
    },
    {
      kind: "cells",
      caption: "The pile of waiting calls for factorial(4)",
      cells: ["", "", "", ""],
      cellLabels: ["first call", "", "", "newest"],
      readouts: ["Answer passed back"],
      steps: [
        { cells: ["f(4)", "", "", ""], lit: [0], values: ["-"], note: "`factorial(4)` needs `factorial(3)` first, so it waits." },
        { cells: ["f(4)", "f(3)", "", ""], lit: [1], values: ["-"], note: "`factorial(3)` needs `factorial(2)`." },
        { cells: ["f(4)", "f(3)", "f(2)", ""], lit: [2], values: ["-"], note: "`factorial(2)` needs `factorial(1)`." },
        { cells: ["f(4)", "f(3)", "f(2)", "f(1)"], lit: [3], values: ["1"], note: "Base case. `factorial(1)` returns 1 without calling anything." },
        { cells: ["f(4)", "f(3)", "f(2)", ""], lit: [2], values: ["2"], note: "`factorial(2)` wakes up: 2 × 1 = 2." },
        { cells: ["f(4)", "f(3)", "", ""], lit: [1], values: ["6"], note: "`factorial(3)`: 3 × 2 = 6." },
        { cells: ["f(4)", "", "", ""], lit: [0], values: ["24"], note: "`factorial(4)`: 4 × 6 = 24. The pile is now empty." },
      ],
    },
    {
      kind: "code",
      heading: "Factorial in code",
      code: "factorial",
      output: "24\n120",
      notes: [
        { part: "n <= 1", text: "Catches 1 and also 0, so the calls can't run past the bottom." },
        { part: "Cost", text: "`n` calls, so O(n) time. The waiting pile also takes O(n) memory, which a loop wouldn't." },
        { part: "Big answers", text: "[cpp, java] The factorial of 13 is already too big for an `int`." },
        { part: "Big answers", text: "[python] Whole numbers grow as needed, so large factorials stay correct." },
        { part: "Too deep", text: "[cpp] A very tall pile of waiting calls fills the space kept for them, and the program crashes." },
        { part: "Too deep", text: "[java] A very tall pile of calls stops the program with a `StackOverflowError`." },
        { part: "Too deep", text: "[python] At about 1,000 waiting calls the program stops with a `RecursionError`." },
      ],
    },
    {
      kind: "text",
      heading: "When it fits",
      body: `Use it when a thing holds smaller things of the same kind. A folder holds folders. A family tree holds smaller family trees. The same function that handles the whole thing can handle each part.

To check such a function, don't follow every call in your head. Check two things. Is the base case right? And if the call on the smaller piece returned the right answer, would your one step give the right answer for this piece? If both are yes, the function works.`,
    },
    {
      kind: "check",
      question: "A function `f(n)` returns 0 when `n` is 0, and otherwise `n + f(n - 1)`. What is `f(3)`?",
      options: ["3", "6", "It never ends"],
      answer: 1,
      why: "`f(3)` is 3 + `f(2)`, which is 3 + 2 + `f(1)`, which is 3 + 2 + 1 + `f(0)`. `f(0)` is 0, so the total is 6. 3 is what you'd get by forgetting the waiting additions.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Leaving out the base case. The calls pile up until the program stops.",
        "A step that doesn't get smaller, such as calling `f(n)` from `f(n)`.",
        "Jumping over the base case. If it is `n == 0` and you take away 2 from an odd number, you never land on 0.",
        "Forgetting `return` in front of the recursive call, so the answer is lost on the way back.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Add up the digits of 4729 with a function that calls itself and has no loop.",
      hint: "The last digit is the remainder after dividing by 10. Add it to the digit total of what is left. When nothing is left, return 0.",
      code: "digits-recursive",
      output: "22",
    },
  ],
};
