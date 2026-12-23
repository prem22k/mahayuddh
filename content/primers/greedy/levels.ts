import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some questions ask you to make a string of choices to get the most or the least of something. Sometimes one plain rule, used again and again, gives the best answer. This lesson shows such a rule and how to check it.",
    blocks: [
      {
        kind: "text",
        heading: "A day at a film festival",
        body: `Kiran has a pass to a small film festival. There is one screen after another, and these shows run today, in hours from opening: 1 to 8, 2 to 4, 5 to 7, 7 to 8 and 4 to 6.

Kiran wants to watch whole films only, one at a time. A film may start the moment the last one ends. **What is the largest number of films Kiran can watch?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Write down every possible group of shows. Cross out the groups where two shows run at the same time. From what is left, pick the biggest group.

This gives the right answer. But each extra show doubles the number of groups. Five shows make 32 groups. Thirty shows make more than a billion.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Choose one film at a time, using one rule: **of the films you can still make, take the one that ends first.**

Why end time? Your free time starts when a film ends. The sooner it ends, the more of the day is left for other films. A film that starts early but runs for hours can cost you several others.

So arrange the shows by end time, then go down the list. If a show starts at or after the time you become free, watch it. If not, skip it and never go back.

This habit of taking the best-looking choice right now, and not undoing it, is called being **greedy**. Press Next.`,
      },
      {
        kind: "cells",
        caption: "Shows arranged by end time",
        cells: ["2-4", "4-6", "5-7", "1-8", "7-8"],
        cellLabels: ["ends 4", "ends 6", "ends 7", "ends 8", "ends 8"],
        readouts: ["Free from", "Films watched"],
        steps: [
          { lit: [0], values: ["4", "1"], note: "2 to 4 ends first. Watch it. You are free from hour 4." },
          { lit: [1], done: [0], values: ["6", "2"], note: "4 to 6 starts at 4, exactly when you are free. Watch it." },
          { lit: [2], done: [0, 1], values: ["6", "2"], note: "5 to 7 starts at 5, while you are still watching. Skip it." },
          { lit: [3], done: [0, 1, 2], values: ["6", "2"], note: "1 to 8 started long ago. Skip it." },
          { lit: [4], done: [0, 1, 2, 3], values: ["8", "3"], note: "7 to 8 starts after 6. Watch it. Three films, and no group does better." },
        ],
      },
      {
        kind: "check",
        question: "You are free from hour 5. The shows left, by end time, are 4 to 6, then 5 to 9, then 7 to 10. Which do you take next?",
        options: ["4 to 6, because it ends first", "5 to 9", "7 to 10, because it starts latest"],
        answer: 1,
        why: "4 to 6 has already started, so you can't watch all of it. The rule is the earliest end among films you can still make, and that is 5 to 9.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "List", meaning: "Several values kept in a row. Here each value is a pair: the start and end of a show. C++ calls a list a vector, and Java code often uses an array." },
          { word: "Sort", meaning: "Put into order. We sort the shows by their end time." },
          { word: "Variable", meaning: "A name for a value you want to remember, such as the hour you become free." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each show." },
        ],
      },
      {
        kind: "code",
        heading: "Kiran's rule in code",
        intro: "`films` is the list of shows. `seen` counts the films watched.\n\n[cpp, java] `freeAt` is the hour Kiran becomes free.\n\n[python] `free_at` is the hour Kiran becomes free.",
        code: "most-films",
        notes: [
          { part: "The sort line", text: "orders the shows by end time. The `1` in `[1]` picks the second number of each pair, because counting starts at 0." },
          { part: "Start at 0", text: "for both numbers. Nothing watched yet, and free from opening time." },
          { part: "The loop", text: "takes one show at a time and names its `start` and `end`." },
          { part: "The if", text: "asks whether Kiran is free by the time it starts. `>=` means later than or equal to." },
          { part: "Inside", text: "count the film and move the free hour to its end." },
        ],
      },
      {
        kind: "text",
        heading: "How do you know a rule is right?",
        body: `A rule can sound sensible and still be wrong. "Take the film that **starts** first" would pick 1 to 8, and Kiran would watch only one film.

So before trusting a rule, try to break it with two or three shows. For "ends first" there is a real reason: whatever film someone else would pick first, swapping it for the earliest ending one never leaves less time afterwards.`,
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The festival is one question. Many others are solved the same way. Three steps stay, and you choose two things.",
        same: [
          "Put things in a helpful order, or take them as they come.",
          "Make one choice at a time by a fixed rule.",
          "Never go back on a choice.",
        ],
        decide: ["What order", "The rule"],
        rows: [
          { question: "The most films to watch", picks: ["earliest ending first", "watch it if you are free"] },
          { question: "The most toys to buy with your pocket money", picks: ["cheapest first", "buy it if you can still pay"] },
          { question: "The fewest bags for tins packed in the order they arrive, 5 kg a bag", picks: ["as the tins arrive", "keep filling the bag, and open a new one when the next tin will not fit"] },
        ],
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It asks for the most or the fewest of something.",
          "You choose one step at a time.",
          "Putting the items in a certain order makes each choice look clear.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Sorting by start time, or by shortest length. Both can be broken with three shows.",
          "Using `>` where `>=` is meant. Then 2 to 4 followed by 4 to 6 would not count.",
          "Trusting a rule without testing it on a small example.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The steps every greedy question shares, one worked with jumps and one with arrows, and how to start on a new one.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Every greedy question has the same three steps. What differs is the order, the numbers you keep, and the rule.",
        same: [
          "**Order.** Sort the items so one choice is clearly safe, or keep the order given.",
          "**Choose.** Go through once and follow the rule. Never undo it.",
          "**Update.** Change the few numbers that describe what you chose.",
        ],
        decide: ["Order", "Keep", "Rule"],
        rows: [
          { question: "Fewest jumps to the end of a row", picks: ["as given", "the farthest reach, the current edge, the jumps", "at the edge, count a jump and move the edge out"] },
          { question: "Fewest arrows to burst every balloon", picks: ["by right edge", "the last arrow's place", "shoot at the right edge if the balloon starts after the last arrow"] },
          { question: "Can you give everyone change at a stall?", picks: ["as they queue", "how many 5s and 10s you hold", "for a 20, give a 10 and a 5 first, else three 5s"] },
          { question: "Most pieces of a text, each letter in one piece only", picks: ["as given", "the last place the current piece must reach", "cut when you stand on that place"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `Take the first question in that table. You stand on the first box of \`[2,4,1,1,3,1,1]\`. Each number says how far you may jump forward from that box, at most. **What is the fewest jumps to reach the last box?**

Jumping as far as you can each time can land you on a poor box. Think about reach instead. With 1 jump you can reach any box up to some edge. From all of those boxes together, a second jump reaches some farther edge. You never need to decide which box you landed on.

So walk along the row and keep \`farthest\`, the best reach seen. When you step onto the current edge, you must use one more jump, and the edge moves out to \`farthest\`.`,
      },
      {
        kind: "cells",
        caption: "Reach grows one jump at a time",
        cells: ["2", "4", "1", "1", "3", "1", "1"],
        readouts: ["Farthest", "Edge", "Jumps"],
        steps: [
          { at: { i: 0 }, lit: [0], values: ["2", "2", "1"], note: "Box 0 is the first edge. Take a jump, which can reach box 2." },
          { at: { i: 1 }, lit: [1], done: [0], values: ["5", "2", "1"], note: "From box 1 you could reach box 5. Remember it." },
          { at: { i: 2 }, lit: [2], done: [0, 1], values: ["5", "5", "2"], note: "Box 2 is the edge. Take a second jump. The edge is now box 5." },
          { at: { i: 3 }, lit: [3], done: [0, 1, 2], values: ["5", "5", "2"], note: "Box 3 reaches only box 4. Nothing changes." },
          { at: { i: 4 }, lit: [4], done: [0, 1, 2, 3], values: ["7", "5", "2"], note: "4 + 3 = 7, which is past the end." },
          { at: { i: 5 }, lit: [5], done: [0, 1, 2, 3, 4], values: ["7", "7", "3"], note: "Box 5 is the edge. Take a third jump. The answer is 3." },
        ],
      },
      {
        kind: "code",
        heading: "The code",
        code: "jump-game-ii",
        notes: [
          { part: "The loop's end", text: "stops before the last box. Standing on the end needs no further jump." },
          { part: "farthest", text: "is updated first, so the box you are on counts towards the next jump." },
          { part: "i == end", text: "is the only place a jump is counted." },
          { part: "Cost", text: "is **O(n)** time, one step per box, and **O(1)** memory, a fixed handful of numbers." },
        ],
      },
      {
        kind: "check",
        question: "For [3,1,1,4,1,1,1], how many jumps are needed?",
        options: ["2", "3", "4"],
        answer: 0,
        why: "The first jump covers boxes 1 to 3. Box 3 holds 4, which reaches box 7, past the end. So two jumps. Counting each box you pass gives too many.",
      },
      {
        kind: "text",
        heading: "Why it is safe",
        body: "After k jumps, every box up to the edge can be reached, and nothing beyond it can. A new jump is counted only when those k jumps cannot take you any further. So no method could have used fewer.",
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: "**Balloons cover 10 to 16, 2 to 8, 1 to 6 and 7 to 12. What is the fewest arrows to burst them all?**\n\nSort by right edge: 1 to 6, 2 to 8, 7 to 12, 10 to 16. Keep one number, the place of the last arrow. Shoot at 6. The balloon 2 to 8 starts before 6, so it has burst. The balloon 7 to 12 starts after 6, so shoot at 12. The balloon 10 to 16 starts before 12, so it has burst. The answer is 2.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Say what is largest or smallest, and what one choice looks like.",
          "Guess a rule, then an order that makes the rule easy to follow.",
          "Try to break the rule with two or three items. If it breaks, try another rule or another pattern.",
          "Ask which few numbers the rule needs to look at. Keep only those.",
          "Check the edges: things that only touch, equal values, an empty list.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Looping over the last box and counting one jump too many.",
          "Counting a jump every time `farthest` grows. Reach growing is not a jump.",
          "Using this code when the end may be unreachable. It assumes you can get there, so check that first if the question doesn't promise it.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "How to prove a greedy rule with an exchange argument, how to find where one fails, and questions where the rule is not obvious.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "These need more thought about what to keep, not new machinery.",
        same: [
          "Pick the order.",
          "Follow one safe rule, once per item.",
          "Keep only what the rule reads.",
        ],
        decide: ["Order", "Keep", "Rule"],
        rows: [
          { question: "Which station to start a round trip from", picks: ["as the road goes", "tank, start and total", "below zero, restart at the next station"] },
          { question: "Fewest sweets for rated children", picks: ["left to right, then back", "sweets for each child", "beat the lower neighbour by one"] },
          { question: "Fewest taps to water a garden", picks: ["left to right", "farthest reach, edge and taps", "at the edge, open one more tap"] },
          { question: "Fewest numbers to add so every total up to n exists", picks: ["smallest first", "the largest total with no gap below it", "if the next number leaves a gap, add the first missing total"] },
        ],
      },
      {
        kind: "text",
        heading: "The exchange argument",
        body: `Take any best answer. Find the first choice where it differs from the greedy one. Swap the greedy choice in, and show the result is still allowed and no worse. Then some best answer starts the greedy way, and the same argument applies to what is left.

For keeping non-overlapping intervals, let \`g\` end first overall and \`o\` be the first one in a best answer. \`g\` ends no later than \`o\`, so it clashes with nothing that came after \`o\`. The swap keeps the count.`,
      },
      {
        kind: "text",
        heading: "Where greedy breaks",
        body: `**Make 6 with the fewest coins of value 1, 3 and 4.** Taking the biggest coin first gives 4 + 1 + 1, which is three coins. The answer is 3 + 3, two coins.

No swap rescues it: taking the 4 changes what the rest can do. When a choice that looks worse now can pay off later, you need dynamic programming. Some coin sets, such as 1, 2, 5, 10, do work greedily, so test the actual rules you are given.`,
      },
      {
        kind: "text",
        heading: "Gas stations on a loop",
        body: `Station \`i\` gives \`gas[i]\` litres and the road to the next one costs \`cost[i]\`. **From which station can you drive the full circle?**

If your tank goes below zero on the way from start \`s\` to station \`i\`, no station between \`s\` and \`i\` can be the start either. Each of them begins with no more fuel than you had when you passed it. So jump the start to \`i + 1\`. If total gas is at least total cost, the last start works.

Below, each box is gas minus cost for gas \`[1,2,3,4,5]\` and cost \`[3,4,5,1,2]\`.`,
      },
      {
        kind: "cells",
        caption: "Gain or loss at each station",
        cells: ["−2", "−2", "−2", "3", "3"],
        readouts: ["Tank", "Start", "Total"],
        steps: [
          { lit: [0], values: ["−2", "1", "−2"], note: "The tank drops below zero. Start moves to box 1 and the tank empties to 0." },
          { lit: [1], done: [0], values: ["−2", "2", "−4"], note: "Below zero again. Start moves to box 2." },
          { lit: [2], done: [0, 1], values: ["−2", "3", "−6"], note: "Again. Start moves to box 3." },
          { lit: [3], done: [0, 1, 2], values: ["3", "3", "−3"], note: "The tank is positive. Keep this start." },
          { lit: [4], done: [0, 1, 2, 3], values: ["6", "3", "0"], note: "Total is 0, so the gas is exactly enough. The answer is station 3." },
        ],
      },
      {
        kind: "code",
        heading: "Gas station in code",
        code: "gas-station",
        notes: [
          { part: "tank", text: "decides where to restart. It is reset each time." },
          { part: "total", text: "is never reset. It alone decides whether any answer exists." },
        ],
      },
      {
        kind: "code",
        heading: "A sort key you have to discover",
        intro: "**2n people, send exactly n to city A and n to city B, at lowest total cost.** Compare two people, x and y. Sending x to A and y to B is cheaper than the reverse when x's `A − B` is smaller than y's. So sort by that difference.",
        code: "two-city",
        notes: [
          { part: "The key", text: "came from the swap, not from a guess about who is cheapest." },
        ],
      },
      {
        kind: "check",
        question: "To keep the most non-overlapping intervals, someone picks the shortest first. Which input breaks that?",
        options: ["[1,5], [4,6], [5,10]", "[1,2], [3,4], [5,6]", "[1,10], [2,3], [4,5]"],
        answer: 0,
        why: "[4,6] is shortest and clashes with both others, giving 1. Keeping [1,5] and [5,10] gives 2. In the third input, shortest first happens to work.",
      },
      {
        kind: "text",
        heading: "Two passes, and spans as jumps",
        body: "**Sweets in a line.** A child rated higher than a neighbour must get more than that neighbour. Ratings 1, 3, 2, 1 show why one pass is not enough. Going right gives 1, 2, 1, 1. Going left, raise each child above a lower rated right neighbour, and never lower a number: 1, 3, 2, 1. The total is 7.\n\n**Taps.** A tap waters from some left end to some right end. For each left end, note the farthest right end. Now it is the fewest jumps question. If you stand on the edge and nothing reaches farther, the garden cannot be watered.",
      },
      {
        kind: "text",
        heading: "Stretching what you can make",
        body: "**Add as few numbers as possible to 1, 5, 10 so that every total from 1 to 20 can be made.** Keep `reach`: every total from 1 to `reach` can be made. It starts at 0. A number no bigger than `reach + 1` stretches it by that number with no gap. A bigger one leaves `reach + 1` missing, so add `reach + 1` yourself.\n\nUse 1, reach is 1. Add 2, reach is 3. Add 4, reach is 7. Use 5, reach is 12. Use 10, reach is 22. Two numbers added.",
      },
      {
        kind: "list",
        heading: "Looks greedy, but isn't",
        items: [
          "**Pick items with weights and values under a weight limit, each whole.** Best value per kilo can leave space unused. Use dynamic programming.",
          "**You need every valid choice, not the best.** Use backtracking.",
          "**The best option changes as items arrive.** Still greedy, but hold the options in a heap.",
        ],
      },
    ],
  },
};
