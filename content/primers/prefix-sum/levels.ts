import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some questions ask for the sum of one part of a row of numbers, then another part, then another. This lesson shows how to answer each one with a single subtraction.",
    blocks: [
      {
        kind: "text",
        heading: "The cricket scoreboard",
        body: `A team scored these runs in six overs: 6, 4, 11, 2, 8, 5. (An over is a set of six balls.)

Your friend keeps asking questions. **How many runs came in overs 3 to 5?** Then overs 2 to 6. Then overs 4 to 4.`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `For overs 3 to 5, add 11 + 2 + 8 = 21. For overs 2 to 6, add 4 + 11 + 2 + 8 + 5 = 30.

It works, but you add the same numbers again for every question. With a long season of 10,000 overs and 10,000 questions, you might do about 100 million additions.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `A scoreboard does not show each over alone. It shows the **score so far**: 6, 10, 21, 23, 31, 36.

Now ask about overs 3 to 5. After over 5 the score was 31. Before over 3 started, it was 10. The runs in between are 31 − 10 = 21. One subtraction, however long the stretch.

Put a 0 at the front, meaning "before anyone batted". Then a question that starts at over 1 works the same way as any other.

These running scores are called **prefix sums**. A prefix is the front part of a row.`,
      },
      {
        kind: "cells",
        caption: "Building the scoreboard",
        cells: ["0", "?", "?", "?", "?", "?", "?"],
        cellLabels: ["start", "over 1", "over 2", "over 3", "over 4", "over 5", "over 6"],
        readouts: ["Sum"],
        steps: [
          { cells: ["0", "6", "?", "?", "?", "?", "?"], lit: [1], done: [0], values: ["0 + 6 = 6"], note: "Over 1 scored 6." },
          { cells: ["0", "6", "10", "?", "?", "?", "?"], lit: [2], done: [0, 1], values: ["6 + 4 = 10"], note: "Take the score before and add over 2." },
          { cells: ["0", "6", "10", "21", "?", "?", "?"], lit: [3], done: [0, 1, 2], values: ["10 + 11 = 21"], note: "Add over 3." },
          { cells: ["0", "6", "10", "21", "23", "?", "?"], lit: [4], done: [0, 1, 2, 3], values: ["21 + 2 = 23"], note: "Add over 4." },
          { cells: ["0", "6", "10", "21", "23", "31", "?"], lit: [5], done: [0, 1, 2, 3, 4], values: ["23 + 8 = 31"], note: "Add over 5." },
          { cells: ["0", "6", "10", "21", "23", "31", "36"], lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["31 + 5 = 36"], note: "Add over 6. The board is ready." },
          { cells: ["0", "6", "10", "21", "23", "31", "36"], lit: [2, 5], values: ["31 − 10 = 21"], note: "Overs 3 to 5: the score after over 5 take away the score after over 2." },
        ],
      },
      {
        kind: "check",
        question: "Using the scores 0, 6, 10, 21, 23, 31, 36, how many runs came in overs 4 to 6?",
        options: ["13, from 36 − 23", "15, from 36 − 21", "36"],
        answer: 1,
        why: "Take away the score from before over 4, which is the score after over 3: 21. Using 23 throws away over 4 as well.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Array", meaning: "A row of boxes, each holding one number. The six overs are an array. Python calls it a list, and C++ calls it a vector." },
          { word: "Index", meaning: "The number of a box. Counting starts at 0, so over 1 sits in box 0 and over 3 in box 2." },
          { word: "Variable", meaning: "A name for a value you want to remember, such as `totals`." },
          { word: "Loop", meaning: "A way to repeat the same step, once for each over here." },
          { word: "Function", meaning: "A named set of steps that you can use again. You give it values and it hands back an answer." },
        ],
      },
      {
        kind: "code",
        heading: "The scoreboard in code",
        intro: "[cpp, java] `buildTotals` makes the board once. `runsBetween` answers one question.\n\n[python] `build_totals` makes the board once. `runs_between` answers one question.\n\n`first` and `last` are box numbers, so overs 3 to 5 are boxes 2 to 4.",
        code: "over-runs",
        notes: [
          { part: "len(runs) + 1", text: "asks for one more box than there are overs, for the 0 at the front. In C++ it is `runs.size() + 1` and in Java `runs.length + 1`." },
          { part: "totals[over + 1]", text: "is the score after this over: the score before it, plus its runs." },
          { part: "totals[last + 1]", text: "is the score after the last over you care about." },
          { part: "totals[first]", text: "is the score before the first one. Taking it away leaves only your stretch." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "Cricket is one story. The same three steps answer other questions, and you choose two things.",
        same: [
          "Write down the sum so far after each item, starting with 0.",
          "Find the sum just after your part ends, and the sum just before it starts.",
          "Take the second away from the first.",
        ],
        decide: ["What you add up", "What you take away"],
        rows: [
          { question: "How many runs came in overs 3 to 5?", picks: ["runs in each over", "score after over 5, minus score after over 2"] },
          { question: "How much rain fell from day 4 to day 10?", picks: ["rain on each day", "total after day 10, minus total after day 3"] },
          { question: "How many pages did you read from Tuesday to Friday?", picks: ["pages on each day", "total after Friday, minus total after Monday"] },
        ],
      },
      {
        kind: "text",
        heading: "What you save",
        body: `Building the board takes one addition for each over: 10,000 additions for 10,000 overs. After that, 10,000 questions cost 10,000 subtractions.

The board takes extra room to store. You trade that room for speed.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It asks for sums of stretches, which means numbers next to each other.",
          "There are many such questions about the same row.",
          "The numbers in the row don't change between questions.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Leaving out the 0 at the front.",
          "Subtracting `totals[last]` in place of `totals[last + 1]`, which loses the last over.",
          "Using an old board after a number in the row has changed.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The steps that never change with running totals, the choices you make for each question, and two rows worked through.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **prefix sum** is the total from the start up to here. A stretch is the total where it ends minus the total before it starts. A **hash map** is a table that finds a key quickly, used here to look up earlier totals.",
        same: [
          "Walk along the row, keeping a running total.",
          "A stretch is the current total minus an earlier one.",
          "Start the memory with total 0, look up, then store the current total.",
        ],
        decide: ["Running value", "Remember", "Answer"],
        rows: [
          { question: "What is the sum from left to right, asked many times?", picks: ["the total", "every total, with a 0 in front", "total after right, minus total before left"] },
          { question: "Where do the left side and the right side add to the same?", picks: ["the total of the left side", "the grand total", "right side = grand total − left − this number"] },
          { question: "How many stretches add up to k?", picks: ["the total", "how often each total appeared", "add the count of total − k"] },
          { question: "How long is the longest stretch with as many 0s as 1s?", picks: ["the total, with 0 as −1", "the first position of each total", "the distance back to that position"] },
        ],
      },
      {
        kind: "text",
        heading: "One row in full: counting stretches",
        body: `The array is 1, 2, 3, −3, 3. **How many stretches of neighbouring numbers add up to exactly 3?**

Keep a running total, \`prefix\`. A stretch ending here has sum 3 exactly when an earlier total was \`prefix - 3\`, because the difference of the two totals is the stretch.

So count how often each total has happened, in the hash map. Start it with total 0 seen once, for the empty front.`,
      },
      {
        kind: "cells",
        caption: "Stretches of 1, 2, 3, −3, 3 adding to 3",
        cells: ["1", "2", "3", "−3", "3"],
        readouts: ["Total", "Looking for", "Stretches found"],
        steps: [
          { lit: [0], values: ["1", "−2", "0"], note: "No earlier total was −2. Record total 1." },
          { lit: [1], done: [0], values: ["3", "0", "1"], note: "Total 0 happened once, at the start. So 1, 2 is a stretch." },
          { lit: [2], done: [0, 1], values: ["6", "3", "2"], note: "Total 3 happened once. The stretch after it is the single 3." },
          { lit: [3], done: [0, 1, 2], values: ["3", "0", "3"], note: "Total 0 once: 1, 2, 3, −3. Total 3 has now happened twice." },
          { lit: [4], done: [0, 1, 2, 3], values: ["6", "3", "5"], note: "Total 3 happened twice, so two stretches end here: 3, −3, 3 and the last 3." },
        ],
      },
      {
        kind: "code",
        heading: "Look up, then record",
        code: "subarray-sum-k",
        notes: [
          { part: "{0: 1}", text: "is the empty front. Without it, this example gives 3 and not 5, losing every stretch that starts at the first number." },
          { part: "prefix - k", text: "is the earlier total that makes the stretch add to `k`." },
          { part: "Order", text: "matters. Recording first would let a total match itself when `k` is 0." },
        ],
      },
      {
        kind: "text",
        heading: "A second row: the balance point",
        body: `**In 4, 2, 5, 1, 5, where do the numbers on the left add to the same as those on the right?** The running total stays. This time you need no map, only the grand total, 17.

At the first 4, the left is 0 and the right is 17 − 0 − 4 = 13. At the 2, the left is 4 and the right is 11. At the 5, the left is 6 and the right is 17 − 6 − 5 = 6. They match, so the answer is position 2, counting from 0.`,
      },
      {
        kind: "text",
        heading: "Why not slide a window",
        body: `A window shrinks from the left when the total is too big. That assumes adding more can only make it bigger. The −3 breaks that: the total goes down again.

This method never drops anything, so negative numbers are fine. It takes **O(n)** time, said "order n": twice the numbers, about twice the work. The map needs O(n) memory.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Is it about a stretch of neighbours? If not, this may be another pattern.",
          "What do I add up? Recode items if needed, so the wanted stretch has a simple total.",
          "Am I asked for given stretches? Keep all the totals and subtract.",
          "Am I searching for stretches? Write down which earlier total would make one work.",
          "How many: keep counts. Longest: keep the first position.",
        ],
      },
      {
        kind: "check",
        question: "The array is 2, −2, 2 and the target is 2. How many stretches add up to 2?",
        options: ["1", "2", "3"],
        answer: 2,
        why: "The stretches are the first 2, the last 2, and all three together. Counting only the single boxes misses the one that dips and comes back.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Forgetting the starting total 0.",
          "Recording the current total before looking.",
          "Letting big totals overflow. Use a 64-bit number (`long long` in C++, `long` in Java) when the limits are large.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "The same pairs of totals answer \"longest\" and \"divisible\" questions once you change what the map remembers. Each change has its own trap.",
    blocks: [
      {
        kind: "text",
        heading: "Why nothing is missed",
        body: `Every stretch is a pair of running totals: one before it starts and one where it ends. Its sum is their difference. A stretch ending at position i is checked at position i, against all earlier totals and nothing else. So each pair is counted exactly once.

This needs an operation you can undo. Sums, XOR and counts of each letter work. Maximum does not: knowing the biggest of the whole front and of a shorter front does not tell you the biggest of what is between.`,
      },
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The same subtraction works with remainders, on grids and backwards.",
        same: [
          "Build running values.",
          "Take an earlier one away from a later one.",
          "Keep only what the question needs about the earlier ones.",
        ],
        decide: ["Running value", "Remember", "Answer"],
        rows: [
          { question: "How many stretches have a sum divisible by k?", picks: ["the remainder after dividing by k", "how often each remainder appeared", "add the count of the same remainder"] },
          { question: "How many rectangles in a grid add up to a target?", picks: ["column sums of a band of rows, added across", "a fresh count for each band", "add the count of total − target"] },
          { question: "Does a car ever carry more than its seats?", picks: ["riders in the car", "only the changes at each stop", "the running total of changes"] },
          { question: "Which three separate stretches of length k add up to most?", picks: ["each stretch's total", "the best start on each side", "try every middle one"] },
        ],
      },
      {
        kind: "text",
        heading: "When you want the longest",
        body: `**In 0, 1, 1, 0, 1, 0, how long is the longest stretch with as many 0s as 1s?**

Count each 0 as −1. A balanced stretch then sums to 0, so its two end totals are equal. To make it as long as possible, keep only the **first** position of each total. The start of the front counts as total 0 at position −1.`,
      },
      {
        kind: "cells",
        caption: "First place each total appeared",
        cells: ["0", "1", "1", "0", "1", "0"],
        readouts: ["Total", "Longest"],
        steps: [
          { lit: [0], values: ["−1", "0"], note: "Total −1 is new. Remember position 0." },
          { lit: [1], done: [0], values: ["0", "2"], note: "Total 0 was first at −1, so the length is 1 − (−1) = 2." },
          { lit: [2], done: [0, 1], values: ["1", "2"], note: "Total 1 is new. Remember position 2." },
          { lit: [3], done: [0, 1, 2], values: ["0", "4"], note: "Total 0 again: 3 − (−1) = 4." },
          { lit: [4], done: [0, 1, 2, 3], values: ["1", "4"], note: "Total 1 was first at 2, giving only 2." },
          { lit: [5], done: [0, 1, 2, 3, 4], values: ["0", "6"], note: "Total 0 once more: 5 − (−1) = 6, the whole row." },
        ],
      },
      {
        kind: "code",
        heading: "Keep the first position",
        code: "longest-balanced",
        notes: [
          { part: "{0: -1}", text: "stores a position, not a count, so the empty front sits just before box 0." },
          { part: "The else", text: "is essential. Overwriting with a later position can only make later stretches shorter." },
        ],
      },
      {
        kind: "text",
        heading: "Remainders in place of totals",
        body: `How many stretches of 4, 5, 0, −2, −3, 1 have a sum divisible by 5? The difference of two totals divides by 5 exactly when both leave the same remainder. So count remainders, not totals. The answer is 7.

The trap: in C++ and Java, a negative number can leave a negative remainder, so −1 and 4 would look different. Shift it back into the range 0 to k − 1.`,
      },
      {
        kind: "code",
        heading: "Counting remainders",
        code: "divisible-by-k",
        notes: [
          { part: "((rem + x) % k + k) % k", text: "gives a remainder from 0 to k − 1 in every language." },
          { part: "seen", text: "again starts with remainder 0 seen once, for stretches that start at the front." },
        ],
      },
      {
        kind: "text",
        heading: "Grids, and changes at the ends",
        body: `On a grid, keep the total of the rectangle from the top left corner to each square. For the rows 1, 2 and 3, 4 those totals are 1, 3 and 4, 10. A rectangle is the big corner, minus the part above, minus the part to the left, plus the overlap taken away twice. The bottom right 4 is 10 − 3 − 4 + 1.

To count rectangles, choose a top and bottom row and add each column between them. The band 1, 2 over 3, 4 becomes 4, 6. Now it is a one row question.

In reverse: if 3 riders travel from stop 1 to stop 4, write +3 at stop 1 and −3 at stop 4. Running totals over stops 0 to 4 give 0, 3, 3, 3, 0.`,
      },
      {
        kind: "text",
        heading: "Three stretches that don't overlap",
        body: `**In 1, 2, 1, 2, 6, 7, 5, 1, pick three pieces of length 2 with the biggest total.** First list every piece's total by where it starts: 3, 3, 3, 8, 13, 12, 6.

Fix the middle piece. The first must start at least 2 earlier, and the third at least 2 later. So keep two lists: the best start at or before each place, and the best at or after it. Then each middle start takes one look on each side, and the whole job is O(n).

Here the answer is starts 0, 3 and 5, totals 3 + 8 + 12 = 23. On a tie keep the earlier start.`,
      },
      {
        kind: "check",
        question: "You want the longest stretch with sum 0, and a total shows up for the third time. What do you do with its stored position?",
        options: ["Replace it with the new position", "Leave the first one in place", "Delete it"],
        answer: 1,
        why: "The earliest position gives the longest stretch for this and every later repeat. Replacing it is right for no later question.",
      },
      {
        kind: "list",
        heading: "Looks like prefix sums, but needs something else",
        items: [
          "**All numbers positive, the longest stretch under a limit, or the shortest that reaches it.** A sliding window uses no extra memory.",
          "**The array changes between questions.** A Fenwick tree or segment tree updates totals without rebuilding everything.",
          "**Maximum or minimum of ranges.** Totals can't be subtracted. A monotonic deque works for ranges that only slide forward, and a sparse table for any range of an array that doesn't change.",
        ],
      },
    ],
  },
};
