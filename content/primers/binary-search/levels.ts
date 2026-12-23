import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "When things are in order, you don't have to look at them one by one. This lesson shows how to cross out half of what's left with every look.",
    blocks: [
      {
        kind: "text",
        heading: "Finding an answer sheet",
        body: `A teacher has a pile of answer sheets sorted by roll number: 3, 8, 12, 19, 23, 31, 42, 55, 67, 70, 84.

You want your own sheet. Your roll number is 42. **Where is 42 in the pile?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Start at the top and read every sheet until you reach 42. That takes seven looks here.

With a pile of a million sheets, you might need a million looks. And you never used the fact that the sheets are **in order**.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Open the pile in the middle. The middle sheet says 31. You want 42, which is bigger. Since the pile is in order, 31 and every sheet before it are too small. You can put that whole half aside without reading it.

Now look at the middle of what's left. Then again. Each look throws away about half. This is called **binary search**. "Binary" means two: you keep splitting into two halves.`,
      },
      {
        kind: "cells",
        caption: "Looking for roll number 42",
        cells: ["3", "8", "12", "19", "23", "31", "42", "55", "67", "70", "84"],
        readouts: ["Middle number", "Next"],
        steps: [
          { at: { low: 0, high: 10 }, values: ["none yet", "look middle"], note: "All 11 sheets might hold 42." },
          { at: { low: 0, high: 10 }, lit: [5], values: ["31", "go right"], note: "31 is smaller than 42. Everything up to 31 is out." },
          { at: { low: 6, high: 10 }, lit: [8], done: [0, 1, 2, 3, 4, 5], values: ["67", "go left"], note: "67 is bigger than 42. Everything from 67 on is out." },
          { at: { low: 6, high: 7 }, lit: [6], done: [0, 1, 2, 3, 4, 5, 8, 9, 10], values: ["42", "found"], note: "Two sheets remain. The middle rounds down to 42. Found in 3 looks." },
        ],
      },
      {
        kind: "check",
        question: "The pile is 2, 5, 9, 14, 20, 26, 31 and you want 26. The middle sheet is 14. What can you throw away?",
        options: ["2, 5, 9 and 14", "20, 26 and 31", "Only the 14"],
        answer: 0,
        why: "26 is bigger than 14, so 14 and everything before it can't be 26. Throwing away only the 14 wastes what the order tells you.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Array", meaning: "A row of boxes, each holding one value. The roll numbers are an array. Python calls it a list, and C++ calls it a vector." },
          { word: "Index", meaning: "The number of a box. Counting starts at 0, so 3 is in box 0 and 42 is in box 6." },
          { word: "Sorted", meaning: "In order, here from smallest to biggest." },
          { word: "Variable", meaning: "A name for a value you want to remember, such as `low`." },
          { word: "Loop", meaning: "A way to repeat the same steps, for as long as something stays true." },
        ],
      },
      {
        kind: "code",
        heading: "The search in code",
        intro: "`low` and `high` are the first and last boxes that might still hold the number you want.",
        code: "find-number",
        notes: [
          { part: "low <= high", text: "means there is still at least one box to check." },
          { part: "mid", text: "is the middle box. Python's `//` divides and drops the fraction. C++ and Java do that with `/` on whole numbers." },
          { part: "low = mid + 1", text: "moves past the middle. You already looked there, so leave it out." },
          { part: "high = mid - 1", text: "does the same on the other side." },
          { part: "return -1", text: "says the number isn't there. No box has the index −1, so it can't be mistaken for a place." },
        ],
      },
      {
        kind: "text",
        heading: "How much faster is it?",
        body: `Halving shrinks things very fast. 1,000 sheets take at most 10 looks. A million take at most 20. Doubling the pile adds only one look.

The catch is that the pile must already be in order. Putting it in order costs work, so this pays off when you search many times.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "The things are in order.",
          "You want to find one of them, or the spot where it would go.",
          "Looking at one item tells you which side the answer is on.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Using it on things that aren't in order. The half you throw away may hold the answer.",
          "Keeping the middle box in play after checking it. The search can then go round forever.",
          "Stopping when one box is left without looking in it.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "One loop that finds where a yes/no answer changes from no to yes. It finds positions in sorted data, and it also finds the best speed, size or limit.",
    blocks: [
      {
        kind: "text",
        heading: "Ask a yes or no question",
        body: `In 1, 3, 4, 6, 8, 9, 11, 13, 15, 18, **where would 12 go to keep the order?**

Ask at each position: "is this number at least 12?" The answers run no, no, ..., no, yes, yes. You want the **first yes**.

Keep a range from \`lo\` to \`hi\` that always contains it. Here \`hi\` starts at 10, one past the end, which means "no yes anywhere, put it at the end". This differs from a search that only looks for an exact match.`,
      },
      {
        kind: "cells",
        caption: "First number that is at least 12",
        cells: ["1", "3", "4", "6", "8", "9", "11", "13", "15", "18"],
        readouts: ["lo, hi", "At least 12?"],
        steps: [
          { lit: [5], values: ["0, 10", "9: no"], note: "The middle is position 5. No, so everything up to it is no. lo becomes 6." },
          { lit: [8], done: [0, 1, 2, 3, 4, 5], values: ["6, 10", "15: yes"], note: "Yes. The first yes is here or earlier. hi becomes 8." },
          { lit: [7], done: [0, 1, 2, 3, 4, 5, 9], values: ["6, 8", "13: yes"], note: "Yes. hi becomes 7." },
          { lit: [6], done: [0, 1, 2, 3, 4, 5, 8, 9], values: ["6, 7", "11: no"], note: "No. lo becomes 7." },
          { at: { answer: 7 }, lit: [7], done: [0, 1, 2, 3, 4, 5, 6, 8, 9], values: ["7, 7", "answer 7"], note: "lo meets hi, so stop. 12 goes at position 7, just before 13." },
        ],
      },
      {
        kind: "code",
        heading: "The loop",
        code: "lower-bound",
        notes: [
          { part: "hi = mid", text: "keeps `mid`, because a yes might be the first one." },
          { part: "lo = mid + 1", text: "drops `mid`, because a no never is." },
          { part: "lo < hi", text: "stops when one candidate is left. No extra check is needed." },
        ],
      },
      {
        kind: "text",
        heading: "Searching for an answer, not a position",
        body: `Koko has banana piles of 3, 6, 7 and 11, and 8 hours. Each hour she eats up to \`k\` bananas from one pile. **What is the smallest \`k\` that finishes in time?**

No list of speeds is given, but you can make one: 1 to 11. A speed above 11 is never needed, because 11 already clears any pile in an hour. At speed 3 she needs 10 hours, so no. At speed 4 she needs 8, so yes. Faster never takes longer, so the answers run no, no, no, yes, yes. Same loop.`,
      },
      {
        kind: "code",
        heading: "The loop over speeds",
        code: "koko",
        notes: [
          { part: "The hours function", text: "rounds each pile up, since a part-eaten pile still costs a whole hour." },
          { part: "hi = max(piles)", text: "is a speed that surely works when there are enough hours for one per pile." },
          { part: "Cost", text: "is one pass over the piles for each halving: **O(n log m)**, where m is the largest pile." },
        ],
      },
      {
        kind: "check",
        question: "At the middle speed, Koko needs more hours than she has. Which update is right?",
        options: ["hi = mid", "lo = mid + 1", "lo = mid"],
        answer: 1,
        why: "This speed fails, and every slower one fails too. `lo = mid` keeps a speed known to fail and can loop forever.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Mixing two styles: a `hi` one past the end with `hi = mid - 1`. Decide what `hi` means and keep it.",
          "Stopping at the first match when you want the first or last copy.",
          "Starting `hi` too low, so the answer is outside the range.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "What must stay true for halving to be safe, how the loop gets stuck, and how to search a sorted array that has been rotated.",
    blocks: [
      {
        kind: "text",
        heading: "Two things to prove",
        body: `**The answer stays inside.** If the question at \`mid\` is yes, the first yes is at \`mid\` or left of it. If no, it is strictly right of \`mid\`. This needs the answers to change only once, from no to yes.

**The range shrinks.** With rounding down, \`mid\` is at least \`lo\` and below \`hi\`. So \`hi = mid\` and \`lo = mid + 1\` both make the range smaller.`,
      },
      {
        kind: "text",
        heading: "Where it breaks",
        body: `Change the style to \`lo = mid\`. With \`lo = 3\` and \`hi = 4\`, \`mid\` is 3, so taking \`lo = mid\` changes nothing and the loop repeats forever. That style needs the middle rounded up.

Now drop the order. Look for 9 in 5, 9, 2, 7, 1. The middle is 2, too small, so the left half goes, taking the 9 with it.

And in C++ or Java, \`(lo + hi) / 2\` can overflow when both are large. Write \`lo + (hi - lo) / 2\`.`,
      },
      {
        kind: "text",
        heading: "A rotated array still has one change",
        body: `Take 11, 13, 15, 18, 21, 2, 4, 6, 9: a sorted array whose end was moved to the front. **What is the smallest value?**

Ask "is this value at most the last value, 9?" Every item in the first part says no and every item in the second says yes. The first yes is the minimum.`,
      },
      {
        kind: "cells",
        caption: "Minimum of a rotated array",
        cells: ["11", "13", "15", "18", "21", "2", "4", "6", "9"],
        readouts: ["lo, hi", "At most 9?"],
        steps: [
          { lit: [4], values: ["0, 8", "21: no"], note: "Still in the first part. lo becomes 5." },
          { lit: [6], done: [0, 1, 2, 3, 4], values: ["5, 8", "4: yes"], note: "Second part. hi becomes 6." },
          { lit: [5], done: [0, 1, 2, 3, 4, 7, 8], values: ["5, 6", "2: yes"], note: "hi becomes 5." },
          { at: { answer: 5 }, lit: [5], done: [0, 1, 2, 3, 4, 6, 7, 8], values: ["5, 5", "2"], note: "lo meets hi. The minimum is 2." },
        ],
      },
      {
        kind: "code",
        heading: "The rotated minimum",
        intro: "This assumes no repeated values.",
        code: "rotated-min",
        notes: [
          { part: "Compare with the last", text: "not the first: an array that isn't rotated then still works." },
          { part: "hi = len(nums) - 1", text: "because the last value always says yes, so there is always an answer." },
        ],
      },
      {
        kind: "code",
        heading: "First and last copy",
        intro: "For 5, 7, 7, 8, 8, 10 and target 8, the answer is positions 3 and 4.",
        code: "first-last",
        notes: [
          { part: "target + 1", text: "finds the first bigger value for whole numbers. The last copy sits one before it." },
          { part: "The check", text: "on `start` handles a missing target before any box is read." },
        ],
      },
      {
        kind: "check",
        question: "Which question can't be halved this way?",
        options: [
          "Smallest ship capacity that moves all packages within D days",
          "A value in an unsorted list where neighbours tell you nothing",
          "Largest k with k × k no more than x",
        ],
        answer: 1,
        why: "The other two change from one answer to the other exactly once. Unsorted values give no reason to discard either half.",
      },
      {
        kind: "list",
        heading: "Looks like binary search, but isn't",
        items: [
          "**One lookup in unsorted data.** A hash set, with no sorting.",
          "**A pair with a target sum in sorted data.** Two pointers takes O(n).",
          "**A guess that passes, then fails, then passes.** There's no single change point, so try each value or use another method.",
        ],
      },
    ],
  },
};
