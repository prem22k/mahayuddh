import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro: "Some things branch: each item can lead to more than one next item, like a family tree. This lesson shows how to answer a question about the whole thing by asking a smaller question again and again.",
    blocks: [
      {
        kind: "text",
        heading: "A family tree",
        body: `Grandmother Lata has two children, Anil and Bina. Anil has two children, Cyra and Dev. Dev has one child, Esha. Bina has one child, Femi.

Drawn on paper, Lata is at the top, with a line down to each child, and more lines below them.

**How many generations are in this family, counting Lata's as the first?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Put your finger on Lata and trace down to someone with no children, counting people. Then start again at Lata and trace to another one. Keep going until you have tried them all, and keep the biggest count.

In a small family this is fine. In a big one you count Lata and the people near the top over and over, and it is easy to lose track of which lines you have done.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Let each person answer one small question: **how many generations are there from me down?**

If you have no children, the answer is 1: only you. If you have children, ask each of them the same question, take the bigger answer, and add 1 for yourself.

Nobody needs to see the whole family. Each person only talks to their own children, and the top person's answer is the answer you wanted. Press Next to hear the answers come in.`,
      },
      {
        kind: "graph",
        caption: "Each person answers: how many generations from me down?",
        nodes: [
          { id: "l", label: "Lata", x: 50, y: 0 },
          { id: "a", label: "Anil", x: 26, y: 20 },
          { id: "c", label: "Cyra", x: 12, y: 40 },
          { id: "d", label: "Dev", x: 38, y: 40 },
          { id: "e", label: "Esha", x: 30, y: 60 },
          { id: "b", label: "Bina", x: 74, y: 20 },
          { id: "f", label: "Femi", x: 88, y: 40 },
        ],
        edges: [["l", "a"], ["l", "b"], ["a", "c"], ["a", "d"], ["d", "e"], ["b", "f"]],
        readouts: ["Person", "Their answer"],
        steps: [
          {
            values: ["Lata", "not yet known"],
            lit: ["l"],
            note: "We ask Lata. Lata can't answer until Anil and Bina have answered, so the question travels down.",
          },
          {
            lit: ["c"],
            done: [],
            tags: { c: "1" },
            values: ["Cyra", "1"],
            note: "Cyra has no children. Both sides count as 0, so the answer is 1 + 0 = 1.",
          },
          {
            lit: ["e"],
            done: ["c"],
            tags: { c: "1", e: "1" },
            values: ["Esha", "1"],
            note: "Esha has no children. Both sides count as 0, so the answer is 1 + 0 = 1.",
          },
          {
            lit: ["d"],
            done: ["c", "e"],
            tags: { c: "1", e: "1", d: "2" },
            values: ["Dev", "2"],
            note: "Dev has one child, who said 1. The empty side is 0. Answer: 1 + 1 = 2.",
            path: ["d-e"],
          },
          {
            lit: ["a"],
            done: ["c", "e", "d"],
            tags: { c: "1", e: "1", d: "2", a: "3" },
            values: ["Anil", "3"],
            note: "Anil hears 1 from Cyra and 2 from Dev. Takes the bigger and adds 1: 3.",
            path: ["a-c", "a-d"],
          },
          {
            lit: ["f"],
            done: ["c", "e", "d", "a"],
            tags: { c: "1", e: "1", d: "2", a: "3", f: "1" },
            values: ["Femi", "1"],
            note: "Femi has no children. Both sides count as 0, so the answer is 1 + 0 = 1.",
          },
          {
            lit: ["b"],
            done: ["c", "e", "d", "a", "f"],
            tags: { c: "1", e: "1", d: "2", a: "3", f: "1", b: "2" },
            values: ["Bina", "2"],
            note: "Bina has one child, who said 1. The empty side is 0. Answer: 1 + 1 = 2.",
            path: ["b-f"],
          },
          {
            lit: ["l"],
            done: ["c", "e", "d", "a", "f", "b"],
            tags: { c: "1", e: "1", d: "2", a: "3", f: "1", b: "2", l: "4" },
            values: ["Lata", "4"],
            note: "Lata hears 3 from Anil and 2 from Bina. Takes the bigger and adds 1: 4. That is the answer for the whole family.",
            path: ["l-a", "l-b"],
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          {
            word: "Tree",
            meaning: "Items joined like a family tree: one at the top, lines going down, and no line that leads back up into a circle.",
          },
          { word: "Node", meaning: "One item in the tree. Here, one person." },
          {
            word: "Root and leaf",
            meaning: "The **root** is the node at the top (Lata). A **leaf** is a node with no children (Cyra, Esha, Femi).",
          },
          {
            word: "Left and right",
            meaning: "In this tree each node has at most two children. The code calls them `left` and `right`.",
          },
          { word: "None", meaning: "The word for \"nobody is there\". C++ writes `nullptr` and Java writes `null`." },
          { word: "Function", meaning: "A named set of steps. You hand it something, and it hands an answer back." },
          {
            word: "Recursion",
            meaning: "A function that uses itself on a smaller piece. Here, asking a child the same question you were asked.",
          },
        ],
      },
      {
        kind: "code",
        heading: "The pattern in code",
        intro: "You give `generations` one person. It hands back how many generations there are from that person down.",
        code: "generations",
        notes: [
          {
            part: "The empty check",
            text: "handles the empty place where a child could be. Nobody is there, so the count is 0. This is where the asking stops.",
          },
          {
            part: "generations(person.left)",
            text: "asks the left child. The function pauses here until that whole side has answered.",
          },
          { part: "generations(person.right)", text: "does the same for the right child." },
          {
            part: "1 + max(left, right)",
            text: "takes the bigger of the two answers (`max` means the bigger one) and counts this person.",
          },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The family question is one of many. Three steps never change. You choose two things.",
        same: [
          "If nobody is there, give the ready answer.",
          "Ask both children the same question.",
          "Put the two answers together with the person in front of you.",
        ],
        decide: ["An empty place answers", "A person answers"],
        rows: [
          {
            question: "How many generations are in the family?",
            picks: ["0", "1 + the bigger of the two answers"],
          },
          { question: "How many people are in the family?", picks: ["0", "1 + both answers added"] },
          {
            question: "Is anyone here called Femi?",
            picks: ["no", "yes if this person is Femi, or either child says yes"],
          },
        ],
      },
      {
        kind: "text",
        heading: "How can a function use itself?",
        body: `It looks like going in circles, but it isn't. Every time, the question goes to someone lower in the family. Sooner or later it reaches an empty place, which answers 0 without asking anyone.

Meanwhile the computer remembers who is still waiting. Lata waits for Anil, who waits for Dev, who waits for Esha. Along that line, answers come back in the opposite order: Esha first, Lata last. Going all the way down one side before trying the next is called **depth first**.`,
      },
      {
        kind: "check",
        question: "Bina's child Femi now has a child of their own. What does `generations` give for Bina?",
        options: ["2", "3", "4"],
        answer: 1,
        why: "The new child answers 1, Femi answers 2, and Bina answers 3. If you said 4, you gave the answer for Lata's family line, but the question to Bina only counts Bina and below.",
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "The things branch like a family tree.",
          "The answer for one node can be worked out from the answers of its children.",
          "It asks something about the whole tree: how tall, how many, is some value in it.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Leaving out the check for an empty place. The code then asks nobody for their children and crashes.",
          "Adding the two sides together when you want the taller one.",
          "Calling someone with one child a leaf. A leaf has no children at all.",
        ],
      },
    ],
  },
  intermediate: {
    intro: "Every question about a branching tree can be answered with the same three steps. This level shows the steps, the four things you choose, and one choice that catches people out.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **binary tree** is made of nodes, and each node has up to two children, `left` and `right`. The node at the top is the **root**. A node with no children is a **leaf**. A function that calls itself on the children is using **recursion**, and finishing one side before the other is **depth-first search**, or DFS.",
        same: [
          "**Stop.** An empty place has a ready answer.",
          "**Ask.** Call the same function on the left child and on the right child.",
          "**Combine.** Use the node and the two answers to build what this node hands up.",
        ],
        decide: ["Pass down", "Empty place", "Send up", "Answer"],
        rows: [
          {
            question: "How many nodes on the longest way down?",
            picks: ["nothing", "0", "1 + the taller side", "what the root sends up"],
          },
          {
            question: "Does some path from root to leaf add up to a target?",
            picks: ["the amount still needed", "no", "yes if either side says yes", "what the root sends up"],
          },
          {
            question: "How many links on the longest path between two nodes?",
            picks: [
              "nothing",
              "height 0",
              "1 + the taller side",
              "the best left height + right height seen anywhere",
            ],
          },
          {
            question: "How many nodes have nothing bigger above them?",
            picks: [
              "the biggest value above",
              "0",
              "both counts, plus 1 if this node counts",
              "what the root sends up",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "One row in full: longest path",
        body: "Take the tree with root 1, children 2 and 3, and 4 and 5 under 2. **How many links are on the longest path between any two nodes?** A path may go up and then down, but never uses a link twice. This is called the **diameter**.\n\nEvery path has a highest node, where it bends. A side's **height** is the number of nodes on the longest way down it. An empty side has height 0. The path bending at a node has left height + right height links.\n\nThe parent can't use that sum, because a path coming from above can continue down only one side. So each node **records** the sum if it is the best yet, and **returns** 1 + the taller side.",
      },
      {
        kind: "graph",
        caption: "Longest path in the tree 1, 2, 3, 4, 5",
        nodes: [
          { id: "n1", label: "1", x: 50, y: 0 },
          { id: "n2", label: "2", x: 26, y: 20 },
          { id: "n4", label: "4", x: 14, y: 40 },
          { id: "n5", label: "5", x: 38, y: 40 },
          { id: "n3", label: "3", x: 74, y: 20 },
        ],
        edges: [["n1", "n2"], ["n1", "n3"], ["n2", "n4"], ["n2", "n5"]],
        readouts: ["Node", "Best path so far"],
        steps: [
          { values: ["", "0"], note: "No node has answered yet. Children are always handled before their parent." },
          {
            lit: ["n4"],
            done: [],
            tags: { n4: "sends 1" },
            values: ["4", "0"],
            note: "At node 4: left height 0, right height 0. Bending here gives 0 + 0 = 0 links. Send 1 up.",
          },
          {
            lit: ["n5"],
            done: ["n4"],
            tags: { n4: "sends 1", n5: "sends 1" },
            values: ["5", "0"],
            note: "At node 5: left height 0, right height 0. Bending here gives 0 + 0 = 0 links. Send 1 up.",
          },
          {
            lit: ["n2"],
            done: ["n4", "n5"],
            tags: { n4: "sends 1", n5: "sends 1", n2: "sends 2" },
            values: ["2", "2"],
            note: "At node 2: left height 1, right height 1. Bending here gives 1 + 1 = 2 links, a new best. Send 2 up.",
            path: ["n2-n4", "n2-n5"],
          },
          {
            lit: ["n3"],
            done: ["n4", "n5", "n2"],
            tags: { n4: "sends 1", n5: "sends 1", n2: "sends 2", n3: "sends 1" },
            values: ["3", "2"],
            note: "At node 3: left height 0, right height 0. Bending here gives 0 + 0 = 0 links. Send 1 up.",
          },
          {
            lit: ["n1"],
            done: ["n4", "n5", "n2", "n3"],
            tags: { n4: "sends 1", n5: "sends 1", n2: "sends 2", n3: "sends 1", n1: "sends 3" },
            values: ["1", "3"],
            note: "At node 1: left height 2, right height 1. Bending here gives 2 + 1 = 3 links, a new best. Send 3 up.",
            path: ["n1-n2", "n1-n3"],
          },
        ],
      },
      {
        kind: "code",
        heading: "Send up the height, keep the best path",
        intro: "This is **recursion**: `height` calls itself on the two children, and waits for both answers before it goes on. Because it finishes the children first, going deep before going wide, it is called **depth-first search**, or DFS.",
        code: "diameter",
        notes: [
          {
            part: "The empty check",
            text: "is the **base case**, the input small enough to answer at once. It stops the recursion.",
          },
          { part: "best", text: "lives outside `height`, so every node can update it." },
          { part: "left + right", text: "is the path that bends here." },
          { part: "1 + max(left, right)", text: "is the only thing the parent receives." },
        ],
      },
      {
        kind: "check",
        question: "A node gets height 3 from its left side and height 1 from its right. What does it return to its parent?",
        options: ["4", "5", "3"],
        answer: 0,
        why: "It returns 1 + max(3, 1) = 4. The sum 3 + 1 is the path that bends here, which is recorded and not returned.",
      },
      {
        kind: "text",
        heading: "A second row: passing something down",
        body: "**Is there a path from the root to a leaf that adds up to 8**, in the same tree? Now the node needs something from above, so pass down the amount still needed.\n\nAt 1 you still need 8 − 1 = 7 below. At 2 you need 5. At 4 you need 1 more, but 4 is a leaf, so it says no. At 5 you need 0 and 5 is a leaf: yes. That yes travels up through 2 and 1, and node 3 is never visited.\n\nThe check happens at a leaf, not at an empty place. A node with one child has an empty side, and no path ends there.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Pretend both children have already answered. What would you want them to tell you? That is what you send up.",
          "Does a node need to know anything from above it, such as a total or a biggest value? That is what you pass down.",
          "What is true of an empty place? Pick the answer that doesn't disturb the combining step.",
          "Is what the question asks the same as what the parent needs? If not, keep the answer in a variable outside the function.",
        ],
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `Each node is visited once and does a few small actions, so the time is **O(n)**: twice the nodes, about twice the work.

Memory goes on the calls still waiting, one for each node between the root and where you are. That is **O(h)**, where h is the height of the tree. A bushy tree is short. A tree that is one long chain has h equal to n.`,
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Returning the path length to the parent in place of the height.",
          "Mixing up links and nodes. The diameter counts links; the height here counts nodes.",
          "Treating a node with one child as a leaf. A leaf has no children at all.",
          "Calling a separate height function at every node. It walks the same parts again and again. Do both jobs in one visit.",
        ],
      },
    ],
  },
  advanced: {
    intro: "Why trusting the smaller calls is sound, the harder questions in the same four choices, and the new ideas they need.",
    blocks: [
      {
        kind: "text",
        heading: "Why you may trust the calls",
        body: `Suppose the function is right for an empty tree. Suppose also that whenever it is right for both children, the combining step makes it right for the parent. Then it is right for every tree, because you can build any tree from the bottom up, one parent at a time. This style of proof is called **induction**.

So to write one, you check two things only: the empty case, and one node with correct answers from below. You don't follow the calls downward in your head.`,
      },
      {
        kind: "text",
        heading: "Where a shortcut breaks",
        body: `It is tempting to add the two heights at the root and stop. Node 1 below has one child, 2. Under 2 are two branches: 3 then 4, and 5 then 6.

At the root that gives 3 + 0 = 3. But the path 4, 3, 2, 5, 6 has 4 links and never touches the root. Every node has to offer its own bend.`,
      },
      {
        kind: "graph",
        caption: "The longest path does not touch node 1",
        nodes: [
          { id: "n1", label: "1", x: 50, y: 0 },
          { id: "n2", label: "2", x: 50, y: 18 },
          { id: "n3", label: "3", x: 30, y: 36 },
          { id: "n4", label: "4", x: 14, y: 54 },
          { id: "n5", label: "5", x: 70, y: 36 },
          { id: "n6", label: "6", x: 86, y: 54 },
        ],
        edges: [["n1", "n2"], ["n2", "n3"], ["n2", "n5"], ["n3", "n4"], ["n5", "n6"]],
        readouts: ["Node", "Best path so far"],
        steps: [
          { values: ["", "0"], note: "Node 1 has only one child. Watch where the best path is found." },
          {
            lit: ["n4"],
            done: [],
            tags: { n4: "sends 1" },
            values: ["4", "0"],
            note: "At node 4: left height 0, right height 0. Bending here gives 0 + 0 = 0 links. Send 1 up.",
          },
          {
            lit: ["n3"],
            done: ["n4"],
            tags: { n4: "sends 1", n3: "sends 2" },
            values: ["3", "1"],
            note: "At node 3: left height 1, right height 0. Bending here gives 1 + 0 = 1 link, a new best. Send 2 up.",
            path: ["n3-n4"],
          },
          {
            lit: ["n6"],
            done: ["n4", "n3"],
            tags: { n4: "sends 1", n3: "sends 2", n6: "sends 1" },
            values: ["6", "1"],
            note: "At node 6: left height 0, right height 0. Bending here gives 0 + 0 = 0 links. Send 1 up.",
          },
          {
            lit: ["n5"],
            done: ["n4", "n3", "n6"],
            tags: { n4: "sends 1", n3: "sends 2", n6: "sends 1", n5: "sends 2" },
            values: ["5", "1"],
            note: "At node 5: left height 0, right height 1. Bending here gives 0 + 1 = 1 link. Send 2 up.",
            path: ["n5-n6"],
          },
          {
            lit: ["n2"],
            done: ["n4", "n3", "n6", "n5"],
            tags: { n4: "sends 1", n3: "sends 2", n6: "sends 1", n5: "sends 2", n2: "sends 3" },
            values: ["2", "4"],
            note: "At node 2: left height 2, right height 2. Bending here gives 2 + 2 = 4 links, a new best. Send 3 up.",
            path: ["n2-n3", "n2-n5"],
          },
          {
            lit: ["n1"],
            done: ["n4", "n3", "n6", "n5", "n2"],
            tags: { n4: "sends 1", n3: "sends 2", n6: "sends 1", n5: "sends 2", n2: "sends 3", n1: "sends 4" },
            values: ["1", "4"],
            note: "At node 1: left height 3, right height 0. Bending here gives 3 + 0 = 3 links. Send 4 up.",
            path: ["n1-n2"],
          },
        ],
      },
      {
        kind: "code",
        heading: "Passing news down",
        intro: "**Count the good nodes.** A node is good if no node above it, on the way from the root, is bigger. Children can't tell the parent this, because it depends on what is above. So hand the biggest value so far down as an input.",
        code: "good-nodes",
        notes: [
          { part: "The extra input", text: "is a copy for each call, so the left branch can't affect the right." },
          { part: "The first value", text: "is the value at the root itself, so the root always counts." },
        ],
      },
      {
        kind: "code",
        heading: "Where two paths meet",
        intro: "**Lowest common ancestor:** the deepest node that has both p and q at or below it. Each call returns p, q, the meeting node, or nothing.",
        code: "lca",
        notes: [
          {
            part: "Returning early at p or q",
            text: "is safe when both are known to be in the tree. If the other one is below, this node is the answer anyway.",
          },
          { part: "Both sides non-empty", text: "means one target is on each side, so this node is where they meet." },
        ],
      },
      {
        kind: "recipe",
        heading: "Harder questions, same four choices",
        intro: "The three steps stay. What changes is how much each node sends up.",
        same: [
          "Stop at an empty place with a ready answer.",
          "Ask the left child and the right child.",
          "Combine, hand up, and record if this node holds the answer.",
        ],
        decide: ["Pass down", "Empty place", "Send up", "Answer"],
        rows: [
          {
            question: "Is every node's two sides within 1 of each other?",
            picks: [
              "nothing",
              "height 0",
              "the height, or −1 for already broken",
              "yes if the root does not send −1",
            ],
          },
          {
            question: "Most money from houses in a tree, never a parent with its child",
            picks: [
              "nothing",
              "0 and 0",
              "two bests: taking this node, and leaving it",
              "the bigger of the root's two",
            ],
          },
          {
            question: "Biggest total along any path",
            picks: [
              "nothing",
              "0",
              "node + the better side, a side below 0 counted as 0",
              "the best node + both sides seen anywhere",
            ],
          },
          {
            question: "Fewest cameras so that every node is watched",
            picks: ["nothing", "watched", "needs one, has one, or watched", "the count of cameras placed"],
          },
        ],
      },
      {
        kind: "text",
        heading: "Sending up more than one thing",
        body: "Sometimes the parent can't decide with one number. In the house question each node is worth money, and you may not take both a node and its child. So each node sends up two numbers. **Taking** it: its value plus what each child makes when left. **Leaving** it: for each child, the better of that child's two. A leaf worth 3 sends 3 and 0.\n\nWith totals, a side can be worse than nothing. If a child's best total is −4, count that side as 0 and leave it out. Start the best answer at a very low number, because every node may be negative.",
      },
      {
        kind: "text",
        heading: "A state in place of a number",
        body: "A camera watches its own node, its parent and its children. Each node reports one of three states: **needs** one, **has** one, or is **watched**.\n\nIf a child needs one, put a camera here. Otherwise, if a child has one, this node is watched. Otherwise it needs one. An empty place is watched, so leaves ask their parent. That is right because a camera on the parent watches everything a camera on the leaf would, and more. If the root still needs one, add it at the end. On a chain of three nodes, one camera in the middle is enough.",
      },
      {
        kind: "check",
        question: "In the lowest common ancestor code, q might not be in the tree at all. What goes wrong?",
        options: ["It loops forever", "It returns p, as if both had been found", "It crashes on the empty children"],
        answer: 1,
        why: "The call returns p as soon as it sees it and every other branch returns nothing, so p comes out at the top. The code needs to check separately that both exist.",
      },
      {
        kind: "list",
        heading: "When depth first is not the tool",
        items: [
          "**The question is about levels**, such as the values at each depth or the nearest leaf. Visit level by level with a queue.",
          "**The tree keeps smaller values left and larger right.** Compare and go down one side only.",
          "**Very tall trees.** Each waiting call uses memory on the **call stack**. Python stops at about 1,000 nested calls by default, so keep your own stack of nodes for a long chain.",
        ],
      },
    ],
  },
};
