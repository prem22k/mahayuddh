import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "variables",
  title: "Remembering things",
  summary: "Store a value under a name, change it, and read it back.",
  blocks: [
    {
      kind: "text",
      heading: "A scoreboard",
      body: `Asha is batting. The scoreboard shows her name and her runs. When she hits a six, someone takes down the old number and puts up the new one. The label "runs" stays. Only the number changes.

A program needs the same thing: a place to keep a value, with a name on it. That's called a **variable**.`,
    },
    {
      kind: "cells",
      caption: "What the program remembers",
      cells: ["", ""],
      cellLabels: ["name", "runs"],
      readouts: ["On the screen"],
      steps: [
        { cells: ["Asha", ""], lit: [0], values: ["nothing yet"], note: "Make a variable called `name` and put Asha in it." },
        { cells: ["Asha", "40"], lit: [1], values: ["nothing yet"], note: "Make a variable called `runs` and put 40 in it." },
        { cells: ["Asha", "46"], lit: [1], values: ["nothing yet"], note: "She hits a six. Read `runs`, add 6, and put 46 back. The 40 is gone." },
        { cells: ["Asha", "46"], lit: [0, 1], values: ["Asha 46"], note: "Print both. Printing reads the values and leaves them where they are." },
      ],
    },
    {
      kind: "code",
      heading: "The scoreboard in code",
      code: "scoreboard",
      output: "Asha 46",
      notes: [
        { part: "The = sign", text: "means \"put this value in that variable\". It isn't a question about whether two things are equal." },
        { part: "runs = runs + 6", text: "looks odd in maths, but read it from the right: take what's in `runs`, add 6, then store the result in `runs`." },
        { part: "int and string", text: "[cpp] say what kind of value the variable holds. You have to state this first." },
        { part: "int and String", text: "[java] say what kind of value the variable holds. You have to state this first." },
        { part: "The kind of value", text: "[python] is not written. The language works it out from the value." },
        { part: "The space", text: "[cpp] `\" \"` is a space in quotes, so the two values don't run together. Each `<<` adds the next thing to the line." },
        { part: "The space", text: "[java] `\" \"` is a space in quotes. Here `+` joins the name, the space and the runs into one line of text." },
        { part: "The comma", text: "[python] lets one `print` show both values, with a space between them." },
        { part: "No quotes", text: "around `runs` when you print it. With quotes you'd print the word runs. Without them you print what's inside." },
      ],
    },
    {
      kind: "words",
      heading: "Kinds of values",
      items: [
        { word: "Whole number", meaning: "Like 46 or −3. Called `int`." },
        { word: "Decimal number", meaning: "[cpp, java] Like 72.5. Called `double`." },
        { word: "Decimal number", meaning: "[python] Like 72.5. Called `float`." },
        { word: "Text", meaning: "[cpp] Like \"Asha\", always in quotes. Called a **string**, written `string`." },
        { word: "Text", meaning: "[java] Like \"Asha\", always in quotes. Called a **string**, written `String`." },
        { word: "Text", meaning: "[python] Like \"Asha\", always in quotes. Called a **string**, written `str`." },
        { word: "Yes or no", meaning: "[cpp] Only two values, true and false. Called `bool`." },
        { word: "Yes or no", meaning: "[java] Only two values, true and false. Called `boolean`." },
        { word: "Yes or no", meaning: "[python] Only two values, True and False. Called `bool`." },
      ],
    },
    {
      kind: "check",
      question: "x starts as 5. Then y = x. Then x = 9. What is in y?",
      options: ["9", "5", "Nothing"],
      answer: 1,
      why: "y = x copied the 5 into y at that moment. Changing x later doesn't reach back and change y. If you said 9, you were thinking of y as a link to x.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Using a variable before putting anything in it. Give it a starting value first.",
        "Names with spaces. Write `total_runs` or `totalRuns`, not `total runs`.",
        "Calling everything `a`, `b` and `c`. In a week you won't remember what they were. Use names that say what's inside.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "You have 500 rupees. You buy a book for 180, then a pen for 20. Keep the money in one variable, change it after each purchase, and print what's left.",
      hint: "Start with `money` as 500. Taking away works like adding: `money = money - 180`.",
      code: "money-left",
      output: "300",
    },
  ],
};
