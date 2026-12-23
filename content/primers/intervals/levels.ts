import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some questions give you a pile of time slots, each with a start and an end. This lesson shows how to join the ones that run into each other, without comparing every slot with every other one.",
    blocks: [
      {
        kind: "text",
        heading: "The hall booking book",
        body: `Farida looks after a community hall. People book it for a few hours, and she writes each booking down as it arrives. One afternoon the book says: 5 to 6, then 1 to 3, then 6 to 7, then 2 to 4.

The caretaker does not care who booked. He wants to know when to keep the doors open. **What are the busy stretches of the afternoon?**

Look at 1 to 3 and 2 to 4. Both want the hour from 2 to 3, so they **overlap**: they share some time. For the caretaker they make one stretch, 1 to 4.`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Take the first booking and hold it against every other one. Do they share time? If yes, glue them into one longer booking and start checking again, because the longer one may now touch others.

This works. But four bookings already make six pairs, and 1,000 bookings make 499,500 pairs. Most of those pairs are hours apart and never had a chance.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `First, put the bookings in order of **start time**: 1 to 3, 2 to 4, 5 to 6, 6 to 7.

Now go through them once. You only ever need to look at the **latest stretch** you have built. Ask one question: does this booking start before that stretch ends, or right as it ends?

If **yes**, it joins the stretch, and the stretch may now end later. If **no**, there is a gap, so a new stretch begins.

Why is the latest one enough? Bookings arrive in start order. After a gap, everything still to come starts even later, so it can never reach back across that gap.

Each box below is one hour. Press Next.`,
      },
      {
        kind: "cells",
        caption: "Farida's afternoon, one box per hour",
        cells: ["", "", "", "", "", "", ""],
        cellLabels: ["1-2", "2-3", "3-4", "4-5", "5-6", "6-7", "7-8"],
        readouts: ["Booking", "Busy stretches"],
        steps: [
          { values: ["none", "none"], note: "The hall is empty. The bookings are now in start order." },
          { cells: ["new", "new", "", "", "", "", ""], lit: [0, 1], values: ["1 to 3", "1-3"], note: "The first booking begins the first stretch." },
          { cells: ["busy", "both", "new", "", "", "", ""], lit: [1, 2], done: [0], values: ["2 to 4", "1-4"], note: "It starts at 2, before the stretch ends at 3. The 2-3 box is wanted twice. Join, and the end moves to 4." },
          { cells: ["busy", "busy", "busy", "", "new", "", ""], lit: [4], done: [0, 1, 2], values: ["5 to 6", "1-4, 5-6"], note: "It starts at 5, after the stretch ends at 4. The 4-5 box is a gap, so begin a new stretch." },
          { cells: ["busy", "busy", "busy", "", "busy", "new", ""], lit: [5], done: [0, 1, 2, 4], values: ["6 to 7", "1-4, 5-7"], note: "It starts at 6, right as the stretch ends. No gap, so join. Busy: 1 to 4 and 5 to 7." },
        ],
      },
      {
        kind: "check",
        question: "The latest stretch runs from 2 to 9. The next booking is 3 to 5. What is the stretch now?",
        options: ["2 to 5", "2 to 9", "2 to 9, and a second one from 3 to 5"],
        answer: 1,
        why: "3 to 5 sits fully inside 2 to 9, so nothing changes. If you said 2 to 5, you copied the new end without checking that the old end was later.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Interval", meaning: "Anything with a start and an end. One booking, such as 2 to 4, is an interval." },
          { word: "List", meaning: "Several values kept in a row. Here each value is a small pair: a start and an end. C++ calls a list a vector, and Java code often uses an array." },
          { word: "Sort", meaning: "Put into order. We sort the bookings by start time." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each booking." },
          { word: "Variable", meaning: "A name for a value you want to remember, such as `end`." },
        ],
      },
      {
        kind: "code",
        heading: "The booking book in code",
        intro: "`bookings` is Farida's list. `blocks` is the list of busy stretches we build. It starts empty.",
        code: "busy-times",
        notes: [
          { part: "sort", text: "puts the bookings in start order. Everything after depends on this." },
          { part: "The loop", text: "takes one booking at a time and names its two numbers `start` and `end`." },
          { part: "The if", text: "asks two things: is there a stretch already, and does this booking start by the time the latest one ends?" },
          { part: "max", text: "picks the bigger number. It keeps a long stretch from getting shorter when a small booking sits inside it." },
          { part: "Otherwise", text: "there was a gap, or nothing yet, so this booking is added as a new stretch." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The hall is one question. Many others are solved the same way. Three steps never change, and you choose three things.",
        same: [
          "Put the times in order.",
          "Go through them once, comparing each only with what you have kept.",
          "Update what you kept, and note the answer.",
        ],
        decide: [
          "Order by",
          "Keep",
          "Answer",
        ],
        rows: [
          {
            question: "When is the hall busy?",
            picks: [
              "start time",
              "the stretches so far",
              "the list of stretches",
            ],
          },
          {
            question: "How many hours is the hall empty between bookings?",
            picks: [
              "start time",
              "the latest closing time so far",
              "add up each gap before a later start",
            ],
          },
          {
            question: "What is the most guests inside at once?",
            picks: [
              "every arrival and leaving time",
              "how many are inside",
              "the biggest that count ever was",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "How much faster is it?",
        body: `With 1,000 bookings, sorting takes the computer around 10,000 small steps. The walk through them asks at most 999 questions. That is far less than checking 499,500 pairs.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "Each item has a start and an end: meetings, stays, trips, shifts.",
          "It talks about overlap, clashes, free time or busy time.",
          "The order the items were given in does not matter to the answer.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Forgetting to sort. 5 to 6 would come first, and the walk would miss that other bookings start before it.",
          "Taking the new booking's end without `max`. 1 to 10 followed by 2 to 3 must stay 1 to 10.",
          "Not reading what the question says about touching. Here 5 to 6 and 6 to 7 join. Some questions count them as separate.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The same sort and single walk on the interview question called merge intervals, then how one small change in the rule answers its cousins.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "An **interval** is a pair `[start, end]`. Interval questions use the same three steps, and differ in three choices.",
        same: [
          "**Order** the starts and ends so that far away items stop mattering.",
          "**Walk** once, comparing each item only with what you kept.",
          "**Update** what you kept, and record the answer.",
        ],
        decide: [
          "Order by",
          "Keep",
          "Answer",
        ],
        rows: [
          {
            question: "Merge all overlapping intervals",
            picks: [
              "start",
              "the joined blocks",
              "the blocks",
            ],
          },
          {
            question: "Add one interval to a sorted list",
            picks: [
              "already sorted",
              "the new one, which grows",
              "copy, swallow, copy",
            ],
          },
          {
            question: "Count days with no meeting",
            picks: [
              "start",
              "last day covered",
              "add the gaps, and the days after the end",
            ],
          },
          {
            question: "Shared time of two sorted lists",
            picks: [
              "already sorted",
              "a finger on each list",
              "later start to earlier end",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `You are given pairs \`[start, end]\`: \`[8,10]\`, \`[15,18]\`, \`[2,6]\`, \`[1,3]\`, \`[9,12]\`. **Join every group that overlaps and return the result.** Touching ends count as overlapping.

Checking all pairs costs **O(n²)**, said "order n squared": ten times the input means about a hundred times the work.

Sort by start instead. Then the only thing a new interval can overlap is the last block you built. Every earlier block ended before the last one began, and the new interval starts later still.

So each interval needs one comparison: \`start <= last end\`. In the picture, the top row is the sorted input and the bottom row is the output as it grows.`,
      },
      {
        kind: "cells",
        caption: "Sorted input above, merged blocks below",
        cols: 5,
        cells: ["1-3", "2-6", "8-10", "9-12", "15-18", "", "", "", "", ""],
        readouts: ["Test", "Action"],
        steps: [
          { cells: ["1-3", "2-6", "8-10", "9-12", "15-18", "1-3", "", "", "", ""], lit: [0, 5], values: ["no block", "new"], note: "Nothing to compare with, so [1,3] is the first block." },
          { cells: ["1-3", "2-6", "8-10", "9-12", "15-18", "1-6", "", "", "", ""], lit: [1, 5], done: [0], values: ["2 ≤ 3", "extend"], note: "Overlap. The end becomes max(3, 6) = 6." },
          { cells: ["1-3", "2-6", "8-10", "9-12", "15-18", "1-6", "8-10", "", "", ""], lit: [2, 6], done: [0, 1, 5], values: ["8 > 6", "new"], note: "A gap. Block [1,6] can never change again." },
          { cells: ["1-3", "2-6", "8-10", "9-12", "15-18", "1-6", "8-12", "", "", ""], lit: [3, 6], done: [0, 1, 2, 5], values: ["9 ≤ 10", "extend"], note: "Overlap. The end becomes max(10, 12) = 12." },
          { cells: ["1-3", "2-6", "8-10", "9-12", "15-18", "1-6", "8-12", "15-18", "", ""], lit: [4, 7], done: [0, 1, 2, 3, 5, 6], values: ["15 > 12", "new"], note: "A gap. The answer is [1,6], [8,12], [15,18]." },
        ],
      },
      {
        kind: "code",
        heading: "The walk in code",
        intro: "`intervals` is the input and `merged` is the output list.",
        code: "merge-intervals",
        notes: [
          { part: "The sort", text: "orders by the first number of each pair. In Java use `Integer.compare`, because subtracting two very large values can overflow and give the wrong sign." },
          { part: "merged.back / merged[-1] / last", text: "is the last block, the only one that can still grow." },
          { part: "max", text: "covers an interval that sits fully inside the block." },
        ],
      },
      {
        kind: "check",
        question: "After sorting you have [1,10], [2,3], [9,11]. What does the walk return?",
        options: ["[1,3], [9,11]", "[1,11]", "[1,10], [9,11]"],
        answer: 1,
        why: "[2,3] is inside [1,10], so max keeps the end at 10. Then 9 ≤ 10 extends it to 11. Writing the end as 3 breaks the block apart.",
      },
      {
        kind: "text",
        heading: "A second row",
        body: "**Add `[4,9]` to `[1,2], [3,5], [6,7], [8,10], [12,16]`**, which is sorted with no overlaps.\n\n`[1,2]` ends before 4, so copy it. `[3,5]` starts by 9, so swallow it: the new interval becomes `[3,9]`. Swallow `[6,7]`, then `[8,10]`, which makes it `[3,10]`. `[12,16]` starts after 10, so add `[3,10]` and copy the rest.\n\nThe answer is `[1,2], [3,10], [12,16]`. No sort was needed.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Is each item a start and an end? Write down whether touching ends count as overlap.",
          "Joining or covering: sort by start. For equal starts, decide which should come first.",
          "Most at once, or a load that changes: split into +1 and −1 events and keep a running total.",
          "Two lists already sorted: keep a finger on each and move the one that ends first.",
          "Keeping as many as possible with no overlap: sort by end instead.",
        ],
      },
      {
        kind: "text",
        heading: "What it costs",
        body: `Sorting is **O(n log n)**: a bit more than one step per item. The walk after it is **O(n)**, one step per item. So the sort is nearly the whole cost, and if the input arrives already sorted you can skip it.`,
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Comparing with the first block, or with the previous input interval. Compare with the last block: it holds the furthest end.",
          "Using `<` where the question wants `<=`. It decides whether [1,4] and [4,5] join.",
          "Forgetting that sorting changes the input. Copy it first if the caller still needs the old order.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why one comparison is enough, where sorting by start gives a wrong answer, and how to count the most things happening at once.",
    blocks: [
      {
        kind: "text",
        heading: "Why the last block is enough",
        body: `One fact stays true throughout the walk: the blocks are separate, in order, and each ends before the next begins.

Take a new interval. Its start is at least the start of the last block, because of the sort. Every earlier block ended before the last block started, so it ended before the new interval too. Only the last block is in reach, and after joining it the fact still holds.`,
      },
      {
        kind: "text",
        heading: "Where sorting by start fails",
        body: `Change the question: **keep as many intervals as you can with no two overlapping.** Take [1,10], [2,3], [4,5].

Walking in start order, you keep [1,10] first, and it blocks both others. You end with 1. Keeping [2,3] and [4,5] gives 2.

Sort by end instead: [2,3], [4,5], [1,10]. Taking whatever finishes first leaves the most room for the rest.`,
      },
      {
        kind: "text",
        heading: "The most at once",
        body: `Now ask: **what is the largest number of intervals alive at the same moment?** Merging throws that count away, so think of **events** instead. Each interval gives +1 when it starts and −1 when it stops. Sort the events by time and keep a running total. This is called a **sweep line**.

Here both ends count, so [1,4] is still alive at 4 and its −1 goes at 5. The picture uses [1,4], [2,5], [3,6], [5,8].`,
      },
      {
        kind: "cells",
        caption: "Events in time order",
        cells: ["+1", "+1", "+1", "−1", "+1", "−1", "−1", "−1"],
        cellLabels: ["t=1", "t=2", "t=3", "t=5", "t=5", "t=6", "t=7", "t=9"],
        readouts: ["Alive now", "Peak"],
        steps: [
          { lit: [0], values: ["1", "1"], note: "[1,4] starts." },
          { lit: [1], done: [0], values: ["2", "2"], note: "[2,5] starts." },
          { lit: [2], done: [0, 1], values: ["3", "3"], note: "[3,6] starts. Three at once." },
          { lit: [3], done: [0, 1, 2], values: ["2", "3"], note: "At time 5 the −1 goes first, because [1,4] is already over." },
          { lit: [4], done: [0, 1, 2, 3], values: ["3", "3"], note: "Then [5,8] starts. Still 3, not 4." },
          { lit: [5], done: [0, 1, 2, 3, 4], values: ["2", "3"], note: "[2,5] has stopped." },
          { lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["1", "3"], note: "[3,6] has stopped." },
          { lit: [7], done: [0, 1, 2, 3, 4, 5, 6], values: ["0", "3"], note: "[5,8] has stopped. The answer is the peak, 3." },
        ],
      },
      {
        kind: "code",
        heading: "The sweep line in code",
        intro: "The answer is also the fewest groups you need so that no group holds two overlapping intervals.",
        code: "sweep-line",
        notes: [
          { part: "right + 1", text: "because ends count as inside. If an end does not count, put the −1 at `right`." },
          { part: "Ties", text: "are settled by the pair order: at the same time, −1 sorts before +1." },
          { part: "Cost", text: "is O(n log n) for sorting 2n events, and O(n) memory to hold them." },
        ],
      },
      {
        kind: "check",
        question: "Ends count as inside. Someone puts the −1 at right instead of right + 1. What does [1,2], [2,3] give?",
        options: ["2, the correct answer", "1, which is wrong", "0"],
        answer: 1,
        why: "At time 2 the −1 sorts first, so the first interval is removed before the second is added. But both contain the point 2, so the right answer is 2.",
      },
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The hardest ones add a tool that keeps the best item close at hand.",
        same: [
          "Order by time or position.",
          "Walk once, keeping only what can still matter.",
          "Record the answer at each step or each question.",
        ],
        decide: [
          "Order by",
          "Keep",
          "Answer",
        ],
        rows: [
          {
            question: "How many flowers are open on each asked day?",
            picks: [
              "starts and ends, separately",
              "the two sorted lists",
              "starts so far minus ends before",
            ],
          },
          {
            question: "Shortest interval around each asked point",
            picks: [
              "intervals by start, points by value",
              "a heap, shortest on top",
              "the top that has not ended",
            ],
          },
          {
            question: "Outline of a row of buildings",
            picks: [
              "every left and right edge",
              "a heap, tallest on top",
              "a point when the top height changes",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "Counting without walking",
        body: "Flowers bloom over `[1,6], [3,7], [9,12], [4,13]`. **How many are open on day 7?** Sorted starts are 1, 3, 4, 9 and sorted ends are 6, 7, 12, 13. Three flowers have started by day 7, and one ended before it, so 3 − 1 = 2.\n\n**Binary search** finds those counts fast: look at the middle of a sorted list, keep the half where the answer is, and repeat.",
      },
      {
        kind: "text",
        heading: "A heap of what is still alive",
        body: "A **heap** is a collection that always shows its smallest item, or its largest if you set it up so.\n\nTake intervals `[1,4], [2,4], [3,6]` and ask for the shortest one holding point 5. Push each one that has started. The top is the shortest, `[2,4]`, but it ended before 5, so pop it. Next is `[1,4]`, also ended. Then `[3,6]`, of length 4.\n\nEnded items are thrown away only when they reach the top. Buildings work the same way, with the tallest on top.",
      },
      {
        kind: "list",
        heading: "Looks like this pattern, but isn't",
        items: [
          "**You want the fewest arrows or points that touch every interval.** Sort by end and place each as late as it can go. That is greedy.",
          "**Intervals keep arriving and you must answer after each one.** Use a sorted map or a heap of end times. Sorting everything again each time is wasteful.",
          "**Each interval has a value and you want the best total.** Picking by earliest end is not enough. That is dynamic programming.",
        ],
      },
    ],
  },
};
