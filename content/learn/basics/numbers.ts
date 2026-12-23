import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "numbers",
  title: "Working with numbers",
  summary: "Add, subtract, multiply and divide, find what's left over, and keep very big numbers safe.",
  blocks: [
    {
      kind: "text",
      heading: "Sharing sweets",
      body: `You have 17 sweets and 5 friends. You go round the group, giving one sweet to each friend, as long as there are enough for a full round.

Two questions come out of this. How many does each friend get? How many are still in your hand? A computer can answer both, and you'll use the second one far more than you expect.`,
    },
    {
      kind: "cells",
      caption: "Dealing 17 sweets to 5 friends",
      cells: ["0", "0", "0", "0", "0"],
      cellLabels: ["Ali", "Bina", "Carl", "Devi", "Esha"],
      readouts: ["In your hand"],
      steps: [
        { values: ["17"], note: "Nobody has anything yet." },
        { cells: ["1", "1", "1", "1", "1"], lit: [0, 1, 2, 3, 4], values: ["12"], note: "First round. 5 sweets are gone." },
        { cells: ["2", "2", "2", "2", "2"], lit: [0, 1, 2, 3, 4], values: ["7"], note: "Second round." },
        { cells: ["3", "3", "3", "3", "3"], lit: [0, 1, 2, 3, 4], values: ["2"], note: "Third round. 2 is not enough for another round, so you stop." },
        { cells: ["3", "3", "3", "3", "3"], done: [0, 1, 2, 3, 4], values: ["2"], note: "Each friend gets 3. The 2 left over is called the **remainder**." },
      ],
    },
    {
      kind: "code",
      heading: "The five signs",
      intro: "[cpp, java] `+` adds, `-` takes away, `*` multiplies, `/` divides, and `%` gives the remainder.\n\n[python] `+` adds, `-` takes away, `*` multiplies, `//` divides and keeps the whole part, and `%` gives the remainder.",
      code: "share-sweets",
      output: "3 2",
      notes: [
        { part: "Dividing whole numbers", text: "[cpp, java] throws away the part after the point, so `17 / 5` is 3." },
        { part: "Two kinds of dividing", text: "[python] `17 / 5` gives 3.4. Write `17 // 5` to get 3." },
        { part: "%", text: "has nothing to do with percentages here. `17 % 5` is 2, what remains after taking out as many 5s as will fit." },
        { part: "Decimals", text: "[cpp, java] If you want 3.4, make one side a decimal number: `17.0 / 5`." },
        { part: "Negative numbers", text: "[cpp, java] can give answers you don't expect with `/` and `%`. Stick to positive ones for now." },
        { part: "Negative numbers", text: "[python] can give answers you don't expect with `//` and `%`. Stick to positive ones for now." },
      ],
    },
    {
      kind: "text",
      heading: "What the remainder is good for",
      body: `**Is it even?** \`n % 2\` is 0 for an even number and 1 for an odd one, as long as \`n\` isn't below zero. \`17 % 2\` is 1.

**What is the last digit?** \`4729 % 10\` is 9.

[cpp, java] **How do you remove the last digit?** Divide by 10 and drop the rest: \`4729 / 10\` is 472.

[python] **How do you remove the last digit?** Divide by 10 and drop the rest: \`4729 // 10\` is 472.

**Order matters.** Just like in school maths, multiplying, dividing and remainders happen before adding and taking away. So \`2 + 3 * 4\` is 14. Brackets go first: \`(2 + 3) * 4\` is 20. When two signs are equally strong, work from left to right. When in doubt, add brackets.`,
    },
    {
      kind: "code",
      heading: "Very big numbers",
      intro: "[cpp, java] An `int` is a box of fixed size. It can't go above 2147483647, which is a little over 200 crore (2 billion). For bigger values you need a bigger box.\n\n[python] Some languages limit how big a whole number can be. Yours does not, so a value in the billions needs nothing extra.",
      code: "big-number",
      output: "4000000000",
      notes: [
        { part: "long long", text: "[cpp] is the bigger box. It reaches about 9 followed by 18 zeros." },
        { part: "long", text: "[java] is the bigger box. It reaches about 9 followed by 18 zeros." },
        { part: "A bigger box", text: "[python] is not needed. Whole numbers grow as large as your computer's memory allows." },
        { part: "Going past the limit", text: "[cpp] is called **overflow**. You usually get no error, and anything can happen, often a wrong answer." },
        { part: "Going past the limit", text: "[java] is called **overflow**. You get no error, only a wrong answer: the number wraps round, often to a negative one." },
      ],
    },
    {
      kind: "check",
      question: "[cpp, java] What is `7 / 2 * 2` when all three are whole numbers?\n\n[python] What is `7 // 2 * 2`?",
      options: ["7", "6", "1"],
      answer: 1,
      why: "[cpp, java] Work from left to right. `7 / 2` is 3, because the half is thrown away. Then `3 * 2` is 6. If you said 7, you expected the lost half to come back.\n\n[python] Work from left to right. `7 // 2` is 3, because the half is thrown away. Then `3 * 2` is 6. If you said 7, you expected the lost half to come back.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[cpp, java] Expecting `5 / 2` to be 2.5. It's 2.",
        "[python] Using `/` when you wanted a whole number. `6 / 2` gives 3.0, not 3. Use `//`.",
        "[cpp] Multiplying two `int` values and storing the result in a `long long`. The multiplying already overflowed. Make one of them a `long long` first.",
        "[java] Multiplying two `int` values and storing the result in a `long`. The multiplying already overflowed. Make one of them a `long` first.",
        "[cpp] Dividing by zero. With whole numbers, anything can happen.",
        "[java, python] Dividing by zero. A whole number divided by 0 stops the program with an error.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "A film is 135 minutes long. Print how many full hours that is, then how many minutes are left over, on one line.",
      hint: "One hour is 60 minutes. You need one division and one remainder.",
      code: "split-minutes",
      output: "2 15",
    },
  ],
};
