import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some answers depend on two things at once, such as how far down and how far across you are. This lesson keeps small answers in a table, so that no small answer is worked out twice.",
    blocks: [
      {
        kind: "text",
        heading: "Walking to school",
        body: `Imagine your town is a neat grid of street corners. Your home is at the top left corner and your school is at the bottom right. There are **3 rows** of corners, with **4 corners** in each row.

You only walk **right** or **down**, so you never go backwards. **How many different routes lead to school?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Trace every route with your finger, one after another, and count them.

For this small town that works. But the number grows very fast. With 10 rows of 10 corners there are 48,620 routes. And many of them begin the same way, so you keep tracing the same streets again.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Do not count whole routes. Count **how many ways reach each corner**, and write that number on the corner.

You can enter a corner from only two places: the corner **above** it or the corner **to its left**. So its number is those two numbers added together.

Corners in the top row can be reached in only one way, straight from the left. Corners in the left column can be reached only straight from above. So they all hold 1.

Each corner is answered once and then only read. This is called **dynamic programming**: remember small answers and build bigger ones from them. Press Next.`,
      },
      {
        kind: "cells",
        caption: "Ways to reach each corner",
        cols: 4,
        cells: ["1", "1", "1", "1", "1", "", "", "", "1", "", "", ""],
        readouts: ["Above + left", "Ways"],
        steps: [
          { done: [0, 1, 2, 3, 4, 8], values: ["edges", "1"], note: "Top row and left column each have one way. Home is the top left box." },
          { cells: ["1", "1", "1", "1", "1", "2", "", "", "1", "", "", ""], lit: [5], done: [1, 4], values: ["1 + 1", "2"], note: "Add the box above and the box to the left." },
          { cells: ["1", "1", "1", "1", "1", "2", "3", "", "1", "", "", ""], lit: [6], done: [2, 5], values: ["1 + 2", "3"], note: "One along. The 2 is already known." },
          { cells: ["1", "1", "1", "1", "1", "2", "3", "4", "1", "", "", ""], lit: [7], done: [3, 6], values: ["1 + 3", "4"], note: "The middle row is full." },
          { cells: ["1", "1", "1", "1", "1", "2", "3", "4", "1", "3", "", ""], lit: [9], done: [5, 8], values: ["2 + 1", "3"], note: "Bottom row: above is 2, left is 1." },
          { cells: ["1", "1", "1", "1", "1", "2", "3", "4", "1", "3", "6", ""], lit: [10], done: [6, 9], values: ["3 + 3", "6"], note: "Above is 3, left is 3." },
          { cells: ["1", "1", "1", "1", "1", "2", "3", "4", "1", "3", "6", "10"], lit: [11], done: [7, 10], values: ["4 + 6", "10"], note: "The school corner. There are 10 routes." },
        ],
      },
      {
        kind: "check",
        question: "A corner has 6 written above it and 4 written to its left. What goes on this corner?",
        options: ["7", "10", "24"],
        answer: 1,
        why: "Every route comes from above or from the left, so add them: 6 + 4 = 10. Multiplying, or adding 1 to the bigger number, does not count the routes.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Table", meaning: "Boxes arranged in rows and columns. `table[r][c]` is the box in row `r`, column `c`." },
          { word: "Index", meaning: "The number of a row or column. Counting starts at 0, so the third row is row 2." },
          { word: "Array", meaning: "A row of boxes. A table is an array of arrays. Python calls an array a list, and C++ calls it a vector." },
          { word: "Loop", meaning: "A way to repeat the same steps. One loop inside another visits every box of a table." },
        ],
      },
      {
        kind: "code",
        heading: "The corners in code",
        intro: "`rows` and `cols` say how big the town is. `table` holds the number for each corner.",
        code: "count-routes",
        notes: [
          { part: "Fill with 1", text: "so the top row and left column are right from the start." },
          { part: "Both loops start at 1", text: "which skips that top row and left column." },
          { part: "r - 1", text: "is the box above. `c - 1` is the box to the left." },
          { part: "return", text: "hands back the bottom right box, where the school is." },
        ],
      },
      {
        kind: "text",
        heading: "How much faster is it?",
        body: `For 10 rows of 10 corners, the table needs 81 additions. Tracing means following 48,620 routes of 18 streets each.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It involves a grid, or two words, or two things that each move forward.",
          "It asks how many ways, or the largest, or the smallest.",
          "Each box can be worked out from boxes just before it.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Filling a box before the one above it and the one to its left. Go row by row, left to right.",
          "Starting every box at 0 and forgetting the edges. Then every box stays 0.",
          "Swapping rows and columns. Decide which is which and keep it.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The same table idea on two words, where each row and column stands for one more letter.",
    blocks: [
      {
        kind: "text",
        heading: "Longest common subsequence",
        body: `Take the words \`stone\` and \`tons\`. A **subsequence** is letters picked in their original order, gaps allowed. **What is the longest one that both words share?**

**State:** \`dp[i][j]\` is the answer for the first \`i\` letters of \`stone\` and the first \`j\` letters of \`tons\`.

**Rule:** if those last letters match, use them: the box diagonally up and left, plus 1. If they differ, at least one of them is not used, so take the larger of above and left.

**Start:** with no letters on one side, nothing is shared, so row 0 and column 0 are 0.`,
      },
      {
        kind: "cells",
        caption: "stone down the side, tons on top",
        cols: 6,
        cells: [
          "", "-", "t", "o", "n", "s",
          "-", "0", "0", "0", "0", "0",
          "s", "0", "", "", "", "",
          "t", "0", "", "", "", "",
          "o", "0", "", "", "", "",
          "n", "0", "", "", "", "",
          "e", "0", "", "", "", "",
        ],
        readouts: ["Letter", "Row ends at"],
        steps: [
          { values: ["none", "0"], note: "The dash means no letters. That row is all 0, and so is that column." },
          { cells: ["", "-", "t", "o", "n", "s", "-", "0", "0", "0", "0", "0", "s", "0", "0", "0", "0", "1", "t", "0", "", "", "", "", "o", "0", "", "", "", "", "n", "0", "", "", "", "", "e", "0", "", "", "", ""], lit: [17], values: ["s", "1"], note: "s matches the s at the end of tons: diagonal 0, plus 1." },
          { cells: ["", "-", "t", "o", "n", "s", "-", "0", "0", "0", "0", "0", "s", "0", "0", "0", "0", "1", "t", "0", "1", "1", "1", "1", "o", "0", "", "", "", "", "n", "0", "", "", "", "", "e", "0", "", "", "", ""], lit: [20], values: ["t", "1"], note: "t matches t. The boxes to its right copy the 1 from the left." },
          { cells: ["", "-", "t", "o", "n", "s", "-", "0", "0", "0", "0", "0", "s", "0", "0", "0", "0", "1", "t", "0", "1", "1", "1", "1", "o", "0", "1", "2", "2", "2", "n", "0", "", "", "", "", "e", "0", "", "", "", ""], lit: [27], values: ["o", "2"], note: "o matches: diagonal 1, plus 1 is 2." },
          { cells: ["", "-", "t", "o", "n", "s", "-", "0", "0", "0", "0", "0", "s", "0", "0", "0", "0", "1", "t", "0", "1", "1", "1", "1", "o", "0", "1", "2", "2", "2", "n", "0", "1", "2", "3", "3", "e", "0", "", "", "", ""], lit: [34], values: ["n", "3"], note: "n matches: diagonal 2, plus 1 is 3." },
          { cells: ["", "-", "t", "o", "n", "s", "-", "0", "0", "0", "0", "0", "s", "0", "0", "0", "0", "1", "t", "0", "1", "1", "1", "1", "o", "0", "1", "2", "2", "2", "n", "0", "1", "2", "3", "3", "e", "0", "1", "2", "3", "3"], lit: [41], values: ["e", "3"], note: "e matches nothing, so the row copies the one above. The answer is 3: ton." },
        ],
      },
      {
        kind: "code",
        heading: "The template",
        code: "lcs",
        notes: [
          { part: "m + 1 by n + 1", text: "leaves room for the empty row and column." },
          { part: "text1[i - 1]", text: "is letter number `i`, because string positions start at 0." },
          { part: "Cost", text: "is **O(m × n)** time and memory: one quick step per box, for words of length m and n." },
        ],
      },
      {
        kind: "check",
        question: "The letters differ. The box above holds 2, the box to the left holds 1 and the diagonal holds 1. What goes in?",
        options: ["3", "2", "1"],
        answer: 1,
        why: "On a mismatch take the larger of above and left, which is 2. Adding them counts letters twice. The diagonal is for a match.",
      },
      {
        kind: "text",
        heading: "Reading the letters back",
        body: `The last box gives the length, 3. To get the letters, start there and walk back. If the two letters of the box match, keep that letter and step diagonally. If not, step to whichever of above or left holds the same larger number. You collect n, then o, then t, so reverse them to get \`ton\`.

This walk needs the whole table. If the question only asks for the length, one row is enough.`,
      },
      {
        kind: "list",
        heading: "Same table, different rule",
        items: [
          "**Edit distance.** Match: copy the diagonal. Differ: 1 plus the smallest of the three neighbours.",
          "**Cheapest path through a grid.** The box's cost plus the smaller of above and left.",
          "**Split numbers into two equal halves.** Rows are items, columns are totals, boxes say yes or no.",
          "**Largest square of ones.** In a box that holds a one, 1 plus the smallest of the three neighbours.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Confusing `i` with a letter position. Row `i` covers `i` letters, and the last one is at `i - 1`.",
          "Taking the diagonal plus 1 when the letters differ.",
          "Building a huge table without checking the limits. Two inputs of 100,000 each need 10 billion boxes.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why each box is right, how to shrink the table to one row, and the loop direction that quietly gives wrong answers.",
    blocks: [
      {
        kind: "text",
        heading: "Why it is correct",
        body: `In a best common subsequence of two prefixes, look at the two last letters. If they are equal, some best answer ends by pairing them, because pairing them later never hurts. If they differ, the answer cannot use both, so dropping one of them loses nothing. Every case points to a smaller box.

For any table, check two things: the rule covers every possible last move, and every box it reads is filled earlier.`,
      },
      {
        kind: "text",
        heading: "Keeping one row",
        body: `If a row reads only the row above, keep a single row and overwrite it. In a grid, before you write \`dp[c]\` it still holds the box above, and \`dp[c-1]\` already holds the box to the left. If you also need the diagonal, save it in a variable first. You lose the ability to trace back which letters were chosen.`,
      },
      {
        kind: "code",
        heading: "Use each number once",
        intro: "**Can the numbers be split into two halves with equal totals?** That asks whether some of them add up to half. This is the **0/1 knapsack** shape: each item is taken once or not at all. `can[s]` says whether total `s` is reachable.",
        code: "knapsack-01",
        notes: [
          { part: "Right to left", text: "means `can[s - x]` has not yet been updated for this item." },
          { part: "Cost", text: "is O(n × target) time and O(target) memory." },
        ],
      },
      {
        kind: "text",
        heading: "The wrong direction",
        body: `Take \`[2,6]\`. The half is 4, and no choice makes 4, so the answer is false. Watch item 2 handled in both directions.`,
      },
      {
        kind: "cells",
        caption: "Totals 0 to 4, using the number 2 once",
        cells: ["yes", "no", "no", "no", "no"],
        cellLabels: ["0", "1", "2", "3", "4"],
        readouts: ["Direction", "can[4]"],
        steps: [
          { done: [0], values: ["start", "no"], note: "Only total 0 is possible before any item." },
          { lit: [4, 2], values: ["high to low", "no"], note: "Total 4 asks about total 2, still no. Correct." },
          { cells: ["yes", "no", "yes", "no", "no"], lit: [2, 0], values: ["high to low", "no"], note: "Total 2 asks about total 0, so it becomes yes." },
          { cells: ["yes", "no", "yes", "no", "no"], lit: [2, 0], values: ["low to high", "no"], note: "Start again, going upward. Total 2 becomes yes." },
          { cells: ["yes", "no", "yes", "no", "yes"], lit: [4, 2], values: ["low to high", "yes"], note: "Total 4 reads the yes just written. The 2 was used twice. Wrong." },
        ],
      },
      {
        kind: "code",
        heading: "Three choices: edit distance",
        intro: "**Fewest inserts, deletes and replacements to turn one word into another.** `cat` to `cut` takes 1. The edges are no longer 0: turning `i` letters into nothing takes `i` deletes.",
        code: "edit-distance",
        notes: [
          { part: "Up, left, diagonal", text: "stand for delete, insert and replace." },
        ],
      },
      {
        kind: "check",
        question: "Each coin may now be used any number of times. In a one row table over amounts, which way should the loop run?",
        options: ["High to low", "Low to high", "Either way gives the same result"],
        answer: 1,
        why: "Going upward reads boxes already updated for this coin, which is exactly reusing it. Going downward limits each coin to one use.",
      },
      {
        kind: "list",
        heading: "Looks like a table, but needs something else",
        items: [
          "**Moves in any direction with costs.** There is no safe filling order. Use Dijkstra, or breadth first search when every move costs the same.",
          "**No fixed order but no cycles,** such as longest increasing path in a grid. Use depth first search and save each answer.",
          "**Every arrangement must be listed.** Use backtracking.",
        ],
      },
    ],
  },
};
