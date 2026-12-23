import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some big questions are made of smaller ones that keep coming back. This lesson shows one habit: write down each small answer the first time, so you never work it out again.",
    blocks: [
      {
        kind: "text",
        heading: "A child on the stairs",
        body: `This lesson is about one habit: once you work out an answer, **remember it**.

Anu is at the bottom of a staircase with 6 stairs. With each move she climbs **1 stair or 2 stairs**. **In how many different ways can she reach the top?**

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
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The stairs are one question. Many others are solved the same way. Three steps never change, and you choose three things.",
        same: [
          "Say in words what one box holds.",
          "Write the starting boxes, the ones that need no working.",
          "Fill the rest from small to big. Look at the last move, and use the boxes already written.",
        ],
        decide: ["A box holds", "How to fill it", "Starting boxes"],
        rows: [
          { question: "In how many ways can Anu climb the stairs?", picks: ["the ways to reach this stair", "add the two boxes before it", "stair 0 holds 1, stair 1 holds 1"] },
          { question: "What is the fewest coins that pay exactly this much?", picks: ["the fewest coins for this amount", "try each coin as the last one, look up what is left to pay, and take the smallest, plus 1", "paying 0 takes 0 coins"] },
          { question: "Jars of money stand in a row and you may not open two neighbours. What is the most you can take?", picks: ["the most from the jars up to here", "the bigger of: leave this jar, or take it and add the best from two jars back", "no jars gives 0, one jar gives its money"] },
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
      "The steps that every one row DP question shares, the four things you choose, and two questions worked with real numbers.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "DP stands for dynamic programming: solve each small question once, store it, and build from it. `dp` is the row of stored answers and `dp[i]` is box `i`. Every question uses the same four steps.",
        same: [
          "**Say** in words what one box holds.",
          "**Start:** fill the boxes that need no rule.",
          "**Fill** from small to big. For each box, try every last choice and combine the smaller boxes it leaves.",
          "**Read** the answer from the right box.",
        ],
        decide: ["Box i holds", "Last choice", "Start", "Answer"],
        rows: [
          { question: "Most money from houses in a row, never two neighbours", picks: ["the most from the first i houses", "skip house i, or take it and add box i − 2: keep the larger", "box 0 is 0, box 1 is the first house", "the last box"] },
          { question: "Fewest coins that make an amount", picks: ["the fewest coins for amount i", "which coin was last: the smallest of box i − coin, plus 1", "box 0 is 0, the rest start at amount + 1", "the last box, or −1 if it never changed"] },
          { question: "Can a text be cut into words from a list?", picks: ["true if the first i letters can be cut", "which word ends at letter i: true if the box before that word is true", "box 0 is true, the rest false", "the last box"] },
          { question: "Longest increasing run, gaps allowed", picks: ["the best run that ends at item i", "which smaller item came just before: its box, plus 1", "every box is 1", "the largest box anywhere"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `Houses on a street hold \`[4,1,2,7,5,3]\`. Taking from two neighbouring houses sets off the alarm. **What is the most you can take?**

Taking the biggest first is not safe: on \`[2,3,2]\` it gets 3, but the two 2s give 4.

The last choice is about house \`i\`. Skip it, and you have \`dp[i-1]\`. Take it, and house \`i-1\` is out, so you have \`dp[i-2]\` plus its money. Keep the larger.`,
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
        heading: "The house row in code",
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
        heading: "Now change the choices",
        body: `**What is the fewest coins of 2 and 5 that make 9?** Same four steps.

Box \`a\` holds the fewest coins for amount \`a\`. Box 0 is 0. Every other box starts at 10, which is more coins than any real answer, so it means "cannot be done".

Filling upwards, boxes 1 to 9 hold: 10, 1, 10, 2, 1, 3, 2, 4, 3. For box 9 the last coin is a 2, leaving box 7, or a 5, leaving box 4. Both hold 2, so box 9 is 3: that is 5 + 2 + 2.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Does it ask for a most, a fewest, a number of ways, or a yes or no, after a chain of choices?",
          "Say what one box holds. Try \"the answer for the first i items\".",
          "Name every possible last choice. Which smaller box does each leave?",
          "If that box cannot tell you whether a choice is allowed, change its meaning: \"ends at item i\", or two boxes for each i.",
          "Fewest takes the smallest, ways are added, yes or no needs one yes.",
          "Fill the start boxes, then decide which box is the answer.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Writing code before you can say in words what `dp[i]` means.",
          "Mixing up box `i` with item `i`. Box `i` covers the first `i` items, so its last item is `nums[i - 1]`.",
          "Using 0 to mean \"cannot be done\" in a fewest question. Use a number larger than any real answer.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why the boxes are right, and the ideas the harder questions add: richer box meanings, several boxes for each step, and sorting with a fast search.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Say what a box holds.", "Fill the start boxes.", "Fill from small to big, trying every last choice.", "Read the answer."],
        decide: ["Box i holds", "Last choice", "Start", "Answer"],
        rows: [
          { question: "Largest product of neighbouring numbers", picks: ["the largest and the smallest product ending at item i", "item i alone, or item i times either box before", "both are the first number", "the largest of the large boxes"] },
          { question: "Best share profit, with a day of rest after selling", picks: ["the best money on day i when holding, just sold, or free", "buy, sell, or wait", "holding is minus the first price, free is 0, sold cannot happen", "the better of sold and free on the last day"] },
          { question: "Most pay from jobs that do not overlap", picks: ["the best pay from the first i jobs, sorted by end time", "skip job i, or its pay plus the box for jobs already over when it starts", "box 0 is 0", "the last box"] },
          { question: "Most envelopes that fit one inside another", picks: ["after sorting: the smallest last height of a chain of each length", "where the next height goes in that list", "the list starts empty", "the length of the list"] },
        ],
      },
      {
        kind: "text",
        heading: "Why the boxes are right",
        body: `Every answer for the first \`i\` houses either uses house \`i\` or does not. The two cases cover everything. In each, the rest must be a best answer for a shorter street, or you could swap in a better one. So check any DP by listing the possible **last choices** and seeing that none is missing.

A box must also remember enough. Put the houses in a **circle**, so first and last are neighbours. On \`[5,1,1,5]\` the straight row says 10, but the true answer is 6. Solve two straight rows, one without the last house and one without the first, and keep the larger.`,
      },
      { kind: "code", heading: "The circle in code", code: "house-robber-circle", notes: [
        { part: "prev2, prev1", text: "stand for `dp[i-2]` and `dp[i-1]`. Compute the new value before shifting them." },
        { part: "n == 1", text: "is handled first, or both lines would be empty." },
      ] },
      {
        kind: "text",
        heading: "More than one box for each step",
        body: `Sometimes one number per step is not enough. For the largest product of neighbours in \`[2,-3,-4]\`, the box at −3 must keep the largest, −3, **and** the smallest, −6. Then −4 times −6 gives 24.

Share trading is alike. Each day you are holding a share, have just sold, or are free. Keep one box for each, and write which can turn into which: free can buy, holding can sell, just sold must rest before it is free.`,
      },
      {
        kind: "text",
        heading: "Sort, then search fast",
        body: `If items have no useful order, **sort** them so that anything that can come before item \`i\` really is before it. Jobs sort by end time. Then the jobs that are over when job \`i\` starts form the front part of the list. **Binary search**, shown next, finds where it stops.

For an increasing run over 100,000 items, comparing every pair is too slow. Keep a list where place \`k\` holds the smallest last value of any run of length \`k + 1\`. For each new value, find the first entry that is not smaller and replace it, or add the value at the end. A smaller last value is easier to follow. On 3, 7, 4, 5 the list goes 3, then 3, 7, then 3, 4, then 3, 4, 5.`,
      },
      {
        kind: "text",
        heading: "Finding the spot by halving",
        body: `**How many entries of a sorted list are smaller than x?** Set \`low\` to 0 and \`high\` to the length of the list. While \`low\` is less than \`high\`, look at place \`mid\`, halfway between, rounded down. If its entry is smaller than x, set \`low\` to \`mid + 1\`. If not, set \`high\` to \`mid\`. The count ends up in \`low\`.

In 2, 5, 8, 9 with x = 8: \`mid\` is 2, holding 8, so \`high\` becomes 2. Then \`mid\` is 1, holding 5, so \`low\` becomes 2. That is also the place of the first entry not smaller than 8.`,
      },
      {
        kind: "text",
        heading: "Envelopes inside envelopes",
        body: `One envelope goes inside another only if its width **and** height are both smaller. Sort by width, and for equal widths put the **taller first**. Now look only at heights and find the longest rising run. Two envelopes of equal width cannot both be in it, because their heights fall.

Take (width, height) pairs sorted this way: (2,3), (4,8), (5,9), (5,5), (7,6).`,
      },
      {
        kind: "cells",
        caption: "Smallest last height of each length",
        cells: ["", "", ""],
        cellLabels: ["length 1", "length 2", "length 3"],
        readouts: ["Height", "Longest"],
        steps: [
          { cells: ["3", "", ""], lit: [0], values: ["3", "1"], note: "The list is empty, so add 3." },
          { cells: ["3", "8", ""], lit: [1], values: ["8", "2"], note: "8 is larger than every entry: add it." },
          { cells: ["3", "8", "9"], lit: [2], values: ["9", "3"], note: "9 is larger still: add it." },
          { cells: ["3", "5", "9"], lit: [1], values: ["5", "3"], note: "The first entry not smaller than 5 is 8. Replace it." },
          { cells: ["3", "5", "6"], lit: [2], values: ["6", "3"], note: "6 replaces 9. Three nest: (2,3), (5,5), (7,6)." },
        ],
      },
      {
        kind: "text",
        heading: "Where greed fails",
        body: `**Make 6 with the fewest coins of 1, 3 and 4.** Biggest first gives 4 + 1 + 1, three coins. The row tries every coin as the last one and finds 3 + 3.`,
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
          "**A box needs two numbers,** such as a place in each of two words. That is 2D DP.",
          "**One choice is provably always safe.** Use greedy and skip the row.",
        ],
      },
    ],
  },
};
