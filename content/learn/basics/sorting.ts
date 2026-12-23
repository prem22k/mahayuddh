import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "sorting",
  title: "Putting things in order",
  summary: "Sort a list from small to big, big to small, or by a rule you choose.",
  blocks: [
    {
      kind: "text",
      heading: "The rank list",
      body: `After an exam, the teacher puts up a rank list: highest mark first, and students with the same mark in order of name. Finding the topper in a pile of unordered answer sheets means reading all of them. On the rank list, you look at the top line.

Arranging things in order is called **sorting**. Every language has it ready made, so you won't write your own to use it.`,
    },
    {
      kind: "words",
      heading: "The calls",
      items: [
        { word: "Small to big", meaning: "[cpp] `sort(v.begin(), v.end());` Sorts the vector `v`. Needs `#include <algorithm>`." },
        { word: "Small to big", meaning: "[java] `Collections.sort(v);` Sorts the list `v`. Needs `import java.util.Collections;`." },
        { word: "Small to big", meaning: "[python] `v.sort()` Sorts the list `v`." },
        { word: "Big to small", meaning: "[cpp] `sort(v.rbegin(), v.rend());` The same, reversed." },
        { word: "Big to small", meaning: "[java] `v.sort(Collections.reverseOrder());` The same, reversed." },
        { word: "Big to small", meaning: "[python] `v.sort(reverse=True)` The same, reversed." },
        { word: "By your rule", meaning: "[cpp] `sort(v.begin(), v.end(), before);` `before` is a function you write." },
        { word: "By your rule", meaning: "[java] `v.sort(Main::compare);` `compare` is a function you write inside `Main`." },
        { word: "By your rule", meaning: "[python] `v.sort(key=rule)` `rule` is a function you write." },
        { word: "A sorted copy", meaning: "[cpp] `vector<int> b = a;` then sort `b`. `a` keeps its order." },
        { word: "A sorted copy", meaning: "[java] `ArrayList<Integer> b = new ArrayList<>(a);` then sort `b`. `a` keeps its order." },
        { word: "A sorted copy", meaning: "[python] `b = sorted(a)` gives a new sorted list. `a` keeps its order." },
      ],
    },
    {
      kind: "code",
      heading: "Both directions",
      code: "sort-scores",
      output: "18 18 41 56 77 \n77 56 41 18 18 ",
      notes: [
        { part: "begin and end", text: "[cpp] Mean \"from the first to the last\". `rbegin` and `rend` walk the vector backwards, so the order comes out reversed." },
        { part: "{ }", text: "[cpp] Fills the vector with starting values." },
        { part: "The vector changes", text: "[cpp] Sorting rearranges the vector you gave it. If you need the old order later, copy it first." },
        { part: "List.of", text: "[java] Fills the list with starting values." },
        { part: "print", text: "[java] Without `ln`, it stays on the same line." },
        { part: "The list changes", text: "[java] Sorting rearranges the list you gave it. If you need the old order later, copy it first." },
        { part: "end=\" \"", text: "[python] Prints a space instead of moving to a new line." },
        { part: "The list changes", text: "[python] Sorting rearranges the list you gave it. If you need the old order later, copy it first." },
      ],
    },
    {
      kind: "code",
      heading: "By mark, then by name",
      intro: "Now each entry is a name and a mark that must stay together. You give the sort a rule: higher mark first, and if the marks tie, the earlier name. The next lesson looks closer at keeping two values together.",
      code: "rank-students",
      output: "Meena 91\nKabir 85\nAsha 72\nRavi 72",
      notes: [
        { part: "pair", text: "[cpp] Holds two values together, read with `.first` and `.second`." },
        { part: "before", text: "[cpp] Answers one question: must `a` come before `b`? It returns true or false. For equal entries it must say false." },
        { part: "record", text: "[java] Declares a small bundle of two values, a name and a mark, read with `s.name()` and `s.mark()`." },
        { part: "compare", text: "[java] Returns a number. Below 0 means `a` goes first, above 0 means `b` goes first, 0 means either. `compareTo` does that for two names." },
        { part: "(\"Ravi\", 72)", text: "[python] A **tuple**: two values kept together, read with `[0]` and `[1]`." },
        { part: "rule", text: "[python] Gives the sort two things to order each student by. The minus sign makes big marks count as small, so they come first." },
      ],
    },
    {
      kind: "text",
      heading: "What it costs, and why bother",
      body: `The ready-made sort is O(n log n). For 100,000 items that is under 2 million steps, so it's quick. Comparing every item with every other would be about 5 billion.

Sorting is worth it because order answers questions. The smallest and biggest sit at the two ends. The middle value is in the middle. And equal values end up next to each other.`,
    },
    {
      kind: "cells",
      caption: "Is any score repeated? Sort, then check neighbours",
      cells: ["41", "18", "77", "18", "56"],
      readouts: ["Comparing", "Repeat found"],
      steps: [
        { values: ["-", "not yet"], note: "As given, the two 18s are far apart." },
        { cells: ["18", "18", "41", "56", "77"], values: ["-", "not yet"], note: "After sorting, equal scores must be neighbours." },
        { cells: ["18", "18", "41", "56", "77"], lit: [0, 1], values: ["18, 18", "yes"], note: "The first pair of neighbours is equal, so there is a repeat." },
        { cells: ["18", "18", "41", "56", "77"], lit: [1, 2], done: [0], values: ["18, 41", "yes"], note: "To find every repeat you'd carry on. These two differ." },
        { cells: ["18", "18", "41", "56", "77"], lit: [2, 3], done: [0, 1], values: ["41, 56", "yes"], note: "Different." },
        { cells: ["18", "18", "41", "56", "77"], lit: [3, 4], done: [0, 1, 2], values: ["56, 77", "yes"], note: "Different. One pass was enough, instead of comparing every pair." },
      ],
    },
    {
      kind: "check",
      question: "Sort by mark, highest first, then by name. The entries are Zoya 80, Arun 70, Bela 80. What is the order?",
      options: ["Arun, Bela, Zoya", "Bela, Zoya, Arun", "Zoya, Bela, Arun"],
      answer: 1,
      why: "The mark decides first: both 80s come before the 70. The name only breaks the tie, so Bela before Zoya. Arun, Bela, Zoya would be sorting by name alone.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[python] Writing `v = v.sort()`. `sort()` changes the list and gives back `None`.",
        "Sorting the names and the marks as two separate lists. The pairing is lost.",
        "[cpp] Using `>=` in `before`. Equal entries then both claim to go first, and the program can crash.",
        "[java] Comparing two names with `<`. Use `compareTo`.",
        "Sorting text that holds numbers. As text, \"10\" comes before \"9\".",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "From the scores 41, 18, 77, 25 and 56, print the second highest.",
      hint: "Sort big to small. The second highest is then at index 1.",
      code: "second-highest",
      output: "56",
    },
  ],
  practice: [
    { title: "Contains Duplicate", href: "https://leetcode.com/problems/contains-duplicate/", note: "Sort, then compare neighbours." },
  ],
};
