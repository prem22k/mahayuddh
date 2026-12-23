import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some big questions are made of smaller ones that keep coming back. This lesson shows one habit: write down each small answer the first time, so you never work it out again.",
    blocks: [
      {
        kind: "text",
        heading: "Do not work it out twice",
        body: `A friend asks you to add 3 + 4 + 5 + 2 + 6. You count and say 20. Then they ask, "Now add 1 more." You say 21 at once. You did not start over, because you **remembered** the 20.

That habit is the whole idea of this lesson.`,
      },
      {
        kind: "text",
        heading: "A child on the stairs",
        body: `Anu is at the bottom of a staircase with 6 stairs. With each move she climbs **1 stair or 2 stairs**. **In how many different ways can she reach the top?**

For 2 stairs there are two ways: 1 then 1, or one move of 2. For 6 stairs, listing them all by hand gets messy.`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Look at her **last move**. To land on stair 6, she came either from stair 5 (one stair) or from stair 4 (two stairs). So the ways to stair 6 are the ways to stair 5 plus the ways to stair 4.

Now ask the same question for stair 5: it needs stairs 4 and 3. Stair 4 needs 3 and 2. If you work each one out from scratch every time, you answer the same question again and again. For 6 stairs that is 25 questions. For 40 stairs it is more than 300 million.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `There are only a few different questions: stair 0, 1, 2, up to 6. Answer each **once**, from the bottom up, and write it in a row of boxes. Each new box is the sum of the two boxes before it.

Stair 0 holds 1, because there is one way to be at the bottom: do nothing. Stair 1 holds 1. Press Next.`,
      },
      {
        kind: "cells",
        caption: "Ways to reach each stair",
        cells: ["1", "1", "", "", "", "", ""],
        cellLabels: ["0", "1", "2", "3", "4", "5", "6"],
        readouts: ["Sum", "Ways"],
        steps: [
          { done: [0, 1], values: ["start", "1"], note: "The two starting boxes, written without any working." },
          { cells: ["1", "1", "2", "", "", "", ""], lit: [2], done: [0, 1], values: ["1 + 1", "2"], note: "Stair 2: add stair 1 and stair 0." },
          { cells: ["1", "1", "2", "3", "", "", ""], lit: [3], done: [0, 1, 2], values: ["2 + 1", "3"], note: "Stair 3: add stair 2 and stair 1. Both are already written." },
          { cells: ["1", "1", "2", "3", "5", "", ""], lit: [4], done: [0, 1, 2, 3], values: ["3 + 2", "5"], note: "Stair 4." },
          { cells: ["1", "1", "2", "3", "5", "8", ""], lit: [5], done: [0, 1, 2, 3, 4], values: ["5 + 3", "8"], note: "Stair 5." },
          { cells: ["1", "1", "2", "3", "5", "8", "13"], lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["8 + 5", "13"], note: "Stair 6. Anu has 13 ways." },
        ],
      },
      {
        kind: "check",
        question: "Stair 6 has 13 ways and stair 5 has 8. How many ways are there to reach stair 7?",
        options: ["14", "21", "26"],
        answer: 1,
        why: "Add the two boxes before it: 13 + 8 = 21. Adding only one more way, or doubling 13, forgets where the last move came from.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Array", meaning: "A row of boxes, each holding one value. Python calls it a list, and C++ calls it a vector." },
          { word: "Index", meaning: "The number of a box. Counting starts at 0, so box 6 is the seventh box." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each stair." },
          { word: "Dynamic programming", meaning: "The name for what you just did: solve small questions once, store the answers, and build bigger answers from them. People shorten it to DP." },
        ],
      },
      {
        kind: "code",
        heading: "The row of boxes in code",
        intro: "`ways` is the row of boxes. `ways[step]` means the box for that stair.",
        code: "stair-ways",
        notes: [
          { part: "Make the row", text: "with one box for each stair from 0 to the top, so `stairs + 1` boxes. All start at 1, which already fills boxes 0 and 1 correctly." },
          { part: "The loop", text: "starts at stair 2 and goes up, so the two boxes it reads are always filled." },
          { part: "The adding line", text: "is the rule: ways to here equal ways to one below plus ways to two below." },
          { part: "return", text: "hands back the last box, the top stair." },
        ],
      },
      {
        kind: "text",
        heading: "How much faster is it?",
        body: `For 40 stairs, the row of boxes needs 39 additions. Working everything out from scratch needs hundreds of millions of steps. The price is a little space for the row.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It asks how many ways, or the most, or the fewest.",
          "You make one choice after another.",
          "A big question can be answered from smaller ones of the same kind, and those smaller ones repeat.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Filling a box before the boxes it needs. Go from small to big.",
          "Forgetting the starting boxes. With nothing to start from, there is nothing to add.",
          "Making the row one box short. Stairs 0 to 6 need 7 boxes.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "A four step recipe for DP, used on a question where you choose to take or skip each item.",
    blocks: [
      {
        kind: "text",
        heading: "House robber",
        body: `Houses on a street hold \`[4,1,2,7,5,3]\`. Taking from two neighbouring houses sets off the alarm. **What is the most you can take?**

Taking the biggest first is not safe: on \`[2,3,2]\` it gets 3, but the two 2s give 4. Write four things before any code:

**State:** \`dp[i]\` is the most from the first \`i\` houses.

**Transition** (how one box is built from earlier ones): at house \`i\` you either skip it, giving \`dp[i-1]\`, or take it, giving \`dp[i-2]\` plus its money. Keep the larger.

**Base cases** (boxes you fill without the rule): \`dp[0] = 0\` and \`dp[1] = 4\`.

**Order:** left to right.`,
      },
      {
        kind: "cells",
        caption: "Best total from the first i houses",
        cells: ["0", "4", "", "", "", "", ""],
        cellLabels: ["0", "1", "2", "3", "4", "5", "6"],
        readouts: ["Skip", "Take"],
        steps: [
          { done: [0, 1], values: ["none", "none"], note: "No houses gives 0. One house gives 4." },
          { cells: ["0", "4", "4", "", "", "", ""], lit: [2], done: [0, 1], values: ["4", "0 + 1"], note: "House 2 holds 1. Skipping is better." },
          { cells: ["0", "4", "4", "6", "", "", ""], lit: [3], done: [0, 1, 2], values: ["4", "4 + 2"], note: "House 3 holds 2. Take it: 6." },
          { cells: ["0", "4", "4", "6", "11", "", ""], lit: [4], done: [0, 1, 2, 3], values: ["6", "4 + 7"], note: "House 4 holds 7. Take it on top of dp[2]." },
          { cells: ["0", "4", "4", "6", "11", "11", ""], lit: [5], done: [0, 1, 2, 3, 4], values: ["11", "6 + 5"], note: "House 5 holds 5. Both give 11." },
          { cells: ["0", "4", "4", "6", "11", "11", "14"], lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["11", "11 + 3"], note: "House 6 holds 3. Take it: the answer is 14." },
        ],
      },
      {
        kind: "code",
        heading: "The template",
        code: "house-robber",
        notes: [
          { part: "n + 1 boxes", text: "because box 0 means no houses at all." },
          { part: "nums[i - 1]", text: "is house number `i`, since box counting starts at 0." },
          { part: "Cost", text: "is **O(n)** time, one step per house, and O(n) memory for the row." },
        ],
      },
      {
        kind: "check",
        question: "For houses [2,7,9], what is dp[3]?",
        options: ["18", "11", "9"],
        answer: 1,
        why: "dp[2] is 7. Skip gives 7, take gives dp[1] + 9 = 11. Adding all three to get 18 takes from neighbours.",
      },
      {
        kind: "text",
        heading: "Remembering from the top instead",
        body: `You can also start from the big question, call smaller ones as needed, and save each answer the first time. That is **memoisation**. It is the same work with a different order. The row (a **table**) avoids very deep chains of calls.`,
      },
      {
        kind: "list",
        heading: "Same recipe, different rule",
        items: [
          "**Fewest coins for an amount.** `dp[a]` is the best over every coin `c` of `dp[a - c] + 1`.",
          "**Cheapest way up the stairs.** Take the smaller of the two boxes before, plus this stair's cost.",
          "**Longest increasing sequence.** `dp[i]` is the best run that ends at item `i`, built from any smaller earlier item.",
          "**Can a word be split into dictionary words?** Each box holds true or false.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Writing code before you can say in words what `dp[i]` means.",
          "Mixing up box `i` with item `i`. Box `i` covers the first `i` items.",
          "Using 0 to mean \"cannot be done\" in a fewest question. Use a number larger than any real answer.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why the table is right, what goes wrong when the state forgets something, and two other shapes of state.",
    blocks: [
      {
        kind: "text",
        heading: "Why it is correct",
        body: `Every valid answer for the first \`i\` houses either uses house \`i\` or does not. The two cases cover everything and do not overlap. In each, the rest must itself be a best answer for a shorter street, or you could swap in a better one and improve the total. So if the earlier boxes are right, this one is too.

The same check works for any DP: list the possible **last decisions**, and confirm none is missing.`,
      },
      {
        kind: "text",
        heading: "When the state forgets something",
        body: `Now the houses form a **circle**, so the first and last are neighbours. Take \`[5,1,1,5]\`. The straight line table says 10, by taking both 5s, which the circle forbids. The true answer is 6.

The state "first \`i\` houses" does not record whether house 1 was taken. Fix it by solving two straight lines, one without the last house and one without the first, and keeping the larger. Each line needs only two numbers, so memory drops to **O(1)**.`,
      },
      { kind: "code", heading: "The circle in code", code: "house-robber-circle", notes: [
        { part: "prev2, prev1", text: "stand for `dp[i-2]` and `dp[i-1]`. Compute the new value before shifting them." },
        { part: "n == 1", text: "is handled first, or both lines would be empty." },
      ] },
      {
        kind: "text",
        heading: "Where greed fails",
        body: `**Make 6 with the fewest coins of 1, 3 and 4.** Biggest first gives 4 + 1 + 1, three coins. The table tries every coin as the last one and finds 3 + 3. Its cost is O(amount × number of coins).`,
      },
      {
        kind: "cells",
        caption: "Fewest coins of 1, 3, 4",
        cells: ["0", "", "", "", "", "", ""],
        cellLabels: ["0", "1", "2", "3", "4", "5", "6"],
        readouts: ["Choices", "Best"],
        steps: [
          { done: [0], values: ["none", "0"], note: "Amount 0 needs no coins." },
          { cells: ["0", "1", "", "", "", "", ""], lit: [1], done: [0], values: ["1", "1"], note: "Only the 1 coin fits: dp[0] + 1." },
          { cells: ["0", "1", "2", "", "", "", ""], lit: [2], done: [0, 1], values: ["2", "2"], note: "Again only the 1 coin: dp[1] + 1." },
          { cells: ["0", "1", "2", "1", "", "", ""], lit: [3], done: [0, 1, 2], values: ["3, 1", "1"], note: "Ending with 1 costs 3 coins. Ending with 3 costs 1." },
          { cells: ["0", "1", "2", "1", "1", "", ""], lit: [4], done: [0, 1, 2, 3], values: ["2, 2, 1", "1"], note: "The 4 coin alone does it." },
          { cells: ["0", "1", "2", "1", "1", "2", ""], lit: [5], done: [0, 1, 2, 3, 4], values: ["2, 3, 2", "2"], note: "Two coins." },
          { cells: ["0", "1", "2", "1", "1", "2", "2"], lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["3, 2, 3", "2"], note: "Ending with a 3 wins: dp[3] + 1 = 2." },
        ],
      },
      {
        kind: "code",
        heading: "A state that ends at i",
        intro: "For the **longest increasing subsequence** (items in order, gaps allowed), \"best among the first i\" is not enough: you must know the last value. So `dp[i]` is the best run ending exactly at `i`.",
        code: "lis",
        notes: [
          { part: "The largest box", text: "is the answer, because the best run can end anywhere." },
          { part: "Cost", text: "is O(n²). A version with binary search reaches O(n log n)." },
        ],
      },
      {
        kind: "check",
        question: "In the fewest coins table, why fill unreachable amounts with amount + 1 and not 0?",
        options: [
          "0 would look like a very good answer and win every min",
          "0 makes the table too small",
          "amount + 1 is faster to add",
        ],
        answer: 0,
        why: "The rule keeps the smallest value. A 0 for \"cannot\" would beat every real count. Amount + 1 is larger than any real answer.",
      },
      {
        kind: "list",
        heading: "Looks like 1D DP, but isn't",
        items: [
          "**You must list every arrangement.** Use backtracking.",
          "**The state needs two numbers,** such as a place in each of two words. That is 2D DP.",
          "**One choice is provably always safe.** Use greedy and skip the table.",
        ],
      },
    ],
  },
};
