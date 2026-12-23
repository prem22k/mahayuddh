import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "sets",
  title: "Have I seen this before?",
  summary: "Keep a collection with no repeats, and ask quickly whether something is in it.",
  blocks: [
    {
      kind: "text",
      heading: "The stamp at the gate",
      body: `At a fair, the person at the gate has one question for each ticket: has this number already come through? They don't care how many came before it, or in what order. Only yes or no.

You could keep a list and read all of it for every ticket. That is O(n) each time, and O(n²) for the whole evening.

A **set** is made for this. It holds values, each one only once, and answers "is it in here?" in about O(1) on average. It works like a hash map that has keys and no values.

[cpp] Yours is called \`unordered_set\`, part of the STL.

[java] Yours is called \`HashSet\`, one of the Collections.

[python] Yours is called \`set\`.`,
    },
    {
      kind: "words",
      heading: "What a set can do",
      items: [
        { word: "Make an empty one", meaning: "[cpp] `unordered_set<int> seen;` Needs `#include <unordered_set>`." },
        { word: "Make an empty one", meaning: "[java] `HashSet<Integer> seen = new HashSet<>();` Needs `import java.util.HashSet;`." },
        { word: "Make an empty one", meaning: "[python] `seen = set()` An empty set." },
        { word: "Add", meaning: "[cpp] `seen.insert(7);`" },
        { word: "Add", meaning: "[java] `seen.add(7);`" },
        { word: "Add", meaning: "[python] `seen.add(7)`" },
        { word: "Is it there?", meaning: "[cpp] `seen.count(7)` 1 if yes, 0 if no." },
        { word: "Is it there?", meaning: "[java] `seen.contains(7)` true or false." },
        { word: "Is it there?", meaning: "[python] `7 in seen` True or False." },
        { word: "Remove", meaning: "[cpp] `seen.erase(7);`" },
        { word: "Remove", meaning: "[java] `seen.remove(7);`" },
        { word: "Remove", meaning: "[python] `seen.remove(7)`" },
        { word: "How many", meaning: "[cpp] `seen.size()`" },
        { word: "How many", meaning: "[java] `seen.size()`" },
        { word: "How many", meaning: "[python] `len(seen)`" },
        { word: "Go through all", meaning: "[cpp] `for (int x : seen)` Hands you each value once." },
        { word: "Go through all", meaning: "[java] `for (int x : seen)` Hands you each value once." },
        { word: "Go through all", meaning: "[python] `for x in seen:` Hands you each value once." },
      ],
    },
    {
      kind: "code",
      heading: "Who is inside",
      code: "guest-check",
      output: "2\nRavi is in\n1",
      notes: [
        { part: "Adding Asha twice", text: "It leaves one Asha. No error, and the size doesn't grow." },
        { part: "unordered_set<string>", text: "[cpp] A set of text. For numbers, write `int` in the brackets." },
        { part: "HashSet<String>", text: "[java] A set of text. For numbers, write `Integer` in the brackets." },
        { part: "set()", text: "[python] One set can hold text or numbers." },
        { part: "Order", text: "A set has no positions, so there is no box 0. The order you get by looping over it isn't one to depend on." },
      ],
    },
    {
      kind: "cells",
      caption: "Finding the first token that comes twice",
      cells: ["4", "9", "2", "9", "4"],
      readouts: ["In the set", "Seen before?"],
      steps: [
        { values: ["nothing", "-"], note: "The set starts empty." },
        { lit: [0], values: ["4", "no"], note: "4 isn't in the set. Add it." },
        { lit: [1], done: [0], values: ["4, 9", "no"], note: "9 is new. Add it." },
        { lit: [2], done: [0, 1], values: ["2, 4, 9", "no"], note: "2 is new. Add it." },
        { lit: [3], done: [0, 1, 2], values: ["2, 4, 9", "yes"], note: "9 is already there, so 9 is the first repeat. Stop." },
      ],
    },
    {
      kind: "code",
      heading: "The first repeat",
      intro: "Ask first, then add. The other way round, every token would look like a repeat of itself.",
      code: "first-repeat",
      output: "9",
      notes: [
        { part: "break", text: "stops at the first repeat. The last 4 is never read." },
        { part: "Cost", text: "One pass, with about one quick step for the set each time: O(n). The set can grow to `n` values, so it uses O(n) memory. You trade memory for speed." },
      ],
    },
    {
      kind: "text",
      heading: "What two groups share",
      body: `Two friends each have a list of films they've seen. Which films have both of them seen? Put the first friend's films in a set. Then go through the second friend's films, one at a time, and ask the set about each.

That is one pass over each list: O(n). Comparing every film with every other film would be O(n²). Many questions about "in both" or "missing from one" have this shape.`,
    },
    {
      kind: "check",
      question: "You add 5, 3, 5, 5 and 3 to an empty set. What is its size?",
      options: ["5", "2", "1"],
      answer: 1,
      why: "Only different values are kept: 5 and 3. 5 is the answer for a list, which keeps every copy.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[python] Writing `seen = {}` for an empty set. That makes an empty dict. Write `set()`.",
        "[python] Using `remove` on something that isn't there. It stops with an error. `seen.discard(7)` doesn't.",
        "Using a set when you need to know how many times each value came. That is a map's job.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Print how many different letters are in the word `banana`.",
      hint: "Add each letter to a set, then ask for the size.\n\n[java] A set of characters is `HashSet<Character>`.",
      code: "unique-letters",
      output: "3",
    },
  ],
  practice: [{ title: "Contains Duplicate", href: "https://leetcode.com/problems/contains-duplicate/", note: "Ask the set before you add each number." }],
};
