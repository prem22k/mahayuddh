import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "strings",
  title: "Working with text",
  summary: "Measure, read, join, compare and walk through text, one character at a time.",
  blocks: [
    {
      kind: "text",
      heading: "Letters in a row",
      body: `A name painted on a shop sign is a row of letters, each in its own place. A computer sees text the same way: a **string** is a row of **characters**. A letter, a digit, a space and a comma each count as one character.

Because it's a row, much of what you know about arrays works here. There is a length, and each character has an index starting at 0.`,
    },
    {
      kind: "code",
      heading: "Length, first letter, joining",
      code: "greet",
      output: "4 A\nHi Asha\nsame",
      notes: [
        { part: "Length", text: "[cpp] Write `name.size()`." },
        { part: "Length", text: "[java] Write `name.length()`." },
        { part: "Length", text: "[python] Write `len(name)`." },
        { part: "One character", text: "[cpp, python] Write `name[0]`." },
        { part: "One character", text: "[java] Write `name.charAt(0)`." },
        { part: "+", text: "joins two strings end to end. It adds no space, so the space is inside `\"Hi \"`." },
        { part: "Two quoted pieces", text: "[cpp] can't be joined with `+`: `\"Hi \" + \"Asha\"` is an error. At least one side must be a `string` variable." },
        { part: "Comparing", text: "[cpp, python] Use `==`." },
        { part: "Comparing", text: "[java] Use `.equals()`. `==` asks whether two names mean the very same copy in memory, which can be false for equal text." },
        { part: "Capitals", text: "matter. `\"asha\"` and `\"Asha\"` are not equal." },
      ],
    },
    {
      kind: "cells",
      caption: "Turning \"chai\" backwards",
      cells: ["c", "h", "a", "i"],
      readouts: ["out"],
      steps: [
        { values: ["\"\""], note: "`out` starts as empty text: two quotes with nothing between them." },
        { lit: [0], values: ["c"], note: "Put `c` in front of `out`." },
        { lit: [1], done: [0], values: ["hc"], note: "Put `h` in front of what you have." },
        { lit: [2], done: [0, 1], values: ["ahc"], note: "Then `a`, again in front." },
        { lit: [3], done: [0, 1, 2], values: ["iahc"], note: "Then `i`. The word is now backwards." },
      ],
    },
    {
      kind: "code",
      heading: "Walking through a string",
      code: "reverse-word",
      output: "iahc",
      notes: [
        { part: "New character in front", text: "`word[i] + out` puts it first. `out + word[i]` would rebuild the word the same way round." },
        { part: "int n", text: "[cpp] holds the length. Comparing an `int` directly with `size()` makes many compilers warn you." },
        { part: "Changing a letter", text: "[cpp] You can write `word[0] = 'C'`." },
        { part: "Changing a letter", text: "[java, python] A string can never be changed. You build a new one, as `out` does here." },
        { part: "Single quotes", text: "[cpp, java] mean one character, `'a'`, a type called `char`. Double quotes mean a string." },
        { part: "Quotes", text: "[python] can be single or double. `'a'` and `\"a\"` mean the same." },
      ],
    },
    {
      kind: "check",
      question: "[cpp] `a` is a `string` holding `\"2\"` and `b` is a `string` holding `\"3\"`. What does `a + b` give?\n\n[java, python] What does `\"2\" + \"3\"` give?",
      options: ["5", "23", "An error"],
      answer: 1,
      why: "Quotes make them text, not numbers, so `+` joins them. If you said 5, you read the characters as numbers.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[java] Comparing strings with `==`. Use `.equals()`.",
        "Asking for index 3 of `\"cat\"`. The indexes are 0, 1 and 2.",
        "Forgetting that a space counts. `\"ice tea\"` has length 7.",
        "[cpp, java] Adding two `char` values and expecting text. `'a' + 'b'` gives a number.",
        "[java] Writing `word[0] = \"C\"`. Strings can't be changed.",
        "[python] Writing `word[0] = \"C\"`. Strings can't be changed.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Count the vowels (a, e, i, o, u) in the word `education` and print the count.",
      hint: "[cpp, java] Loop over the characters. Use one `if` with the five comparisons joined by `||`.\n\n[python] Loop over the characters. Use one `if` with the five comparisons joined by `or`.",
      code: "count-vowels",
      output: "5",
    },
  ],
};
