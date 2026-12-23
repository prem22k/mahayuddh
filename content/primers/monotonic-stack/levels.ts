import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "For each item in a row, you want to find the next one that is bigger. This lesson shows how to answer that for every item in one trip along the row.",
    blocks: [
      {
        kind: "text",
        heading: "Waiting for a warmer day",
        body: `Karan makes mango ice and it sells best on warmer days. The temperatures for six days are 30, 28, 27, 31, 29, 32.

For each day, Karan wants to know: **how many days until a warmer one comes?** If none comes, write 0.`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Start at day one and look forward, day by day, until you find a warmer one. Then go to day two and look forward again.

That works. But days get looked at over and over. If 10,000 days only get cooler, each one searches all the way to the end: about 50 million looks.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Walk along the days once. Keep a pile of the days still **waiting** for something warmer, the newest on top.

When today arrives, look at the top of the pile. Is today warmer than that day? Then that day has its answer. Take it off and look at the next one. Stop when the top day is at least as warm as today. Then put today on the pile.

Why can you stop there? Each day on the pile was put on top of days at least as warm. So going down, the temperatures only stay the same or go up. If today can't beat the top, it can't beat anything below.

A pile used like this is a **stack**, and one that stays in order is a **monotonic stack**. Monotonic means "only goes one way".`,
      },
      {
        kind: "cells",
        caption: "Days waiting for a warmer one",
        cells: ["30", "28", "27", "31", "29", "32"],
        cellLabels: ["day 1", "day 2", "day 3", "day 4", "day 5", "day 6"],
        readouts: ["Waiting (top right)", "Waits found"],
        steps: [
          { lit: [0], values: ["30", "none yet"], note: "Nobody is waiting. 30 joins." },
          { lit: [1], values: ["30, 28", "none yet"], note: "28 is not warmer than 30. It waits too." },
          { lit: [2], values: ["30, 28, 27", "none yet"], note: "27 is colder still. It waits." },
          { lit: [3], done: [0, 1, 2], values: ["31", "1, 2, 3 days"], note: "31 beats 27 (1 day), then 28 (2 days), then 30 (3 days). Then 31 waits." },
          { lit: [4], done: [0, 1, 2], values: ["31, 29", "no new"], note: "29 is colder than 31, so it waits." },
          { lit: [5], done: [0, 1, 2, 3, 4], values: ["32", "1 and 2 days"], note: "32 beats 29 (1 day) and 31 (2 days). 32 never finds a warmer day, so it gets 0." },
        ],
      },
      {
        kind: "check",
        question: "The pile holds 25 and 22, with 22 on top. Today is 24. What happens?",
        options: [
          "Both days leave the pile",
          "Only 22 leaves, then 24 goes on top of 25",
          "Nobody leaves, and 24 goes on top",
        ],
        answer: 1,
        why: "24 is warmer than 22 but not than 25. So 22 gets its answer, 25 keeps waiting, and 24 joins on top.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Array", meaning: "A row of boxes, each holding one value. The temperatures are an array. Python calls it a list, and C++ calls it a vector." },
          { word: "Index", meaning: "The number of a box, counted from 0. Day 1 is box 0." },
          { word: "Stack", meaning: "A pile where you add and remove only at the top. Adding is called push, removing is called pop." },
          { word: "Loop", meaning: "A way to repeat the same steps. One loop can sit inside another." },
        ],
      },
      {
        kind: "code",
        heading: "The waiting pile in code",
        intro: "The pile is called `waiting`. It holds box numbers, not temperatures, because you need to count the days between.",
        code: "wait-days",
        notes: [
          { part: "answers", text: "starts as all zeros, so days that never get an answer are already right." },
          { part: "while", text: "keeps removing days for as long as today is warmer than the top one." },
          { part: "waiting[-1]", text: "is the top of the pile. In C++ it is `waiting.back()` and in Java the last item of the list." },
          { part: "today - day", text: "is how many days that one waited." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "Warmer days are one question. Change two choices and you have others.",
        same: [
          "Walk along the row once.",
          "While the new item beats the top of the pile, take the top off and write its answer.",
          "Put the new item on the pile.",
        ],
        decide: ["What beats the top", "What you write"],
        rows: [
          { question: "How many days until a warmer one?", picks: ["a warmer day", "the days waited"] },
          { question: "For each price on a shelf, what is the next cheaper one?", picks: ["a lower price", "that price"] },
          { question: "For each child in a line, who is the next taller one behind?", picks: ["a taller child", "that child's height"] },
        ],
      },
      {
        kind: "text",
        heading: "Why it's quick",
        body: `Each day joins the pile once and leaves at most once. So 10,000 days need at most 20,000 joins and leaves, even though one loop sits inside another.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "For every item, you want the next bigger or smaller one.",
          "It asks how long or how far until something beats the current item.",
          "Your first idea is to search forward from each item.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Keeping temperatures when you need days. The distance is then lost.",
          "Counting an equally warm day as warmer.",
          "Expecting everyone to leave the pile. Some never do.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "One scan finds the next greater element for every position. Choose what the stack keeps and which comparison removes it, and the same code covers several questions.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "The stack holds items still waiting, kept in order. What differs is what you keep, what beats the top, and what you write.",
        same: [
          "**Walk** the row once.",
          "**Pop** while the new item beats the top, and settle what you popped.",
          "**Push** the new item, so the stack stays in order.",
          "**Finish.** Leftovers get the default answer.",
        ],
        decide: ["Keep", "Pop when", "Record"],
        rows: [
          { question: "Days until a warmer one", picks: ["positions", "today is warmer", "at each pop: the distance"] },
          { question: "Price after the next price no higher", picks: ["positions", "the new price is lower or equal", "at each pop: price minus new price"] },
          { question: "Next bigger value in a circle", picks: ["positions, two rounds", "the new value is bigger", "at each pop: the new value"] },
          { question: "How many days back prices stayed no higher", picks: ["earlier positions", "today's price is higher or equal", "after popping: distance to the top"] },
        ],
      },
      {
        kind: "text",
        heading: "One row in full",
        body: `For 73, 74, 75, 71, 69, 72, 76, 73, **how many days does each day wait for a warmer one?**

Keep a stack of **indices**, the positions of days with no answer yet. Their temperatures never rise from bottom to top. A new day pops every colder day on top and records the distance to each, then pushes itself.

The first day that pops an index is its first warmer day. Any earlier warmer day would have popped it already.

Each index is pushed once and popped at most once, so the whole scan is **O(n)**: twice the input, about twice the work. Searching forward from every day would cost **O(n²)** on a row that keeps cooling.`,
      },
      {
        kind: "cells",
        caption: "Next warmer day",
        cells: ["73", "74", "75", "71", "69", "72", "76", "73"],
        readouts: ["Stack (temps)", "Answered now"],
        steps: [
          { lit: [0], values: ["73", "none"], note: "Push day 0." },
          { lit: [1], done: [0], values: ["74", "day 0: 1"], note: "74 pops 73." },
          { lit: [2], done: [0, 1], values: ["75", "day 1: 1"], note: "75 pops 74." },
          { lit: [4], done: [0, 1], values: ["75, 71, 69", "none"], note: "71 and then 69 are colder, so both wait on top of 75." },
          { lit: [5], done: [0, 1, 3, 4], values: ["75, 72", "day 4: 1, day 3: 2"], note: "72 pops 69 and 71, then stops at 75." },
          { lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["76", "day 5: 1, day 2: 4"], note: "76 pops 72 and 75." },
          { lit: [7], done: [0, 1, 2, 3, 4, 5], values: ["76, 73", "none"], note: "73 waits. Days 6 and 7 keep 0." },
        ],
      },
      {
        kind: "code",
        heading: "The scan in code",
        code: "daily-temperatures",
        notes: [
          { part: "temps[stack[-1]] < t", text: "is strict, so an equal day doesn't count as warmer." },
          { part: "i - j", text: "needs the index, which is why the stack holds indices." },
          { part: "Leftovers", text: "keep the starting 0. In other questions the default may be −1." },
        ],
      },
      {
        kind: "check",
        question: "For 70, 70, 71, what does the first day get?",
        options: ["1", "2", "0"],
        answer: 1,
        why: "The second 70 is not warmer. Both wait, and 71 pops them: the first waited 2 days and the second 1.",
      },
      {
        kind: "text",
        heading: "A second row: next lower or equal",
        body: `A shop has prices 8, 4, 6, 2, 3. Each item's discount is the first later price that is **not higher** than its own.

Now the new price beats the top when it is lower or equal. The 4 pops the 8, so 8 sells for 4. The 6 is pushed. The 2 pops 6, then 4: they sell for 4 and 2. Nothing pops the 2 or the 3, so they keep their price. The result is 4, 2, 4, 2, 3.`,
      },
      {
        kind: "code",
        heading: "The wrap-around version",
        intro: "For 1, 2, 1 the next greater values are 2, −1, 2.",
        code: "circular-next-greater",
        notes: [
          { part: "i % n", text: "is the remainder after dividing by `n`, which brings you back to the start." },
          { part: "i < n", text: "pushes each position only once." },
        ],
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What does each item need: the next or previous, bigger or smaller?",
          "What beats the top? Say whether an equal value counts.",
          "Do I need a distance or position? Then push positions.",
          "Next: record for the item you pop. Previous: after popping, record for the new item from what is on top.",
          "What do leftovers get: 0, −1 or their own value?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Using `<` where the question needs `<=`. Test with equal values.",
          "Forgetting the items still on the stack at the end.",
          "Reading the left neighbour before popping instead of after.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Popping an item can tell you both of its limits at once. That turns \"how wide can this stretch be?\" into the same single scan.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        same: [
          "Walk the row once.",
          "Pop what the new item beats.",
          "Push the new item.",
        ],
        decide: ["Keep", "Pop when", "Record"],
        rows: [
          { question: "Largest rectangle under bars", picks: ["positions, heights rising", "the new bar is no taller", "at each pop: height × width"] },
          { question: "Sum of every stretch's smallest value", picks: ["positions, values rising", "the new value is smaller or equal", "at each pop: value × starts × ends"] },
          { question: "Smallest number after deleting k digits", picks: ["digits kept", "a smaller digit arrives and k is left", "the stack at the end"] },
          { question: "How many people each person can see", picks: ["heights, walking right to left", "the current person is taller", "one per pop, plus one if someone remains"] },
        ],
      },
      {
        kind: "text",
        heading: "How wide can each item stretch?",
        body: `Bars have heights 2, 1, 5, 6, 2, 3 and width 1 each. **What is the largest rectangle that fits inside them?**

A rectangle is as tall as its lowest bar. So for each bar, ask how far it stretches both ways before meeting a shorter one. Keep a stack whose heights rise. When a bar is no taller than the top, pop the top. The new bar is its right limit, and the bar now on top is its left limit.

Add a bar of height 0 at the end so that everything gets popped.

Trying every start and end of a stretch is O(n²). Here each bar is pushed once and popped once, so it is O(n). Why is the left limit right? Everything that sat between the popped bar and the new top was at least as tall, and has already been popped. So the popped bar can stretch over all of it.`,
      },
      {
        kind: "cells",
        caption: "Popping gives both limits",
        cells: ["2", "1", "5", "6", "2", "3", "0"],
        readouts: ["Popped (height × width)", "Best"],
        steps: [
          { lit: [0], values: ["none", "0"], note: "Push the 2." },
          { lit: [1], done: [0], values: ["2 × 1", "2"], note: "The 1 pops the 2, which can't reach past it." },
          { lit: [3], done: [0], values: ["none", "2"], note: "5 and 6 rise, so both are pushed." },
          { lit: [4], done: [0, 2, 3], values: ["6 × 1, 5 × 2", "10"], note: "The 2 pops 6, then 5. The 5 spans two bars." },
          { lit: [5], done: [0, 2, 3], values: ["none", "10"], note: "The 3 rises, so push it." },
          { lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["3 × 1, 2 × 4, 1 × 6", "10"], note: "The 0 empties the stack. The answer is 10." },
        ],
      },
      {
        kind: "code",
        heading: "Both limits in one pop",
        code: "largest-rectangle",
        notes: [
          { part: "i - left - 1", text: "counts the bars strictly between the two limits." },
          { part: ">=", text: "pops equal bars too. The earlier one gets a short width, but the later one then spans them all, so the best is still found." },
        ],
      },
      {
        kind: "text",
        heading: "Ties when you add up",
        body: `For a maximum, a short width on a tied bar does no harm. For a **sum** over all stretches, such as adding the minimum of every subarray, it does: each stretch must have exactly one owner. Use a strict comparison on one side and a non-strict one on the other.

Then a bar with left limit L and right limit R owns (i − L) × (R − i) stretches: that many choices of start, times that many choices of end. Multiply by its height and add. The total can be large, so use a 64-bit number or the remainder the question asks for.`,
      },
      {
        kind: "check",
        question: "In 2, 2, using \"smaller\" as the limit on both sides, what goes wrong when adding up every stretch's minimum?",
        options: [
          "The stretch of both bars is counted twice",
          "The stretch of both bars is missed",
          "Nothing goes wrong",
        ],
        answer: 0,
        why: "Neither 2 limits the other, so both claim the stretch 2, 2. Let one side stop at equal values.",
      },
      {
        kind: "code",
        heading: "Greedy removal",
        intro: "Delete 3 digits from 1432219 to make the smallest number. The answer is 1219: a bigger digit just before a smaller one goes first.",
        code: "remove-k-digits",
        notes: [
          { part: "while k > 0", text: "limits the pops to the deletions you're allowed." },
          { part: "Leftover k", text: "comes off the end, where the largest digits of a non-falling stack sit." },
        ],
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**Biggest in every window of size k.** Old items must also leave from the front, so use a monotonic deque.",
          "**Only the single largest value.** One variable is enough.",
          "**The k largest values.** Use a heap.",
        ],
      },
    ],
  },
};
