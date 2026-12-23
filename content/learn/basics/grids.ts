import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "grids",
  title: "Rows and columns",
  summary: "Put a loop inside a loop, and use it to visit every box in a grid.",
  blocks: [
    {
      kind: "text",
      heading: "Seats in a hall",
      body: `A small cinema has 3 rows with 4 seats each. To check every seat, an usher walks to row 1 and looks at seats one to four. Then the usher moves to row 2 and starts again from the first seat. Then row 3.

That is a repeat inside a repeat. In code it's a loop inside a loop, called **nested loops**.

The seats themselves fit in a **grid**: an array where each box holds another array. You give two indexes, \`seats[row][column]\`, both starting at 0.`,
    },
    {
      kind: "cells",
      caption: "Counting empty seats (1 is taken, 0 is empty)",
      cols: 4,
      cells: ["1", "0", "0", "1", "0", "0", "1", "0", "1", "1", "0", "0"],
      readouts: ["r", "c", "empty"],
      steps: [
        { values: ["-", "-", "0"], note: "Three rows, four seats in each. No seat has been checked." },
        { lit: [0], values: ["0", "0", "0"], note: "Row 0, column 0. It's taken." },
        { lit: [1], done: [0], values: ["0", "1", "1"], note: "The column moves on while the row stays. This seat is empty." },
        { lit: [3], done: [0, 1, 2], values: ["0", "3", "2"], note: "End of row 0. It had 2 empty seats." },
        { lit: [4], done: [0, 1, 2, 3], values: ["1", "0", "3"], note: "Now the row moves on, and the column starts again at 0." },
        { lit: [7], done: [0, 1, 2, 3, 4, 5, 6], values: ["1", "3", "5"], note: "End of row 1." },
        { lit: [11], done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], values: ["2", "3", "7"], note: "The last seat. 7 seats are empty." },
      ],
    },
    {
      kind: "code",
      heading: "A loop inside a loop",
      code: "free-seats",
      output: "7",
      notes: [
        { part: "Outer loop", text: "picks the row, `r`. For each single row, the inner loop runs from start to finish." },
        { part: "Inner loop", text: "picks the column, `c`." },
        { part: "How many times", text: "the `if` runs 3 × 4 = 12 times. Multiply the rounds of the two loops." },
        { part: "Making the grid", text: "[cpp] You state both sizes: `int seats[3][4]`." },
        { part: "Making the grid", text: "[java] You write `int[][]`." },
        { part: "Making the grid", text: "[python] A grid is a list of lists." },
        { part: "Sizes", text: "[cpp] This program writes the sizes 3 and 4 straight into its loop tests." },
        { part: "Sizes", text: "[java] `seats.length` is the number of rows and `seats[0].length` the number of columns." },
        { part: "Sizes", text: "[python] `len(seats)` is the number of rows and `len(seats[0])` the number of columns." },
      ],
    },
    {
      kind: "code",
      heading: "Drawing the hall",
      intro: "To print one line per row, build the line in the inner loop and print it after the inner loop ends.",
      code: "seat-map",
      output: "X..X\n..X.\nXX..",
      notes: [{ part: "line = \"\"", text: "is inside the outer loop, so every row starts with empty text. The print is inside the outer loop too, but outside the inner one." }],
    },
    {
      kind: "check",
      question: "The outer loop runs 3 times. The inner loop runs 5 times. How many times does the line inside the inner loop run?",
      options: ["8", "15", "5"],
      answer: 1,
      why: "The inner loop does all 5 rounds again for each of the 3 outer rounds, so 3 × 5. Adding them gives 8, which would be two loops one after the other.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Using the same counter name, like `i`, for both loops. They get in each other's way.",
        "Writing `seats[c][r]`. Row comes first.",
        "Resetting the total inside the outer loop, so only the last row is counted.",
        "Expecting `break` in the inner loop to leave both. It leaves only the inner one.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Print four lines of stars: one star on the first line, two on the second, three on the third and four on the fourth.",
      hint: "The inner loop can depend on the outer one. On row `r`, add a star `r` times.",
      code: "star-steps",
      output: "*\n**\n***\n****",
    },
  ],
};
