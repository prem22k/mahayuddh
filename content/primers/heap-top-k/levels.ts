import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some questions ask for only the best few things out of many: the 3 highest scores, the 10 nearest shops. This lesson shows how to find them while remembering only those few.",
    blocks: [
      {
        kind: "text",
        heading: "A score board with three places",
        body: `A game machine in an arcade has a score board with **only three places**. All day, people play and new scores arrive one at a time: 40, 70, 20, 90, 50, 80.

At closing time the board must show **the three highest scores**.`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Write every score in a notebook. At the end, arrange them all from highest to lowest and copy the top three.

This works. But on a busy month there could be 1,000,000 scores. You would store every one and arrange every one, to use three of them.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Keep only the board. When a new score arrives, put it on the board. If the board now has four scores, **remove the lowest of the four**.

Why is it safe to throw that one away for good? Three scores are already higher than it. New scores can only make that crowd bigger, so it can never get back into the top three.

So the one score you care about is the **lowest on the board**, because it is next in line to leave. Press Next and watch it.`,
      },
      {
        kind: "cells",
        caption: "Scores arriving, three places on the board",
        cells: ["40", "70", "20", "90", "50", "80"],
        readouts: ["On the board", "Lowest there"],
        steps: [
          { lit: [0], values: ["40", "40"], note: "40 arrives. The board has room." },
          { lit: [1], done: [0], values: ["40 70", "40"], note: "70 arrives. Still room." },
          { lit: [2], done: [0, 1], values: ["20 40 70", "20"], note: "20 arrives. The board is now full." },
          { lit: [3], done: [0, 1, 2], values: ["40 70 90", "40"], note: "90 arrives, making four. The lowest, 20, leaves." },
          { lit: [4], done: [0, 1, 2, 3], values: ["50 70 90", "50"], note: "50 arrives. Now 40 is the lowest of four, so it leaves." },
          { lit: [5], done: [0, 1, 2, 3, 4], values: ["70 80 90", "70"], note: "80 arrives and 50 leaves. The board shows 90, 80 and 70." },
        ],
      },
      {
        kind: "check",
        question: "The board holds 30, 60 and 75. A score of 25 arrives. What does the board hold after you finish?",
        options: ["25, 60, 75", "30, 60, 75", "25, 30, 60"],
        answer: 1,
        why: "25 joins, making four, and the lowest of the four is 25 itself, so it leaves at once. Removing 30 would throw out a better score than the one you kept.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "List", meaning: "Several values kept in a row, such as the six scores. C++ calls it a vector, and Java code often uses an array." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each score." },
          { word: "Heap", meaning: "A special collection that can always hand you its lowest value quickly. You add values in any order. It is also called a priority queue." },
          { word: "Push", meaning: "Add a value to the heap." },
          { word: "Pop", meaning: "Take the lowest value out of the heap." },
        ],
      },
      {
        kind: "code",
        heading: "The score board in code",
        intro: "`scores` are the scores in the order they arrive. `k` is the number of places on the board, 3 in our story. `board` is a heap.",
        code: "top-scores",
        notes: [
          { part: "Push", text: "puts the new score on the board. Python writes `heappush`, C++ `push`, Java `add`." },
          { part: "The if", text: "checks whether the board has more than `k` scores." },
          { part: "Pop", text: "removes the lowest one. Python writes `heappop`, C++ `pop`, Java `remove`." },
          { part: "The end", text: "lays the board out from highest to lowest. A heap does not keep everything in order, so this last step is needed." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The score board is one question. Many others are solved the same way. Three steps never change, and you choose three things.",
        same: [
          "Push each new item into the heap.",
          "Pop the top item when it has to leave or be used.",
          "Read the answer from the top, or from what you took out.",
        ],
        decide: [
          "On top",
          "Pop when",
          "Answer",
        ],
        rows: [
          {
            question: "Which 3 scores are highest?",
            picks: [
              "the lowest score kept",
              "there are more than 3",
              "what stays on the board",
            ],
          },
          {
            question: "Which 5 shops are nearest?",
            picks: [
              "the farthest shop kept",
              "there are more than 5",
              "the shops still kept",
            ],
          },
          {
            question: "In what order should a clinic see patients, most urgent first?",
            picks: [
              "the most urgent patient",
              "the doctor is free",
              "each patient as they are taken out",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "How much faster is it?",
        body: `With 1,000,000 scores and a board of 3, you remember at most 4 scores instead of a million. Each new score costs a few small steps inside that tiny board. Arranging the whole million would cost many times more work, and far more space.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It asks for the top, biggest, smallest, nearest or most common **few**. Questions often call that number `k`.",
          "Items keep arriving, and you keep being asked for the current best.",
          "You do not need everything else in order.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Removing the highest score when the board overflows. That throws away the winners.",
          "Never removing anything. Then the board grows into the notebook you were trying to avoid.",
          "Thinking the heap is fully in order. It only promises which value is lowest.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The score board becomes a tool called a min-heap of size k. You will use it for the kth largest number, and then for ranking by something you count first.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **heap** is a collection that can always hand you its top item: the smallest in a **min-heap**, the largest in a **max-heap**. Three steps stay the same, and four things change.",
        same: [
          "**Push** items as they become available.",
          "**Pop** the top when it has to leave or be used, and push whatever comes after it.",
          "**Read** the answer from the top, or from what you popped.",
        ],
        decide: [
          "In the heap",
          "On top",
          "Pop when",
          "Answer",
        ],
        rows: [
          {
            question: "kth largest number",
            picks: [
              "numbers",
              "smallest",
              "more than k",
              "the top",
            ],
          },
          {
            question: "k most frequent values",
            picks: [
              "(count, value)",
              "smallest count",
              "more than k",
              "what is left",
            ],
          },
          {
            question: "Smash the two heaviest stones until one is left",
            picks: [
              "weights",
              "heaviest",
              "two at a time, push the difference",
              "the last weight",
            ],
          },
          {
            question: "k points nearest the centre",
            picks: [
              "(distance, point)",
              "farthest",
              "more than k",
              "what is left",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `You get \`[7,2,9,4,8,5]\` and \`k = 3\`. **What is the 3rd largest number?**

Sorting all of them works and costs **O(n log n)**, a bit more than one step per item.

A **min-heap** is a collection whose smallest value sits at the top, called the **root**. Keep one holding at most k numbers. Push each number. If the size reaches k + 1, pop the root.

After every step the heap holds the k largest numbers seen so far. The root is the smallest of those, which is exactly the kth largest.`,
      },
      {
        kind: "cells",
        caption: "Input above, the three kept below",
        cols: 6,
        cells: ["7", "2", "9", "4", "8", "5", "", "", "", "", "", ""],
        readouts: ["Popped", "Root"],
        steps: [
          { cells: ["7", "2", "9", "4", "8", "5", "7", "", "", "", "", ""], lit: [0, 6], values: ["nothing", "7"], note: "Push 7. The bottom row is what the heap holds, listed small to big for reading." },
          { cells: ["7", "2", "9", "4", "8", "5", "2", "7", "", "", "", ""], lit: [1, 6], done: [0], values: ["nothing", "2"], note: "Push 2." },
          { cells: ["7", "2", "9", "4", "8", "5", "2", "7", "9", "", "", ""], lit: [2, 8], done: [0, 1], values: ["nothing", "2"], note: "Push 9. The heap is full." },
          { cells: ["7", "2", "9", "4", "8", "5", "4", "7", "9", "", "", ""], lit: [3, 6], done: [0, 1, 2], values: ["2", "4"], note: "Push 4, then pop 2. Three numbers beat 2, so it is out." },
          { cells: ["7", "2", "9", "4", "8", "5", "7", "8", "9", "", "", ""], lit: [4, 7], done: [0, 1, 2, 3], values: ["4", "7"], note: "Push 8, pop 4." },
          { cells: ["7", "2", "9", "4", "8", "5", "7", "8", "9", "", "", ""], lit: [5], done: [0, 1, 2, 3, 4], values: ["5", "7"], note: "Push 5 and pop it straight away. The answer is the root, 7." },
        ],
      },
      {
        kind: "code",
        heading: "The heap in code",
        code: "kth-largest",
        notes: [
          { part: "Push then pop", text: "keeps the code short: you never compare with the root yourself." },
          { part: "heap[0] / top / peek", text: "reads the root without removing it." },
          { part: "PriorityQueue", text: "[java] It is a min-heap already, so the smallest is on top." },
          { part: "greater", text: "[cpp] A `priority_queue` is a max-heap unless you pass `greater`, as here." },
        ],
      },
      {
        kind: "check",
        question: "You want the 4 smallest numbers. What do you keep?",
        options: [
          "A min-heap of 4, popping the smallest",
          "A max-heap of 4, popping the largest",
          "A max-heap of everything, popping 4 times",
        ],
        answer: 1,
        why: "The one to throw out is the worst of those kept, which here is the largest. It must be at the root, so use a max-heap. A min-heap would evict your best answer.",
      },
      {
        kind: "code",
        heading: "A second row",
        intro: "**Which 2 values appear most often in 7, 7, 7, 4, 4, 9?** Count first: 7 appears 3 times, 4 twice, 9 once. Push pairs of (count, value), so the heap compares counts. When the third pair goes in, the pair for 9 is popped, leaving 7 and 4.",
        code: "top-k-frequent",
        notes: [
          { part: "count", text: "is a **hash map**: it looks up a value and gives back how many times you have seen it." },
          { part: "Pairs", text: "are compared by their first part, the count." },
        ],
      },
      {
        kind: "text",
        heading: "Two rules at once",
        body: "A question may need two rules, such as higher count first, then the word earlier in the alphabet.\n\n[python] Push `(-count, word)`. The min-heap compares `-count`, and only on a tie the word.\n\n[cpp] Push `{-count, word}` with `greater`. It compares `-count`, and only on a tie the word.\n\n[java] Give the heap a rule for `(a, b)` that is negative when `a` comes out first: `Integer.compare(countB, countA)`, and if that is 0, `wordA.compareTo(wordB)`.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Do you keep needing the biggest or smallest while items change? Then think of a heap.",
          "Keeping only the best k: the top must be the worst of those kept. So k largest uses a min-heap, k smallest a max-heap.",
          "Using items best first, such as stones or letters: the top is the best. Pop until you have enough.",
          "What is compared first? Put it first in the pair, and settle ties on purpose.",
          "Does popping one item bring in another, such as the next one from the same sorted list? Push it straight away.",
        ],
      },
      {
        kind: "text",
        heading: "What it costs",
        body: `A push or pop on a heap of k items costs **O(log k)**: doubling k adds only about one step. So the whole pass is **O(n log k)** time and **O(k)** memory. For a million numbers and k = 100, that is roughly 7 million steps against 20 million for sorting, and the numbers never need to be stored all at once.`,
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Using a max-heap for the k largest. The root is then the biggest, and popping it throws away the answer.",
          "Pushing all n items and popping at the end. Correct, but the heap grows to n and you lose the saving.",
          "[python] Before version 3.14, `heapq` is min only. For a max-heap, push the negative of each value and flip it back when you read it.",
          "[java] Forgetting that `PriorityQueue` is min first. For a max-heap of numbers, write `new PriorityQueue<>(Collections.reverseOrder())`.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "What a heap does inside, why evicting is safe, and using one heap to merge many sorted lists.",
    blocks: [
      {
        kind: "text",
        heading: "Why eviction is safe",
        body: `Claim: after any number of items, the heap holds the k largest of them. Add one more. You now have k + 1 candidates, and you pop the smallest. That item has k others at least as large, so there is a correct top k without it. Later items can only add more competition, so it never comes back.

Ties do not matter for values: equal numbers are interchangeable. They do matter when the question says which of two equally ranked items wins. Then the comparison must put the loser at the root.`,
      },
      {
        kind: "text",
        heading: "Inside the heap",
        body: `A heap is a tree stored in an array where each parent is no bigger than its children. The children of box \`i\` are boxes \`2i + 1\` and \`2i + 2\`. A new value goes in the next free box and swaps upward while it is smaller than its parent. The tree stays short, so that is about log n swaps.`,
      },
      {
        kind: "graph",
        caption: "Pushing 3 into a heap (circles show box numbers)",
        nodes: [
          { id: "0", x: 50, y: 0 },
          { id: "1", x: 28, y: 20 },
          { id: "2", x: 72, y: 20 },
          { id: "3", x: 14, y: 42 },
          { id: "4", x: 42, y: 42 },
        ],
        edges: [["0", "1"], ["0", "2"], ["1", "3"], ["1", "4"]],
        readouts: ["Array"],
        steps: [
          { tags: { "0": "5", "1": "8", "2": "6", "3": "9" }, values: ["5 8 6 9"], note: "A valid min-heap. The number under each circle is its value." },
          { tags: { "0": "5", "1": "8", "2": "6", "3": "9", "4": "3" }, lit: ["4"], values: ["5 8 6 9 3"], note: "3 goes into the next free box, box 4." },
          { tags: { "0": "5", "1": "3", "2": "6", "3": "9", "4": "8" }, lit: ["1", "4"], path: ["1-4"], values: ["5 3 6 9 8"], note: "3 is smaller than its parent 8, so they swap." },
          { tags: { "0": "3", "1": "5", "2": "6", "3": "9", "4": "8" }, lit: ["0", "1"], path: ["0-1"], values: ["3 5 6 9 8"], note: "3 is smaller than 5, so swap again. The array is a heap but not sorted: 9 comes before 8." },
        ],
      },
      {
        kind: "code",
        heading: "Merging k sorted lists",
        intro: "The smallest item left is always at the front of one of the lists. So the heap holds one front item per list. Pop the smallest, then push the next item from that same list.",
        code: "merge-k-lists",
        notes: [
          { part: "(value, list number)", text: "is what goes in. The list number says where to refill from, and settles ties so that nodes are never compared." },
          { part: "Cost", text: "is O(N log k) for N items across k lists, with O(k) heap space." },
          { part: "Same idea", text: "finds the kth smallest in a matrix with sorted rows: stop at the kth pop." },
        ],
      },
      {
        kind: "check",
        question: "Three lists are [1,4,7], [2,5,9] and [3,6,8]. After popping 1 and 2, what does the heap hold?",
        options: ["3, 4, 5", "3, 4, 7", "4, 5, 6"],
        answer: 0,
        why: "Popping 1 brings in 4 from its list. Popping 2 brings in 5 from its list. The third list has not moved, so 3 is still there.",
      },
      {
        kind: "text",
        heading: "When the items never stop",
        body: `The size k heap reads each item once and then forgets it. So it works on a **stream**: data that arrives bit by bit and is too large to keep, such as a day of server logs. You can read the answer at any moment, because the heap is correct for everything seen so far.

If k is close to n, the saving disappears. Sorting is then as cheap and easier to read. For the k largest where k is nearly n, you can also keep the n − k + 1 smallest instead.`,
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        intro: "The harder ones use two heaps, or refill one heap from a sorted source.",
        same: [
          "Push what has become available.",
          "Pop the top when it is used or in the wrong place.",
          "Read the answer from the tops or the pops.",
        ],
        decide: [
          "In the heap",
          "On top",
          "Pop when",
          "Answer",
        ],
        rows: [
          {
            question: "Merge k sorted lists",
            picks: [
              "front node of each list",
              "smallest",
              "use it, push its next",
              "the popped order",
            ],
          },
          {
            question: "Middle value of a stream",
            picks: [
              "two halves",
              "largest of low, smallest of high",
              "a number sits on the wrong side",
              "the tops",
            ],
          },
          {
            question: "Most money from k projects",
            picks: [
              "locked by cost, open by profit",
              "cheapest, then richest",
              "affordable, then chosen",
              "money at the end",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "Two heaps together",
        body: "**What is the middle value as 5, 2, 8 arrive?** Keep the smaller half in a max-heap, `low`, and the larger half in a min-heap, `high`. Each number goes into `low`, then the top of `low` moves to `high`. If `high` now holds more, its top moves back.\n\nAfter 5 the median is 5. After 2 it is (2 + 5) / 2 = 3.5. After 8 it is 5.\n\nTwo heaps also handle **gates**. Projects with (cost, profit) of (0, 2), (1, 3), (3, 6), with 1 coin and 2 turns: both of the first two are affordable, so move them to the profit heap and take 3. Now you have 4 coins, the third opens, and you take 6, ending with 10.",
      },
      {
        kind: "list",
        heading: "When a heap is the wrong tool",
        items: [
          "**One kth value, array in memory.** Quickselect averages O(n), though its worst case is O(n²).",
          "**Counts bounded by n.** Put values into buckets by count and read from the top: O(n).",
          "**Biggest value in a sliding window.** A deque does it in O(n). See sliding window.",
          "**Removing arbitrary items or asking for a range.** A heap can't find them cheaply. Use a sorted set or a balanced tree.",
        ],
      },
    ],
  },
};
