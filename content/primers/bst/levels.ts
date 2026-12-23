import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro: "If you keep numbers in a tree with one tidy rule, you can find any of them without looking through all the others.",
    blocks: [
      {
        kind: "text",
        heading: "A coat room with a rule",
        body: `Farah looks after coats at a wedding hall. Each coat has a ticket number. The hooks hang in a shape like an upside-down tree: one hook at the top, and below each hook, room for one on the left and one on the right.

Farah follows one rule. A new coat starts at the top. If its number is **smaller** than the coat there, go left. If it is **bigger**, go right. Keep doing that until you reach an empty place, and hang it there.

Coats arrive in this order: 50, 30, 70, 20, 40, 60, 80. A guest hands over ticket 60. **Where is that coat?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Check the hooks one by one until you see 60. With seven coats that is at most seven looks. With a thousand coats it could be a thousand, and the guest is still waiting.

It also wastes the rule. Farah hung every coat by comparing numbers, and this way never uses that.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Walk the same way the coat did when it was hung. At each hook, compare.

60 is bigger than 50, so it went right. Nothing on the left side can be 60, so you never look there. One comparison removes a whole side.

Press Next and watch how many hooks are still possible.`,
      },
      {
        kind: "graph",
        caption: "Looking for ticket 60",
        nodes: [
          { id: "n50", label: "50", x: 50, y: 0 },
          { id: "n30", label: "30", x: 26, y: 20 },
          { id: "n20", label: "20", x: 14.0, y: 40 },
          { id: "n40", label: "40", x: 38.0, y: 40 },
          { id: "n70", label: "70", x: 74, y: 20 },
          { id: "n60", label: "60", x: 62.0, y: 40 },
          { id: "n80", label: "80", x: 86.0, y: 40 },
        ],
        edges: [["n50", "n30"], ["n50", "n70"], ["n30", "n20"], ["n30", "n40"], ["n70", "n60"], ["n70", "n80"]],
        readouts: ["Looking for", "Hooks still possible"],
        steps: [
          { values: ["60", "7"], note: "Seven coats are on the hooks. You want ticket 60. Start at the top hook." },
          {
            lit: ["n50"],
            values: ["60", "3"],
            note: "60 is bigger than 50, so go right. The left side of this hook can't hold 60.",
          },
          {
            lit: ["n70"],
            values: ["60", "1"],
            note: "60 is smaller than 70, so go left. The right side of this hook can't hold 60.",
            path: ["n50-n70"],
          },
          {
            lit: ["n60"],
            path: ["n50-n70", "n70-n60"],
            values: ["60", "1"],
            note: "This hook holds 60. Found it, after looking at three coats.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          {
            word: "Node",
            meaning: "One hook with its coat. It holds a value (the ticket number) and two links, to the hook below on the `left` and on the `right`.",
          },
          { word: "Tree", meaning: "Nodes joined downward from one top node, called the **root**." },
          {
            word: "Binary search tree",
            meaning: "A tree that keeps Farah's rule everywhere: smaller values to the left, bigger to the right. Often written BST.",
          },
          { word: "Branch", meaning: "A node together with everything hanging below it." },
          { word: "None", meaning: "The word for \"no node here\". C++ writes `nullptr` and Java writes `null`." },
          { word: "Loop", meaning: "A way to repeat the same steps for as long as something stays true." },
          { word: "Function", meaning: "A named set of steps. You hand it something, and it **returns** (hands back) an answer." },
        ],
      },
      {
        kind: "code",
        heading: "The coat search in code",
        intro: "You give the function the top node and the number on the ticket. It answers yes (`True`) or no (`False`).",
        code: "find-ticket",
        notes: [
          { part: "The while line", text: "keeps going while there is a hook to look at." },
          { part: "number == node.value", text: "means the two numbers are the same, so you found the coat." },
          { part: "node = node.left", text: "steps down to the left. Everything on the right is forgotten." },
          { part: "else", text: "covers the only case left: the number is bigger, so step right." },
          {
            part: "The last return",
            text: "happens when you step into an empty place. If the coat existed, it would have been there.",
          },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "Finding a coat is one question. Others use the same three steps with different choices.",
        same: [
          "Start at the top hook.",
          "Compare the numbers to choose a side. Never look down the other side.",
          "Stop when you have your answer or reach an empty place.",
        ],
        decide: ["Which way", "When to stop"],
        rows: [
          {
            question: "Where is coat 60?",
            picks: ["smaller goes left, bigger goes right", "at 60, or at an empty place"],
          },
          {
            question: "Where should a new coat 65 hang?",
            picks: ["smaller goes left, bigger goes right", "at the empty place: hang it there"],
          },
          {
            question: "Which is the smallest ticket?",
            picks: ["always left", "when there is nothing more on the left"],
          },
        ],
      },
      {
        kind: "check",
        question: "Using the same hooks, you look for ticket 45. Which coats do you look at before you know it is not there?",
        options: ["50, 30, 40", "50, 30, 20, 40", "All seven"],
        answer: 0,
        why: "45 is smaller than 50 (go left), bigger than 30 (go right), bigger than 40 (go right, which is empty). 20 is on the smaller side of 30, so it is never looked at.",
      },
      {
        kind: "text",
        heading: "When is it quick?",
        body: `When the tree is bushy, each step leaves about half the coats. A million coats then need about 20 looks.

But if coats arrive as 10, 20, 30, 40, each one hangs to the right of the last. The tree is one long chain, and you are back to checking them one by one.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It says the tree is a binary search tree.",
          "It asks you to find or add a value.",
          "It asks about order, such as the smallest, the next bigger one, or all values between two numbers.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Thinking the rule is only about a node and the two directly below it. It covers the whole branch on each side.",
          "Looking down both sides when searching. The comparison has already told you which side.",
          "Forgetting to stop at an empty place when the number is not there.",
        ],
      },
    ],
  },
  intermediate: {
    intro: "In a binary search tree every comparison tells you where to look. This level shows the steps that never change, the four things you choose, and the check people most often get wrong.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **binary tree** has nodes with a value and up to two children, `left` and `right`. It is a **binary search tree** when, at every node, **all** values in the left branch are smaller and **all** values in the right branch are larger. A **branch** is a node with everything below it. Visiting the left branch, then the node, then the right branch is called **in-order**, and it lists the values from smallest to largest.",
        same: [
          "Start at the root.",
          "Use the rule, smaller on the left and bigger on the right, to decide which side can matter.",
          "Go only there, and stop at an empty place.",
        ],
        decide: ["Go", "Carry", "At a node", "Answer"],
        rows: [
          {
            question: "Is a value in the tree?",
            picks: ["one side", "nothing", "compare the value", "yes when equal, no at an empty place"],
          },
          {
            question: "Does the whole tree obey the rule?",
            picks: [
              "both sides",
              "a lowest and highest allowed value",
              "is the value strictly between them?",
              "yes if no node fails",
            ],
          },
          {
            question: "Add up the values from 35 to 65",
            picks: [
              "only sides that can hold such values",
              "the two ends of the range",
              "add the value if it is inside",
              "the total",
            ],
          },
          {
            question: "The kth smallest value",
            picks: [
              "in sorted order",
              "how many are still to count",
              "count down by 1",
              "the value where the count ends",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "One row in full: checking the rule",
        body: "The root is 8, with 4 and 12 under it. Under 4 are 2 and 6, and under 6 are 5 and 9. Under 12 are 10 and 14. **Is this a binary search tree?**\n\nLooking only at a node and its parent is not enough. So tell each node what it is allowed to be.\n\nThe root may be anything. Step left from 8, and everything from there must be below 8. Step right from 4, and everything from there must be above 4, and still below 8. Each step moves one limit and keeps the other.",
      },
      {
        kind: "graph",
        caption: "Checking a tree with one value in the wrong place",
        nodes: [
          { id: "n8", label: "8", x: 50, y: 0 },
          { id: "n4", label: "4", x: 26, y: 20 },
          { id: "n2", label: "2", x: 12, y: 40 },
          { id: "n6", label: "6", x: 38, y: 40 },
          { id: "n5", label: "5", x: 30, y: 60 },
          { id: "n9", label: "9", x: 46, y: 60 },
          { id: "n12", label: "12", x: 74, y: 20 },
          { id: "n10", label: "10", x: 62, y: 40 },
          { id: "n14", label: "14", x: 88, y: 40 },
        ],
        edges: [
          ["n8", "n4"],
          ["n8", "n12"],
          ["n4", "n2"],
          ["n4", "n6"],
          ["n6", "n5"],
          ["n6", "n9"],
          ["n12", "n10"],
          ["n12", "n14"],
        ],
        readouts: ["Node checked", "Still valid?"],
        steps: [
          { values: ["", "not yet broken"], note: "The root may be any number, so it starts with no limits." },
          { lit: ["n8"], done: [], tags: { n8: "-∞ to ∞" }, values: ["8", "yes"], note: "8 has no limits, so it passes." },
          {
            lit: ["n4"],
            done: ["n8"],
            tags: { n4: "-∞ to 8" },
            values: ["4", "yes"],
            note: "4 must be below 8. It is.",
          },
          {
            lit: ["n2"],
            done: ["n8", "n4"],
            tags: { n2: "-∞ to 4" },
            values: ["2", "yes"],
            note: "2 must be below 4. It is.",
          },
          {
            lit: ["n6"],
            done: ["n8", "n4", "n2"],
            tags: { n6: "4 to 8" },
            values: ["6", "yes"],
            note: "6 must be between 4 and 8. It is.",
          },
          {
            lit: ["n5"],
            done: ["n8", "n4", "n2", "n6"],
            tags: { n5: "4 to 6" },
            values: ["5", "yes"],
            note: "5 must be between 4 and 6. It is.",
          },
          {
            lit: ["n9"],
            done: ["n8", "n4", "n2", "n6", "n5"],
            tags: { n9: "6 to 8" },
            values: ["9", "no"],
            note: "9 must be between 6 and 8. It is not. 9 is bigger than its parent 6, which looks fine, but it sits left of 8. Every waiting call now passes False up, and 12 is never looked at.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Carry the limits down",
        intro: "`check` calls itself on each child with new limits. A function calling itself is **recursion**. It stops at an empty child, and each caller waits for the answer from below.",
        code: "validate",
        notes: [
          { part: "Empty child", text: "says an empty branch breaks no rule." },
          { part: "node.val <= lo", text: "rejects equal values too. In this question they are not allowed." },
          { part: "check(node.left, lo, node.val)", text: "gives the left child a new upper limit." },
          { part: "and", text: "[python] stops at the first `False`, so the rest is not checked." },
          { part: "&&", text: "[cpp, java] stops at the first `false`, so the rest is not checked." },
        ],
      },
      {
        kind: "check",
        question: "In a valid tree you go from the root 20 left to 10, then right. What is the whole range that node must be in?",
        options: ["Above 10", "Between 10 and 20", "Below 20"],
        answer: 1,
        why: "Going left at 20 set the upper limit to 20. Going right at 10 set the lower limit to 10. Keeping only the newest limit forgets the older one.",
      },
      {
        kind: "text",
        heading: "A second row: adding up a range",
        body: "Take the tree with 50 at the top, 30 and 70 under it, then 20, 40, 60 and 80. **What do the values from 35 to 65 add up to?**\n\n50 is inside, so add it and look both ways. 30 is below 35, so its whole left branch is too: skip 20 and go right to 40, which counts. 70 is above 65, so skip 80 and go left to 60, which counts. The total is 50 + 40 + 60 = 150.\n\nThe steps are the same. The rule told you which branches could not matter.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Does it promise a binary search tree? If not, the comparisons tell you nothing.",
          "Is it about one value or one place? Then walk one path.",
          "Is it about order, such as smallest, next or kth? Then visit in sorted order.",
          "Does it need every node, or a whole range? Visit both sides, but skip a branch the rule says can't matter.",
          "Does the shape change? Let each call return the root of its branch and attach it again.",
        ],
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `Validating looks at every node once: **O(n)**, so twice the nodes is about twice the work.

Searching or adding walks one path down, which costs **O(h)**, where h is the height of the tree. A balanced tree has a height near log n: about 20 for a million nodes. A chain has a height of n.`,
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Comparing a node only with its parent.",
          "Using the largest and smallest `int` as starting limits. A node may hold exactly that number. Use a wider type, or no limit at all.",
          "Quoting O(log n). Without a promise that the tree is balanced, say O(h).",
        ],
      },
    ],
  },
  advanced: {
    intro: "Why the limits catch every broken tree, how to stop early and change the shape safely, and the two ideas behind the hardest questions.",
    blocks: [
      {
        kind: "text",
        heading: "Why parent checks fail",
        body: `Take root 10, with children 5 and 15, and put 6 and 20 under 15. Every child is on the correct side of its parent: 6 is below 15, 20 is above it.

But 6 sits in the right branch of 10, where everything must exceed 10. A search for 6 would go left at 10 and never find it.

The limits catch this because each one records a turn taken higher up. A node is valid exactly when it is on the correct side of **every** ancestor, and only the tightest limit on each side matters.`,
      },
      {
        kind: "text",
        heading: "Sorted order, one value at a time",
        body: `In-order means left branch, node, right branch. In a search tree that lists the values from smallest to largest.

To stop early, keep your own **stack**, a pile where you add and remove only at the top. Go left as far as possible, piling up nodes. The top one is the next smallest. After taking it, do the same in its right branch.`,
      },
      {
        kind: "graph",
        caption: "Finding the 3rd smallest value",
        nodes: [
          { id: "n5", label: "5", x: 50, y: 0 },
          { id: "n3", label: "3", x: 30, y: 20 },
          { id: "n2", label: "2", x: 18, y: 40 },
          { id: "n1", label: "1", x: 10, y: 60 },
          { id: "n4", label: "4", x: 44, y: 40 },
          { id: "n6", label: "6", x: 74, y: 20 },
        ],
        edges: [["n5", "n3"], ["n5", "n6"], ["n3", "n2"], ["n3", "n4"], ["n2", "n1"]],
        readouts: ["Stack, top last", "Still to count"],
        steps: [
          {
            lit: ["n5", "n3", "n2", "n1"],
            done: [],
            values: ["5 3 2 1", "3"],
            path: ["n5-n3", "n3-n2", "n2-n1"],
            note: "Go left as far as you can, stacking 5, 3, 2, 1 on the way.",
          },
          { lit: ["n1"], done: [], values: ["5 3 2", "2"], note: "Take 1 off the top. It is number 1 in sorted order." },
          {
            lit: ["n2"],
            done: ["n1"],
            values: ["5 3", "1"],
            note: "Take 2 off the top. It is number 2 in sorted order.",
          },
          {
            lit: ["n3"],
            done: ["n1", "n2"],
            values: ["5", "0"],
            note: "Take 3 off the top. It is number 3 in sorted order. That is the third smallest, so stop. 5 and 6 are never taken.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Stop early in sorted order",
        code: "kth-smallest",
        notes: [
          { part: "Inner loop", text: "slides to the smallest value not yet taken." },
          { part: "Counting down", text: "counts each value as it leaves the stack." },
          { part: "Cost", text: "is O(h + k), because you go down once and then take only k values." },
        ],
      },
      {
        kind: "code",
        heading: "Change the shape: hand the branch back",
        intro: "A leaf, or a node with one child, is removed by putting the child in its place. A node with two children can't be lifted out. Copy in the **successor**, the smallest value of its right branch, then delete that value down there.",
        code: "delete-node",
        notes: [
          { part: "root.left = ...", text: "reattaches whatever the call returns. Without it the change is lost." },
          {
            part: "Why the successor",
            text: "is bigger than everything on the left, and no bigger than anything on the right, so the rule still holds.",
          },
        ],
      },
      {
        kind: "recipe",
        heading: "Harder questions, same four choices",
        intro: "The last one gives you a plain tree and asks you to find the parts that obey the rule.",
        same: [
          "Start at the root.",
          "Use the rule to choose sides, or check it where it is not promised.",
          "Stop at empty places.",
        ],
        decide: ["Go", "Carry", "At a node", "Answer"],
        rows: [
          {
            question: "Drop every value outside a range",
            picks: [
              "one side if the node is outside, else both",
              "the two ends of the range",
              "return the node, or what survives below it",
              "the new root",
            ],
          },
          {
            question: "Hand out the values one at a time",
            picks: [
              "in sorted order, paused between calls",
              "a stack of nodes",
              "take the top, then stack its right branch's left edge",
              "the value taken",
            ],
          },
          {
            question: "Two values were swapped: put them back",
            picks: [
              "in sorted order",
              "the previous node",
              "is the previous value bigger?",
              "swap the two values found",
            ],
          },
          {
            question: "Biggest total of any branch that obeys the rule",
            picks: ["both sides first", "nothing", "use four facts from each child", "the best total seen"],
          },
        ],
      },
      {
        kind: "text",
        heading: "Finding two swapped values",
        body: "Read a good tree in order and the values only go up. Swap two and you see a drop. In 1, 2, 3, 4, 5, swapping 2 and 4 gives 1, 4, 3, 2, 5. There are two drops: 4 to 3, and 3 to 2. The wrong values are the **bigger** one of the first drop, 4, and the **smaller** one of the last drop, 2.\n\nIf the swapped values were next to each other, such as 1, 3, 2, 4, there is one drop and both come from it.",
      },
      {
        kind: "text",
        heading: "Reports from below",
        body: "When nothing promises the rule, a node must ask its children first. Each branch reports four things: does it obey the rule, its smallest value, its largest, and its total.\n\nThe node's branch obeys the rule when both children's do, the left largest is below the node, and the right smallest is above it. An empty branch obeys, with total 0, smallest infinity and largest minus infinity, so both comparisons pass.",
      },
      {
        kind: "check",
        question: "You delete a node that has two children. What can you say about its successor, the node you copy from?",
        options: ["It is always a leaf", "It never has a left child", "It is always the right child itself"],
        answer: 1,
        why: "The successor is found by going left until you can't, so it has no left child. It may still have a right child, so it need not be a leaf. That is why deleting it is the easy case.",
      },
      {
        kind: "list",
        heading: "When another tool is better",
        items: [
          "**Your numbers are already in a sorted array** and don't change. Binary search the array.",
          "**Values keep arriving and leaving in your own program.** Use an ordered set that balances itself, such as `TreeSet` in Java or `std::set` in C++.",
          "**You only ever need the smallest.** A heap is made for that.",
          "**The tree has no order rule.** Comparing tells you nothing, so you must visit both sides.",
        ],
      },
    ],
  },
};
