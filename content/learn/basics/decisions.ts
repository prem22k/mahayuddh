import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "decisions",
  title: "Making decisions",
  summary: "Make your program do one thing or another, depending on what's true.",
  blocks: [
    {
      kind: "text",
      heading: "At the ticket counter",
      body: `A bus conductor doesn't charge everyone the same. Under 5 years old travels free. From 5 to 11 pays half. Everyone else pays the full fare.

The conductor asks a question, and the answer decides what happens next. So far your programs ran every line, top to bottom. Now you'll write lines that run only sometimes.`,
    },
    {
      kind: "graph",
      caption: "The conductor's questions for an 8 year old",
      directed: true,
      nodes: [
        { id: "a", label: "<5?", x: 40, y: 0 },
        { id: "free", label: "free", x: 14, y: 24 },
        { id: "b", label: "<12?", x: 62, y: 24 },
        { id: "half", label: "half", x: 40, y: 48 },
        { id: "full", label: "full", x: 84, y: 48 },
      ],
      edges: [
        ["a", "free", "yes"],
        ["a", "b", "no"],
        ["b", "half", "yes"],
        ["b", "full", "no"],
      ],
      readouts: ["Age", "Fare"],
      steps: [
        { values: ["8", "?"], note: "A child of 8 gets on." },
        { lit: ["a"], values: ["8", "?"], note: "First question: is 8 less than 5?" },
        { lit: ["b"], path: ["a-b"], values: ["8", "?"], note: "No. So ask the next question: is 8 less than 12?" },
        { lit: ["half"], path: ["a-b", "b-half"], values: ["8", "half"], note: "Yes. The child pays half. The other two answers are skipped." },
      ],
    },
    {
      kind: "code",
      heading: "if, else if, else",
      code: "ticket",
      output: "half",
      notes: [
        { part: "if", text: "is followed by a question. The lines inside it run only when the answer is yes, which programmers call **true**. A no is **false**." },
        { part: "else if", text: "[cpp, java] is another question, asked only when the ones above were false." },
        { part: "elif", text: "[python] is short for \"else if\": another question, asked only when the ones above were false." },
        { part: "else", text: "has no question. It catches everything left over." },
        { part: "What's inside", text: "[cpp, java] is marked by `{ }`." },
        { part: "What's inside", text: "[python] is marked by a colon `:` and then by pushing the lines in by 4 spaces." },
        { part: "Comparing", text: "uses `<` less than, `>` more than, `<=` less than or equal, `>=` more than or equal, `==` equal and `!=` not equal." },
      ],
    },
    {
      kind: "check",
      question: "[cpp, java] `marks` is 90. The code asks `if (marks >= 35)` (print Pass), then `else if (marks >= 75)` (print Distinction). What is printed?\n\n[python] `marks` is 90. The code asks `if marks >= 35` (print Pass), then `elif marks >= 75` (print Distinction). What is printed?",
      options: ["Distinction", "Pass", "Pass and Distinction"],
      answer: 1,
      why: "The questions are asked from the top, and the first true one wins. 90 is at least 35, so it prints Pass and skips the rest. Put the stricter question first.",
    },
    {
      kind: "code",
      heading: "More than one question at once",
      intro: "A ride at a fair needs you to be at least 120 cm tall, and also either 10 years old or with an adult. This child is 130 cm, 9, and with an adult.",
      code: "fair-ride",
      output: "ride",
      notes: [
        { part: "&&", text: "[cpp, java] means \"and\". It is true only when both sides are true." },
        { part: "and", text: "[python] is true only when both sides are true." },
        { part: "||", text: "[cpp, java] means \"or\". It is true when at least one side is true." },
        { part: "or", text: "[python] is true when at least one side is true." },
        { part: "!", text: "[cpp, java] means \"not\". It flips true to false and false to true. Here the child is with an adult, so \"alone\" is not printed." },
        { part: "not", text: "[python] flips True to False and False to True. Here the child is with an adult, so \"alone\" is not printed." },
        { part: "Brackets", text: "[cpp, java] say what goes together. Without them, `&&` is done before `||`." },
        { part: "Brackets", text: "[python] say what goes together. Without them, `and` is done before `or`." },
        { part: "An if with no else", text: "is fine. When the answer is false, the program moves on." },
      ],
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Writing `=` when you mean `==`. One `=` puts a value in a variable. Two ask whether values are equal.",
        "[cpp, java] Writing `age > 5 && < 12`. Each side needs the whole question: `age > 5 && age < 12`.",
        "[python] Writing `age > 5 and < 12`. Each side needs the whole question: `age > 5 and age < 12`.",
        "Mixing up `<` and `<=`. Test the edge: what should happen when age is exactly 5, or exactly 12?",
        "[cpp, java] Putting a semicolon right after `if (...)`. The if then controls nothing.",
        "[python] Lining the inside lines up unevenly. The spaces are part of the code.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Keep a number in a variable and print `even` or `odd`. Try it with 37 first, then change the number and run it again.",
      hint: "An even number leaves a remainder of 0 when divided by 2.",
      code: "odd-or-even",
      output: "odd",
    },
  ],
};
