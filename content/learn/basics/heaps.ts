import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "heaps",
  title: "Always the smallest first",
  summary: "Keep taking the smallest, or the biggest, from a group that keeps changing.",
  blocks: [
    {
      kind: "text",
      heading: "The next delivery",
      body: `A food stall always delivers the order that needs the least travel time next. New orders keep coming in while the rider is out.

You could sort the whole list again after every new order. That repeats a lot of work. What you need is a tool that always has the smallest one ready, even while things are being added.

That tool is a **heap**. You put values in, in any order. When you take one out, you get the smallest (or the biggest, if you set it up that way). A heap doesn't keep everything sorted. It keeps just enough order to know which comes next, and that is why it is quick.

[cpp] Yours is called \`priority_queue\`, part of the STL. It gives the **biggest** first unless you ask otherwise.

[java] Yours is called \`PriorityQueue\`, one of the Collections. It gives the **smallest** first unless you ask otherwise.

[python] The tools come in a box called \`heapq\`. They work on an ordinary list and give the **smallest** first.`,
    },
    {
      kind: "words",
      heading: "What a heap can do",
      items: [
        { word: "Smallest first", meaning: "[cpp] `priority_queue<int, vector<int>, greater<int>> h;` Needs `<queue>`, `<vector>` and `<functional>`." },
        { word: "Smallest first", meaning: "[java] `PriorityQueue<Integer> h = new PriorityQueue<>();` Needs `import java.util.PriorityQueue;`." },
        { word: "Smallest first", meaning: "[python] `h = []` An ordinary list, used only through `heapq`. Needs `import heapq`." },
        { word: "Biggest first", meaning: "[cpp] `priority_queue<int> h;` Needs `<queue>`." },
        { word: "Biggest first", meaning: "[java] `new PriorityQueue<>(Collections.reverseOrder())` Needs `import java.util.Collections;`." },
        { word: "Biggest first", meaning: "[python] Store each value with a minus sign, and put the minus back when you read it." },
        { word: "Add", meaning: "[cpp] `h.push(5);`" },
        { word: "Add", meaning: "[java] `h.add(5);`" },
        { word: "Add", meaning: "[python] `heapq.heappush(h, 5)`" },
        { word: "Look at the next", meaning: "[cpp] `h.top()`" },
        { word: "Look at the next", meaning: "[java] `h.peek()`" },
        { word: "Look at the next", meaning: "[python] `h[0]`" },
        { word: "Take the next out", meaning: "[cpp] `h.pop();` It gives nothing back, so read `top` first." },
        { word: "Take the next out", meaning: "[java] `h.poll()` It also hands you the value." },
        { word: "Take the next out", meaning: "[python] `heapq.heappop(h)` It also hands you the value." },
        { word: "How many", meaning: "[cpp, java] `h.size()`" },
        { word: "How many", meaning: "[python] `len(h)`" },
      ],
    },
    {
      kind: "cells",
      caption: "Which delivery goes next (times in minutes)",
      cells: ["", "", "", ""],
      cellLabels: ["", "", "", ""],
      readouts: ["Smallest", "Sent out"],
      steps: [
        { cells: ["30", "", "", ""], lit: [0], values: ["30", "-"], note: "An order 30 minutes away arrives." },
        { cells: ["30", "12", "", ""], lit: [1], values: ["12", "-"], note: "12 arrives, and it is now the next one." },
        { cells: ["30", "12", "45", "20"], lit: [2, 3], values: ["12", "-"], note: "45 and 20 arrive. 12 is still the smallest." },
        { cells: ["30", "", "45", "20"], values: ["20", "12"], note: "Take out the next: 12 leaves. Now 20 is the smallest." },
        { cells: ["30", "8", "45", "20"], lit: [1], values: ["8", "12"], note: "A new order, 8 minutes away, jumps ahead of everyone." },
        { cells: ["30", "", "45", "20"], values: ["20", "8"], note: "8 goes out. The boxes show who is waiting, not how the heap arranges them inside." },
      ],
    },
    {
      kind: "code",
      heading: "Both kinds side by side",
      code: "smallest-first",
      output: "12 45\n20 30",
      notes: [
        { part: "greater<int>", text: "[cpp] Turns the heap round, so the smallest is on top. The `vector<int>` before it is where the heap keeps its values." },
        { part: "reverseOrder", text: "[java] Turns the heap round, so the biggest is on top." },
        { part: "-time", text: "[python] The smallest of the negative numbers is the biggest of the real ones." },
        { part: "Cost", text: "Adding or taking out is O(log n). Looking at the next one is O(1)." },
        { part: "Pairs", text: "[cpp] A heap of `pair<int, string>` orders by the first value, then the second." },
        { part: "Pairs", text: "[python] A heap of tuples like `(12, \"Asha\")` orders by the first value, then the second." },
      ],
    },
    {
      kind: "code",
      heading: "Your own rule, with ties",
      intro: "A clinic sees the most urgent patient first. When two are equally urgent, the name earlier in the alphabet goes first.",
      code: "urgent-first",
      output: "Meena\nAsha\nRavi",
      notes: [
        { part: "later", text: "[cpp] Answers: must `a` come out **after** `b`? That is the reverse of a rule for `sort`. So lower urgency is later, and on a tie the later name is later." },
        { part: "decltype(&later)", text: "[cpp] Tells the heap what kind of rule it gets. `line(later)` hands the rule over." },
        { part: "Main::compare", text: "[java] Gives the heap your rule. It works as it does for `sort`: below 0 means `a` comes out first." },
        { part: "(-urgency, name)", text: "[python] `heapq` takes no rule. Instead, push a tuple in the order you want compared. The minus sign makes high urgency come out first. Equal first parts are settled by the name." },
        { part: "Until empty", text: "The loop takes one out at a time until none are left." },
      ],
    },
    {
      kind: "text",
      heading: "When to reach for it",
      body: `Look for words like "the next smallest", "the three largest" or "the most urgent", in a group that grows or shrinks as you go.

For the three largest of a million scores, you don't even need all of them in the heap. Keep a **smallest-first** heap of the best three so far. Add each score, and when the heap has four, take one out. The one that leaves is the smallest, which can't be in the top three. What stays at the end is your answer.`,
    },
    {
      kind: "check",
      question: "A smallest-first heap gets 6, 2 and 9. You take one out, then add 4. What does taking out give you now?",
      options: ["4", "6", "9"],
      answer: 0,
      why: "The first take removed 2. That leaves 6 and 9, and then 4 joins. The smallest of 6, 9 and 4 is 4. Arriving late doesn't matter in a heap. In a queue you would have got 2, the one that had waited longest.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Looking at an empty heap. Check the size first.",
        "[java, python] Printing or looping over a heap and expecting sorted order. Only taking out one at a time gives the order.",
        "[cpp] Forgetting that the plain `priority_queue` gives the biggest first.",
        "[java] Forgetting that the plain `PriorityQueue` gives the smallest first.",
        "[python] Using `append` on a heap. Add only with `heappush`, or `h[0]` may no longer be the smallest.",
        "Using a heap when all the values are there from the start and you want them all in order. Sorting is simpler.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "From the scores 41, 18, 77, 25 and 56, print the three highest, biggest first, using a heap.",
      hint: "Make a biggest-first heap, add every score, then take out three.",
      code: "top-three",
      output: "77\n56\n41",
    },
  ],
};
