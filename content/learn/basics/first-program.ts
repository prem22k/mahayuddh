import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "first-program",
  title: "Your first program",
  summary: "Write two lines of code, run them, and know why they ran in that order.",
  blocks: [
    {
      kind: "text",
      heading: "A list of instructions",
      body: `A recipe tells a cook what to do, one line after another. A **program** does the same for a computer.

The computer starts at the first instruction, does exactly what it says, and moves to the next one. It never guesses what you meant. If the recipe says salt twice, it adds salt twice.

So writing code is mostly this: saying what you want in small, exact steps.`,
    },
    {
      kind: "code",
      heading: "Two instructions",
      intro: "This program shows two lines of text on the screen.",
      code: "hello",
      output: "Hello\nI am learning to code",
      notes: [
        { part: "Showing text", text: "[cpp] is called **printing**. You write it with `cout`, and it puts text on the screen." },
        { part: "Showing text", text: "[java] is called **printing**. You write it with `System.out.println`, and it puts text on the screen." },
        { part: "Showing text", text: "[python] is called **printing**. You write it with `print`, and it puts text on the screen." },
        { part: "<< and endl", text: "[cpp] `<<` sends what comes after it to the screen. `endl` ends the line, so the next text starts below." },
        { part: "The brackets", text: "[java] `( )` hold what you want printed. `println` then moves to a new line, so the next text starts below." },
        { part: "The brackets", text: "[python] `( )` hold what you want printed. Each `print` then moves to a new line." },
        { part: "The quotes", text: "mark where your text starts and ends. They don't get printed." },
        { part: "The semicolon", text: "[cpp, java] ends an instruction, like a full stop." },
        { part: "The end of a line", text: "[python] ends an instruction, like a full stop." },
        { part: "The other lines", text: "[cpp, java] are the frame every program needs. `main` is where the computer starts reading. Copy the frame for now. You'll understand each word later." },
      ],
    },
    {
      kind: "text",
      heading: "Run it yourself",
      body: `Reading code isn't enough. You have to run it, change it and break it.

You don't need to install anything on your computer. At the end of every lesson there's a box called **Your turn**. Type a program in it and press "Check my program". It runs, and you see what it prints.

[cpp, java] You need to be logged in to run this language here. The frame is already in the box, so you only fill in the middle.

Try it now with the program above. Then change the text inside the quotes and run it again. "Not yet" only means it doesn't print the answer to the task, so don't worry about it while you experiment.`,
    },
    {
      kind: "check",
      question: "A program prints Tea, then prints Coffee, then prints Tea again. What's on the screen?",
      options: ["Tea and Coffee, because Tea is already there", "Tea, Coffee, Tea", "Coffee, Tea, Tea"],
      answer: 1,
      why: "The computer follows each instruction once, in order. It doesn't notice that Tea was printed before, so it prints it again.",
    },
    {
      kind: "list",
      heading: "When it doesn't run",
      items: [
        "You'll see an error message, usually with a line number. Go to that line first, then check the line above it.",
        "A quote is missing. Every opening quote needs a closing one.",
        "[cpp] A capital letter is wrong. `Cout` and `cout` are different words to a computer.",
        "[java] A capital letter is wrong. `system` and `System` are different words to a computer.",
        "[python] A capital letter is wrong. `Print` and `print` are different words to a computer.",
        "[cpp, java] A semicolon is missing at the end of the line.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Write a program that prints your name on the first line and your city on the second. This is what it prints for Asha, who lives in Pune.",
      hint: "You need two printing instructions, one for each line.",
      code: "hello-name",
      output: "Asha\nPune",
    },
  ],
};
