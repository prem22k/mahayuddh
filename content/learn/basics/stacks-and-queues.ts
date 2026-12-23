import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "stacks-and-queues",
  title: "Last in, or first in",
  summary: "Choose whether the newest or the oldest item should come out first, and use the right tool for it.",
  blocks: [
    {
      kind: "text",
      heading: "Plates and ticket lines",
      body: `In a canteen, clean plates are piled up. You take the top one, which was put there last. At a ticket window it's the other way: whoever came first is served first.

A **stack** is the pile of plates: last in, first out. A **queue** is the ticket line: first in, first out.

A list could do both jobs, but these two names say what you mean. And taking from the front of a list is slow, because everything behind has to shift.

Your browser's Back button is a stack. A printer working through files is a queue.

[cpp] The STL has a tool with each name: \`stack\` and \`queue\`.

[java] One of the Collections does both jobs: \`ArrayDeque\`.

[python] A \`list\` makes a good stack. For a queue there is \`deque\`.`,
    },
    {
      kind: "words",
      heading: "The calls",
      items: [
        { word: "Make a stack", meaning: "[cpp] `stack<int> s;` Needs `#include <stack>`." },
        { word: "Make a stack", meaning: "[java] `ArrayDeque<Integer> s = new ArrayDeque<>();` Needs `import java.util.ArrayDeque;`." },
        { word: "Make a stack", meaning: "[python] `s = []` An ordinary list." },
        { word: "Put on top", meaning: "[cpp] `s.push(5);`" },
        { word: "Put on top", meaning: "[java] `s.push(5);`" },
        { word: "Put on top", meaning: "[python] `s.append(5)`" },
        { word: "Look at top", meaning: "[cpp] `s.top()` Reads it and leaves it there." },
        { word: "Look at top", meaning: "[java] `s.peek()` Reads it and leaves it there." },
        { word: "Look at top", meaning: "[python] `s[-1]` Reads it and leaves it there." },
        { word: "Take off top", meaning: "[cpp] `s.pop();` Gives nothing back." },
        { word: "Take off top", meaning: "[java] `s.pop()` Also hands you the item." },
        { word: "Take off top", meaning: "[python] `s.pop()` Also hands you the item." },
        { word: "Make a queue", meaning: "[cpp] `queue<int> q;` Needs `#include <queue>`." },
        { word: "Make a queue", meaning: "[java] `ArrayDeque<Integer> q = new ArrayDeque<>();`" },
        { word: "Make a queue", meaning: "[python] `q = deque()` Needs `from collections import deque`." },
        { word: "Join the back", meaning: "[cpp] `q.push(5);`" },
        { word: "Join the back", meaning: "[java] `q.add(5);`" },
        { word: "Join the back", meaning: "[python] `q.append(5)`" },
        { word: "Look at front", meaning: "[cpp] `q.front()`" },
        { word: "Look at front", meaning: "[java] `q.peek()`" },
        { word: "Look at front", meaning: "[python] `q[0]`" },
        { word: "Leave the front", meaning: "[cpp] `q.pop();` Gives nothing back." },
        { word: "Leave the front", meaning: "[java] `q.remove()` Also hands you the item." },
        { word: "Leave the front", meaning: "[python] `q.popleft()` Also hands you the item." },
        { word: "Is it empty?", meaning: "[cpp] `s.empty()` true or false. The same for a queue." },
        { word: "Is it empty?", meaning: "[java] `s.isEmpty()` true or false. The same for a queue." },
        { word: "Is it empty?", meaning: "[python] `len(s) == 0` True or False. The same for a queue." },
        { word: "How many", meaning: "[cpp] `s.size()`" },
        { word: "How many", meaning: "[java] `s.size()`" },
        { word: "How many", meaning: "[python] `len(s)`" },
      ],
    },
    {
      kind: "cells",
      caption: "A stack: three pages, then Back twice",
      cells: ["", "", ""],
      cellLabels: ["bottom", "", ""],
      readouts: ["On screen"],
      steps: [
        { cells: ["home", "", ""], lit: [0], values: ["home"], note: "Open the home page. It goes on the pile." },
        { cells: ["home", "shop", ""], lit: [1], values: ["shop"], note: "Open the shop page. It sits on top of home." },
        { cells: ["home", "shop", "shoe"], lit: [2], values: ["shoe"], note: "Open a shoe page. It's now on top." },
        { cells: ["home", "shop", ""], lit: [1], values: ["shop"], note: "Back: take off the top. The newest page leaves first." },
        { cells: ["home", "", ""], lit: [0], values: ["home"], note: "Back again. You're where you started." },
      ],
    },
    {
      kind: "cells",
      caption: "A queue: three people at a window",
      cells: ["", "", ""],
      cellLabels: ["front", "", ""],
      readouts: ["Served"],
      steps: [
        { cells: ["Asha", "", ""], lit: [0], values: ["nobody"], note: "Asha arrives." },
        { cells: ["Asha", "Ravi", "Meena"], lit: [1, 2], values: ["nobody"], note: "Ravi, then Meena, join at the back." },
        { cells: ["Ravi", "Meena", ""], lit: [0], values: ["Asha"], note: "Serve the front. Asha came first and leaves first." },
        { cells: ["Meena", "", ""], lit: [0], values: ["Ravi"], note: "Then Ravi." },
        { cells: ["", "", ""], values: ["Meena"], note: "Then Meena. The queue is empty." },
      ],
    },
    {
      kind: "code",
      heading: "Both in one program",
      code: "back-and-line",
      output: "shop\nRavi",
      notes: [
        { part: "top and front", text: "[cpp] `pop` hands nothing back, so read `top` or `front` first if you want the item." },
        { part: "push and pop", text: "[java] These work at one end, which makes a stack. `add` and `remove` make a queue. Don't mix the pairs on one `ArrayDeque`." },
        { part: "deque", text: "[python] Brought in with the `import` line. It's pronounced \"deck\"." },
        { part: "Cost", text: "All these calls are O(1) on average." },
      ],
    },
    {
      kind: "text",
      heading: "What a stack is good at",
      body: `Think about brackets, as in \`([])\`. The bracket opened last has to be closed first. That is last in, first out, so a stack fits: put each opening bracket on it. When a closing bracket comes, the one on top must be its partner.

A queue suits anything that must be fair about waiting: take the one at the front, and put anything new at the back.`,
    },
    {
      kind: "check",
      question: "You add 1, 2, 3 in that order to an empty queue, remove one, then add 4. What is at the front?",
      options: ["4", "2", "3"],
      answer: 1,
      why: "A queue removes the oldest, which is 1. The front is now 2, and 4 joins at the back. 4 would be on top if this were a stack.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Looking at or taking from an empty one. Check it isn't empty first.",
        "[python] Using `pop(0)` on a list as a queue. It works, but everything shifts each time. Use `deque`.",
        "Trying to read the middle. If you need that, you want a list.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Use a stack to print the word `stack` backwards.",
      hint: "Put each letter on the stack. Then take letters off until it's empty, adding each to a new string.",
      code: "stack-reverse",
      output: "kcats",
    },
  ],
  practice: [{ title: "Valid Parentheses", href: "https://leetcode.com/problems/valid-parentheses/", note: "The last bracket opened must be the first one closed." }],
};
