import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "nodes",
  title: "Boxes that point to boxes",
  summary: "Make your own type of box, link boxes into chains and trees, and walk along them.",
  blocks: [
    {
      kind: "text",
      heading: "A treasure hunt",
      body: `In a treasure hunt, each slip of paper has two things: a letter to collect, and where to find the next slip. You don't know where the third slip is until you have read the second.

Data can be built this way. One box holds a value and also says **which box comes next**. Such a box is called a **node**. A chain of them is a **linked list**.

No ready-made type says "a number and a next box", so you describe your own.

[cpp] You describe it with a \`struct\`: a list of the parts every such box has.

[java] You describe it with a \`class\`: a list of the parts every such box has.

[python] You describe it with a \`class\`: a description of what every such box holds.

Each box made from that description is called an **object**.`,
    },
    {
      kind: "words",
      heading: "New words",
      items: [
        { word: "Pointer", meaning: "[cpp] A value that says where a box is. `Node*` means \"a pointer to a Node\"." },
        { word: "Reference", meaning: "[java] A variable such as `Node at` doesn't hold the box. It holds where the box is." },
        { word: "Reference", meaning: "[python] A variable such as `at` doesn't hold the box. It holds where the box is." },
        { word: "Nothing", meaning: "[cpp] `nullptr`: this pointer leads nowhere." },
        { word: "Nothing", meaning: "[java] `null`: this reference leads nowhere." },
        { word: "Nothing", meaning: "[python] `None`: this name leads to no box." },
      ],
    },
    {
      kind: "graph",
      caption: "Linking three boxes, then walking them",
      directed: true,
      nodes: [
        { id: "a", label: "10", x: 20, y: 0 },
        { id: "b", label: "20", x: 50, y: 0 },
        { id: "c", label: "30", x: 80, y: 0 },
      ],
      edges: [
        ["a", "b"],
        ["b", "c"],
      ],
      readouts: ["at is on", "Printed"],
      steps: [
        { links: [], values: ["-", "-"], note: "Three separate boxes. Each one's `next` leads nowhere." },
        { links: [["a", "b"]], values: ["-", "-"], note: "Set the first box's `next` to the second box." },
        { values: ["-", "-"], note: "Set the second box's `next` to the third. Now it is a chain." },
        { lit: ["a"], values: ["10", "10"], note: "Start `at` on the first box and print its value." },
        { lit: ["b"], done: ["a"], path: ["a-b"], values: ["20", "10, 20"], note: "Follow `next`. `at` is now on the second box." },
        { lit: ["c"], done: ["a", "b"], path: ["a-b", "b-c"], values: ["30", "10, 20, 30"], note: "Follow `next` again." },
        { done: ["a", "b", "c"], values: ["nothing", "10, 20, 30"], note: "The last box leads nowhere, so the walk stops." },
      ],
    },
    {
      kind: "code",
      heading: "A chain in code",
      code: "chain",
      output: "10\n20\n30",
      notes: [
        { part: "struct Node", text: "[cpp] Says every `Node` has a number, `value`, and a pointer, `next`. The `;` after the closing bracket is needed." },
        { part: "Node a{10, nullptr}", text: "[cpp] Makes one box with `value` 10 and `next` `nullptr`. The values go in the order the parts are listed." },
        { part: "a.next = &b", text: "[cpp] A dot reaches a part of a box. `&b` means \"where `b` is\"." },
        { part: "at->value", text: "[cpp] When you hold a pointer and not the box, use `->` to reach a part." },
        { part: "static class Node", text: "[java] Says every `Node` has `value` and `next`. The line `Node(int value)` runs when a box is made. `this.value` means this box's own `value`." },
        { part: "new Node(10)", text: "[java] Makes one box. A dot reaches its parts, as in `a.next`. A `next` not yet set is `null`." },
        { part: "__init__", text: "[python] Runs when a box is made. `self` is the box being made, and `self.value` is its own value." },
        { part: "Node(10)", text: "[python] Makes one box. A dot reaches its parts. `is not None` asks whether there is a box." },
        { part: "Cost", text: "Reaching the tenth box means following nine links: O(n). A list jumps straight there. But adding a box at the front of a chain is O(1)." },
      ],
    },
    {
      kind: "graph",
      caption: "A tree: each box has a left and a right",
      directed: true,
      nodes: [
        { id: "top", label: "5", x: 50, y: 0 },
        { id: "three", label: "3", x: 26, y: 20 },
        { id: "eight", label: "8", x: 74, y: 20 },
        { id: "one", label: "1", x: 12, y: 40 },
      ],
      edges: [
        ["top", "three"],
        ["top", "eight"],
        ["three", "one"],
      ],
      readouts: ["Total below and here"],
      steps: [
        { values: ["?"], note: "Give each box two links instead of one and the chain becomes a **tree**. The top box is the **root**." },
        { lit: ["one"], tags: { one: "1" }, values: ["1"], note: "A box with nothing under it totals just itself." },
        { lit: ["three"], done: ["one"], path: ["three-one"], tags: { one: "1", three: "4" }, values: ["3 + 1 = 4"], note: "The 3 adds what came from its left. Its right is empty, which counts 0." },
        { lit: ["eight"], done: ["one", "three"], tags: { one: "1", three: "4", eight: "8" }, values: ["8"], note: "The other side." },
        { lit: ["top"], done: ["one", "three", "eight"], path: ["top-three", "top-eight"], tags: { one: "1", three: "4", eight: "8", top: "17" }, values: ["5 + 4 + 8 = 17"], note: "The root adds both sides." },
      ],
    },
    {
      kind: "code",
      heading: "Adding up a tree",
      intro: "Each side of a tree is a smaller tree, so this is a job for recursion.",
      code: "tree-total",
      output: "17",
      notes: [
        { part: "Base case", text: "No box means a total of 0." },
        { part: "Build from below", text: "The lower boxes are made first, so they exist when the upper ones link to them." },
        { part: "record Tree", text: "[java] A record is a short way to write a class whose parts never change. Read them with `node.value()`." },
      ],
    },
    {
      kind: "check",
      question: "In the chain 10, 20, 30, you set the first box's `next` to the third box. What does walking from the first box print?",
      options: ["10, 20, 30", "10, 30", "30"],
      answer: 1,
      why: "The walk follows only the links. The first box now leads to 30, so 20 is skipped, although the 20 box still leads to 30.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Following `next` without checking that there is a box.",
        "[cpp] Following a `nullptr`. The program usually crashes.",
        "[java] Following a `null`. The program stops with a `NullPointerException`.",
        "[python] Reading `.value` of `None`. The program stops with an `AttributeError`.",
        "Changing a `next` before saving where it led. The rest of the chain is lost.",
        "Moving the only variable that holds the first box. Walk with a second one, like `at`.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Take the chain 10, 20, 30 and put a new box holding 5 in front of it. Print the new first value, then count the boxes and print the count on the same line.",
      hint: "The new box's `next` is the old first box. Then walk and add 1 for each box.",
      code: "new-front",
      output: "5 4",
    },
  ],
  practice: [{ title: "Reverse Linked List", href: "https://leetcode.com/problems/reverse-linked-list/", note: "Turn every link round to point backwards." }],
};
