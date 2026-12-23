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
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The walk to school is one question. Others are solved the same way. Three steps never change, and you choose three things.",
        same: [
          "Say in words what the number on one corner means.",
          "Write the edge corners, the top row and the left column.",
          "Fill the rest row by row, using the corner above and the corner to the left.",
        ],
        decide: ["A corner holds", "How to fill it", "Edge corners"],
        rows: [
          { question: "How many routes lead to school?", picks: ["the routes that reach it", "above plus left", "all 1"] },
          { question: "Some corners are closed for road works. How many routes now?", picks: ["the routes that reach it", "above plus left, but a closed corner gets 0", "1 until the first closed corner, then 0"] },
          { question: "Every corner charges a toll. What is the cheapest walk?", picks: ["the cheapest total to get there", "its toll plus the smaller of above and left", "add up the tolls along the edge"] },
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
      "The steps that every table question shares, the four things you choose, and two tables worked with real numbers.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Use a table when one number cannot say which small question you are on. `dp[i][j]` is the box in row `i`, column `j`. Filling tables like this is called dynamic programming, or DP.",
        same: [
          "**Say** what the row, the column and the box mean, in words.",
          "**Edges:** fill the boxes that need no rule, often row 0 and column 0.",
          "**Fill** so that every box you read is ready, usually row by row. Try every last choice.",
          "**Read** the answer from the right box.",
        ],
        decide: ["dp[i][j] means", "Last choice", "Edges", "Answer"],
        rows: [
          { question: "Cheapest path through a grid, moving right or down", picks: ["the cheapest cost to reach cell i, j", "came from above or left: the smaller, plus this cell", "running totals along the first row and column", "bottom right box"] },
          { question: "Longest letters two words share, in order", picks: ["the answer for the first i and first j letters", "last letters match: diagonal plus 1, else larger of above and left", "all 0", "bottom right box"] },
          { question: "Fewest edits to turn one word into another", picks: ["edits for the first i letters into the first j", "match: copy the diagonal, else 1 plus the smallest of three neighbours", "i down the side, j along the top", "bottom right box"] },
          { question: "Can some of the numbers add up to a total?", picks: ["whether the first i numbers can make total j", "leave number i, or take it and look at total j minus it", "total 0 is yes, the rest of row 0 is no", "bottom right box"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the second row",
        body: `Take the words \`stone\` and \`tons\`. A **subsequence** is letters picked in their original order, gaps allowed. **What is the longest one both words share?**

Here \`dp[i][j]\` is the answer for the first \`i\` letters of \`stone\` and the first \`j\` letters of \`tons\`. If those last letters match, use them: the box diagonally up and left, plus 1. If they differ, at least one is not used, so take the larger of above and left. With no letters on one side, nothing is shared.`,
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
        heading: "The two word table in code",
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
        heading: "Now change the choices",
        body: `**What is the cheapest way from the top left to the bottom right, moving right or down?** The grid has rows 1 3 1, then 1 5 1, then 4 2 1.

A box holds the cheapest cost to stand on that cell. The top row can only be entered from the left, so it is the running total 1, 4, 5. In the second row the boxes are 2, then 5 + the smaller of 4 and 2, which is 7, then 6. The last row is 6, 8, 7. The answer is 7.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Which two numbers name a smaller question? A cell in a grid, a length of each word, or an item and a total.",
          "Say what the box holds, in one sentence.",
          "List every possible last choice, and the box each one leaves.",
          "Combine them: add for ways, smallest or largest for best, any yes for yes or no.",
          "Fill the edges by asking what the answer is when one side is empty.",
          "Choose an order where each box you read is already filled.",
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
      "Harder tables: counting ways, filling by length or with no fixed order, stars in a pattern, and shrinking to one row.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Say what a box means.", "Fill the edges.", "Fill in an order where each box read is ready, trying every last choice.", "Read the answer."],
        decide: ["A box means", "Last choice", "Edges", "Answer"],
        rows: [
          { question: "Longest palindrome hidden in a word", picks: ["the best inside letters i to j", "ends match: the inside plus 2, else drop one end", "one letter is 1", "the box for the whole word"] },
          { question: "Ways one word hides in another", picks: ["ways to find the first j target letters in the first i letters", "skip letter i, or on a match also use it: add", "empty target is 1 way", "bottom right box"] },
          { question: "Longest rising walk in a grid", picks: ["the longest walk starting at this cell", "which larger neighbour comes next", "a cell with no larger neighbour is 1", "the largest box"] },
          { question: "Does a pattern with dots and stars match a whole text?", picks: ["whether i letters match j pattern symbols", "one symbol for one letter, or what the star does", "empty matches empty, and pairs like a*", "bottom right box"] },
        ],
      },
      {
        kind: "text",
        heading: "Counting ways",
        body: `To count, **add** the choices that never describe the same way twice. Find \`bb\` inside \`bbb\`. At the last \`b\` you may leave it, which keeps 1 way, or use it for the last target letter, which adds the 2 ways of finding \`b\` earlier. Total 3.`,
      },
      {
        kind: "text",
        heading: "Choosing the order",
        body: `A **palindrome** reads the same both ways. Its box for letters \`i\` to \`j\` reads shorter pieces inside it. So fill \`i\` from the end of the word backwards, and \`j\` forwards from \`i\`.

In the rising walk, a cell may need a neighbour in any direction, so no row order works. Ask for a cell's answer with a function that calls itself on each larger neighbour, and **save** each answer the first time. This is **memoisation**. It cannot go in circles, because values only rise. In the grid 9 9 4, 6 6 8, 2 1 1, the walk 1, 2, 6, 9 gives 4.`,
      },
      {
        kind: "text",
        heading: "A star in the pattern",
        body: `In these patterns a dot matches any letter, and \`x*\` means zero or more copies of \`x\`. So a star is never read alone. When pattern symbol \`j\` is a star, there are two choices: drop the pair, and look two columns left; or, if \`x\` matches letter \`i\`, use up that letter and stay in the same column, one row up. Either yes is enough.

The row and column marked - mean no letters and no symbols. Matching nothing with nothing is yes.`,
      },
      {
        kind: "cells",
        caption: "Text aab down the side, pattern c*a*b on top",
        cols: 7,
        cells: ["", "-", "c", "*", "a", "*", "b", "-", "", "", "", "", "", "", "a", "", "", "", "", "", "", "a", "", "", "", "", "", "", "b", "", "", "", "", "", ""],
        readouts: ["Letter", "Whole pattern"],
        steps: [
          { cells: ["", "-", "c", "*", "a", "*", "b", "-", "yes", "no", "yes", "no", "yes", "no", "a", "", "", "", "", "", "", "a", "", "", "", "", "", "", "b", "", "", "", "", "", ""], values: ["none", "no"], note: "No letters. c* and a* can each vanish: copy the box two left." },
          { cells: ["", "-", "c", "*", "a", "*", "b", "-", "yes", "no", "yes", "no", "yes", "no", "a", "no", "no", "no", "", "", "", "a", "", "", "", "", "", "", "b", "", "", "", "", "", ""], lit: [16, 17], values: ["a", "no"], note: "c is not a. Dropping c* copies a no." },
          { cells: ["", "-", "c", "*", "a", "*", "b", "-", "yes", "no", "yes", "no", "yes", "no", "a", "no", "no", "no", "yes", "yes", "no", "a", "", "", "", "", "", "", "b", "", "", "", "", "", ""], lit: [18, 19], values: ["a", "no"], note: "a matches: diagonal yes. a* takes it: above is yes." },
          { cells: ["", "-", "c", "*", "a", "*", "b", "-", "yes", "no", "yes", "no", "yes", "no", "a", "no", "no", "no", "yes", "yes", "no", "a", "no", "no", "no", "no", "yes", "no", "b", "", "", "", "", "", ""], lit: [26], values: ["a", "no"], note: "a* takes a second a, because the box above is yes." },
          { cells: ["", "-", "c", "*", "a", "*", "b", "-", "yes", "no", "yes", "no", "yes", "no", "a", "no", "no", "no", "yes", "yes", "no", "a", "no", "no", "no", "no", "yes", "no", "b", "no", "no", "no", "no", "no", "yes"], lit: [34], values: ["b", "yes"], note: "b matches b and the diagonal is yes. The text matches." },
        ],
      },
      {
        kind: "text",
        heading: "Keeping one row",
        body: `If a row reads only the row above, overwrite a single row. Before you write \`dp[c]\` it still holds the box above, and \`dp[c-1]\` holds the box to the left. Save the diagonal in a variable if you need it.

The code below asks whether numbers split into two equal halves, which means some add up to half. Each is taken once or not at all, called **0/1 knapsack**.`,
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
        kind: "cells",
        caption: "Numbers 2 and 6, half is 4: why the loop runs high to low",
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
          "**Moves in any direction with costs.** Values can go round in circles. Use Dijkstra, or breadth first search when every move costs the same.",
          "**Every arrangement must be listed.** Use backtracking.",
        ],
      },
    ],
  },
};
