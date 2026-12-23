import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "handy-functions",
  title: "Jobs already done for you",
  summary: "Reverse, total, search, swap and fill a list with one call, and know what each call costs.",
  blocks: [
    {
      kind: "text",
      heading: "Don't build what you were given",
      body: `You've written loops to find the biggest score and to turn a word backwards. It was worth writing them once, so you know what happens inside. After that, use the ready-made call. It is shorter, and it has no off-by-one mistake waiting in it.

A call that takes one line can still take many steps. Finding the largest of a million values reads all million, however short the line is.

[cpp] These come from the STL. Most take two markers, \`v.begin()\` and \`v.end()\`, meaning "from the first to the last".

[java] Many of these live in \`Collections\`, which you bring in with \`import java.util.Collections;\`.

[python] Most of these are built in, so there is nothing to import.`,
    },
    {
      kind: "words",
      heading: "The calls, for a list v",
      items: [
        { word: "Reverse", meaning: "[cpp] `reverse(v.begin(), v.end());` in `<algorithm>`" },
        { word: "Reverse", meaning: "[java] `Collections.reverse(v);`" },
        { word: "Reverse", meaning: "[python] `v.reverse()` changes `v`. `v[::-1]` makes a reversed copy." },
        { word: "Largest", meaning: "[cpp] `*max_element(v.begin(), v.end())` in `<algorithm>`. The `*` reads the value found." },
        { word: "Largest", meaning: "[java] `Collections.max(v)`" },
        { word: "Largest", meaning: "[python] `max(v)`" },
        { word: "Smallest", meaning: "[cpp] `*min_element(v.begin(), v.end())` in `<algorithm>`" },
        { word: "Smallest", meaning: "[java] `Collections.min(v)`" },
        { word: "Smallest", meaning: "[python] `min(v)`" },
        { word: "Of two numbers", meaning: "[cpp] `max(a, b)` and `min(a, b)` in `<algorithm>`" },
        { word: "Of two numbers", meaning: "[java] `Math.max(a, b)` and `Math.min(a, b)`" },
        { word: "Of two numbers", meaning: "[python] `max(a, b)` and `min(a, b)`" },
        { word: "Distance", meaning: "[cpp] `abs(a - b)` in `<cstdlib>`" },
        { word: "Distance", meaning: "[java] `Math.abs(a - b)`" },
        { word: "Distance", meaning: "[python] `abs(a - b)`" },
        { word: "Total", meaning: "[cpp] `accumulate(v.begin(), v.end(), 0)` in `<numeric>`. Start with `0LL`, a zero of the bigger number kind, when the total may be very big." },
        { word: "Total", meaning: "[java] There is no one call for a list. Loop and add, using a `long` when it may be very big." },
        { word: "Total", meaning: "[python] `sum(v)`" },
        { word: "How many of x", meaning: "[cpp] `count(v.begin(), v.end(), x)` in `<algorithm>`" },
        { word: "How many of x", meaning: "[java] `Collections.frequency(v, x)`" },
        { word: "How many of x", meaning: "[python] `v.count(x)`" },
        { word: "Where is x", meaning: "[cpp] `find(v.begin(), v.end(), x) - v.begin()` gives the index. It equals `v.size()` when `x` is missing. `find` is in `<algorithm>`." },
        { word: "Where is x", meaning: "[java] `v.indexOf(x)` gives the index, or -1 when `x` is missing." },
        { word: "Where is x", meaning: "[python] `v.index(x)` gives the index. It stops the program when `x` is missing, so test `x in v` first." },
        { word: "Swap two", meaning: "[cpp] `swap(v[i], v[j]);` in `<utility>`" },
        { word: "Swap two", meaning: "[java] `Collections.swap(v, i, j);`" },
        { word: "Swap two", meaning: "[python] `v[i], v[j] = v[j], v[i]`" },
        { word: "Search a sorted list", meaning: "[cpp] `lower_bound(v.begin(), v.end(), x) - v.begin()` gives the first index with a value at or after `x`. `binary_search(...)` gives only true or false. Both are in `<algorithm>`." },
        { word: "Search a sorted list", meaning: "[java] `Collections.binarySearch(v, x)` gives an index where `x` is, or a negative number when it is missing." },
        { word: "Search a sorted list", meaning: "[python] `bisect.bisect_left(v, x)` gives the first index with a value at or after `x`. Needs `import bisect`." },
        { word: "A list of zeros", meaning: "[cpp] `vector<int> v(n, 0);`" },
        { word: "A list of zeros", meaning: "[java] `new ArrayList<>(Collections.nCopies(n, 0))`" },
        { word: "A list of zeros", meaning: "[python] `v = [0] * n`" },
        { word: "Remove repeats", meaning: "[cpp] Sort, then `v.erase(unique(v.begin(), v.end()), v.end());`" },
        { word: "Remove repeats", meaning: "[java] `new ArrayList<>(new TreeSet<>(v))`, which also sorts." },
        { word: "Remove repeats", meaning: "[python] `sorted(set(v))`, which also sorts." },
      ],
    },
    {
      kind: "code",
      heading: "Seven jobs on one list",
      code: "handy-row",
      output: "9\n2\n26\n2\n2\n5 2 8 2 9 ",
      notes: [
        { part: "The five lines printed", text: "Largest 9, smallest 2, total 26, the number of 2s, and the index of 8, which is also 2." },
        { part: "Reverse, then swap", text: "Reversing gives 9, 2, 8, 2, 5. Swapping the two ends then puts 5 first and 9 last." },
        { part: "The * sign", text: "[cpp] `max_element` points at the largest value. `*` reads it." },
        { part: "Total", text: "[java] Written as a loop, because a list has no sum call of its own." },
        { part: "Two at once", text: "[python] `v[0], v[4] = v[4], v[0]` reads both values first, then writes both." },
        { part: "Cost", text: "Largest, smallest, total, count, find and reverse are each O(n). A swap is O(1)." },
      ],
    },
    {
      kind: "cells",
      caption: "Reversing by swapping the ends",
      cells: ["1", "2", "3", "4", "5"],
      readouts: ["left", "right"],
      steps: [
        { at: { left: 0, right: 4 }, values: ["0", "4"], note: "Start at both ends." },
        { cells: ["5", "2", "3", "4", "1"], lit: [0, 4], at: { left: 0, right: 4 }, values: ["0", "4"], note: "Swap the two end values." },
        { cells: ["5", "4", "3", "2", "1"], lit: [1, 3], done: [0, 4], at: { left: 1, right: 3 }, values: ["1", "3"], note: "Move inwards and swap again." },
        { cells: ["5", "4", "3", "2", "1"], done: [0, 1, 2, 3, 4], at: { left: 2, right: 2 }, values: ["2", "2"], note: "The fingers meet on the middle box. A value doesn't need swapping with itself, so stop." },
      ],
    },
    {
      kind: "code",
      heading: "The same by hand",
      intro: "Put one finger on the first box and one on the last. Swap what they point at, then move both fingers inwards. It is worth knowing how, because many practice questions move two positions like this.",
      code: "reverse-by-swapping",
      output: "5 4 3 2 1 ",
      notes: [
        { part: "left < right", text: "Stops when the two positions meet or cross. It does about half as many swaps as there are values." },
      ],
    },
    {
      kind: "code",
      heading: "Repeats, searching, filling",
      code: "search-and-fill",
      output: "2 5 8 9 \n2\n4 0",
      notes: [
        { part: "unique", text: "[cpp] Moves one of each value to the front, but only when equal values are neighbours, so sort first. `erase` then cuts off the leftovers." },
        { part: "TreeSet", text: "[java] A set keeps one of each and this one keeps them sorted. The outer part turns it back into a list." },
        { part: "set(v)", text: "[python] Keeps one of each, and `sorted` turns it back into an ordered list." },
        { part: "Search", text: "8 is at index 2. The search halves the list each look, so it is O(log n), but only on a sorted list." },
      ],
    },
    {
      kind: "check",
      question: "A list holds 40, 10, 30. You search it for 40 with the halving search, without sorting first. What can you trust?",
      options: ["It finds 40 at index 0", "Nothing: the answer may be wrong", "It sorts the list for you, then finds 40"],
      answer: 1,
      why: "The halving search assumes smaller values are on the left. It looks at 10 in the middle, goes right, and never sees the 40. No error is shown.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Asking for the largest of an empty list. There isn't one.",
        "Using one of these calls inside a loop over the same list, such as counting each value in turn. That is O(n²). A map does it in O(n).",
        "[cpp] Calling `unique` on an unsorted vector, or forgetting the `erase`.",
        "[java] Reading a negative result of `binarySearch` as an index.",
        "[python] Writing `v = v.reverse()`. It gives back `None`.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "From the values 7, 3, 7, 1 and 3, remove the repeats. Print how many different values there are, then their total.",
      hint: "Use the line for removing repeats from the table, then ask for the size.",
      code: "distinct-total",
      output: "3\n11",
    },
  ],
  practice: [{ title: "Running Sum of 1d Array", href: "https://leetcode.com/problems/running-sum-of-1d-array/", note: "Keep a total as you walk the list." }],
};
