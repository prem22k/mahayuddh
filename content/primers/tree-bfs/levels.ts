import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro: "Some questions about a family tree or a chain of command go row by row: who is one step below the top, then two steps below, and so on. This lesson shows how to visit them in that order.",
    blocks: [
      {
        kind: "text",
        heading: "The school phone chain",
        body: `School is closed because of heavy rain. The head teacher, Rao, phones two people, Sana and Tom. Each of them phones the people on their own list, who phone the people on theirs.

Sana phones Uma and Vik. Tom phones Wen. Uma phones Xia.

Calls in the same **round** happen at about the same time. **Who hears the news in each round?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `To find round 2, start at Rao and look at everyone one call away. To find round 3, start at Rao again and follow every path two calls deep. For round 4, start at Rao once more.

The top of the chain gets walked through again for every round, and the longer the chain, the more you repeat.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Keep two lists. One is **this round**: people whose turn it is now. The other is **next round**: people who have been phoned and are waiting.

Take the people in this round one at a time. Write down everyone they phone in the next-round list. When this round is used up, the next-round list becomes this round.

Nobody is visited twice, and the two lists keep the rounds from mixing. Press Next and watch names move.`,
      },
      {
        kind: "graph",
        caption: "The school phone chain, one call list at a time",
        nodes: [
          { id: "r", label: "Rao", x: 50, y: 0 },
          { id: "s", label: "Sana", x: 26, y: 20 },
          { id: "u", label: "Uma", x: 14, y: 40 },
          { id: "x", label: "Xia", x: 14, y: 60 },
          { id: "v", label: "Vik", x: 38, y: 40 },
          { id: "t", label: "Tom", x: 74, y: 20 },
          { id: "w", label: "Wen", x: 74, y: 40 },
        ],
        edges: [["r", "s"], ["r", "t"], ["s", "u"], ["s", "v"], ["u", "x"], ["t", "w"]],
        readouts: ["Still to call", "Next round", "Rounds done"],
        steps: [
          { lit: [], values: ["Rao", "nobody", "0"], note: "Only Rao has the news. Rao is the whole first round." },
          {
            lit: ["r"],
            done: [],
            values: ["nobody", "Sana, Tom", "1"],
            note: "Rao phones Sana and Tom. Round 1 is finished. Those waiting for next round now take their turn.",
            path: ["r-s", "r-t"],
          },
          {
            lit: ["s"],
            done: ["r"],
            values: ["Tom", "Uma, Vik", "1"],
            note: "Sana phones Uma and Vik. ",
            path: ["s-u", "s-v"],
          },
          {
            lit: ["t"],
            done: ["r", "s"],
            values: ["nobody", "Uma, Vik, Wen", "2"],
            note: "Tom phones Wen. Round 2 is finished. Those waiting for next round now take their turn.",
            path: ["t-w"],
          },
          {
            lit: ["u"],
            done: ["r", "s", "t"],
            values: ["Vik, Wen", "Xia", "2"],
            note: "Uma phones Xia. ",
            path: ["u-x"],
          },
          { lit: ["v"], done: ["r", "s", "t", "u"], values: ["Wen", "Xia", "2"], note: "Vik has nobody to phone. " },
          {
            lit: ["w"],
            done: ["r", "s", "t", "u", "v"],
            values: ["nobody", "Xia", "3"],
            note: "Wen has nobody to phone. Round 3 is finished. Those waiting for next round now take their turn.",
          },
          {
            lit: ["x"],
            done: ["r", "s", "t", "u", "v", "w"],
            values: ["nobody", "nobody", "4"],
            note: "Xia has nobody to phone. Round 4 is finished. Nobody is left, so we stop.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          {
            word: "Tree",
            meaning: "Items joined like this phone chain: one at the top, lines going down, and no line that comes back round.",
          },
          { word: "Node", meaning: "One item in the tree. Here, one person." },
          { word: "Root", meaning: "The node at the top: Rao. The nodes a node points down to are its **children**." },
          { word: "Level", meaning: "All the nodes the same number of steps below the root. One round of calls." },
          { word: "List", meaning: "Items written in order. You can add to the end." },
          {
            word: "Loop",
            meaning: "A way to repeat the same steps, once for each item, or for as long as something stays true.",
          },
          { word: "Breadth first", meaning: "Finishing one whole level before starting the next. Breadth means width." },
        ],
      },
      {
        kind: "code",
        heading: "The phone chain in code",
        intro: "Each person has a name and a list called `calls` with the people they phone.",
        code: "call-rounds",
        notes: [
          { part: "This round", text: "[cpp, java] `thisRound` starts with one person, the first caller." },
          { part: "This round", text: "[python] `this_round` starts with one person, the first caller." },
          { part: "The outer loop", text: "keeps going as long as somebody is in the round." },
          { part: "names", text: "and the list for the next round start empty every time, so rounds never mix." },
          {
            part: "The inner loop",
            text: "takes each person in turn, writes down their name, and adds the people they phone to the next round.",
          },
          {
            part: "The last line of the loop",
            text: "makes the next round the current one. If nobody was added, the list is empty and the outer loop stops.",
          },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "Many questions are the phone chain in a new coat. Three steps never change. You choose two things.",
        same: [
          "Start with the top person as this round.",
          "Take each person in this round, and put the people they phone in the next round.",
          "When the round is used up, move to the next one.",
        ],
        decide: ["For each person", "When a round ends"],
        rows: [
          {
            question: "Who hears the news in each round?",
            picks: ["write down the name", "keep the names as one group"],
          },
          {
            question: "How many people are in the busiest round?",
            picks: ["count 1", "keep the bigger count"],
          },
          {
            question: "In which round is the first person with nobody to phone?",
            picks: ["ask if their list is empty", "add 1 to the round number; stop at the first yes"],
          },
        ],
      },
      {
        kind: "check",
        question: "Wen now phones a new person, Yusuf. In which round does Yusuf hear?",
        options: ["Round 3", "Round 4", "Round 5"],
        answer: 1,
        why: "Rao is round 1, Tom round 2, Wen round 3, so Yusuf is round 4, along with Xia. Yusuf is added to the next-round list while round 3 is being worked through. Being added does not mean being in the current round.",
      },
      {
        kind: "text",
        heading: "Why go row by row?",
        body: "Because the rows come out nearest first. If you want the person closest to Rao who has nobody to phone, the first such person you meet is the answer, and you can stop. Here that is Vik, in round 3, before anyone looks at Xia.",
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It mentions levels, rows or rounds.",
          "It asks for the nearest or the shallowest thing.",
          "It wants answers from top to bottom, and left to right inside a row.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Adding newly phoned people to the round you are working through. The rounds then run together.",
          "Forgetting that there may be nobody at all. Check for an empty tree before you start.",
          "Trying to add an empty place where a child is missing. Only add people who exist.",
        ],
      },
    ],
  },
  intermediate: {
    intro: "One queue and one saved number answer almost any question about the levels of a tree. This level shows the three steps that never change and the four things you choose.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **binary tree** is made of nodes, each with up to two **children**, `left` and `right`. The top node is the **root**, and a node with no children is a **leaf**. A **level** is all the nodes the same number of steps below the root. A **queue** is a line: you join at the back and leave from the front. Visiting a tree level by level with it is **breadth-first search**, or BFS.",
        same: [
          "Put the starting node in the queue.",
          "**Count the queue.** That many nodes make up one level.",
          "Take that many from the front, adding each one's children to the back.",
        ],
        decide: ["Goes in the queue", "Each node", "After a level", "Stop"],
        rows: [
          {
            question: "List the values level by level",
            picks: ["the node", "add its value to this level's list", "save the list", "when the queue is empty"],
          },
          {
            question: "The average of each level",
            picks: ["the node", "add its value to a total", "save total ÷ the count", "when the queue is empty"],
          },
          {
            question: "What you see from the right side",
            picks: ["the node", "if it is the last of the count, save it", "nothing", "when the queue is empty"],
          },
          {
            question: "How deep is the nearest leaf?",
            picks: ["the node", "ask if it has no children", "add 1 to the depth, which starts at 1", "at the first leaf"],
          },
        ],
      },
      {
        kind: "text",
        heading: "One row in full: list by level",
        body: "The root is 3. Its children are 9 and 20, and 20 has children 15 and 7. **Return the values level by level: [[3], [9, 20], [15, 7]].**\n\nPut the root in the queue. Children always join behind everyone already waiting, so all of one level leaves before any of the next.\n\nTo know where a level ends, count the queue **before** you start taking. At that moment it holds one whole level and nothing else.",
      },
      {
        kind: "graph",
        caption: "Level order on the tree 3, 9, 20, 15, 7",
        nodes: [
          { id: "a", label: "3", x: 38, y: 0 },
          { id: "b", label: "9", x: 18, y: 20 },
          { id: "c", label: "20", x: 62, y: 20 },
          { id: "d", label: "15", x: 48, y: 40 },
          { id: "e", label: "7", x: 80, y: 40 },
        ],
        edges: [["a", "b"], ["a", "c"], ["c", "d"], ["c", "e"]],
        readouts: ["Queue", "Levels"],
        steps: [
          { values: ["3", "[]"], note: "The queue starts with the root." },
          {
            lit: ["a"],
            done: [],
            values: ["9 20", "[[3]]"],
            note: "Count 1 in the queue: that is this level. Take 3 from the front. Add 9 and 20 to the back. Level finished.",
            path: ["a-b", "a-c"],
          },
          {
            lit: ["b"],
            done: ["a"],
            values: ["20", "[[3],[9]]"],
            note: "Count 2 in the queue: that is this level. Take 9 from the front. It has no children.",
          },
          {
            lit: ["c"],
            done: ["a", "b"],
            values: ["15 7", "[[3],[9,20]]"],
            note: "Take 20 from the front. Add 15 and 7 to the back. Level finished.",
            path: ["c-d", "c-e"],
          },
          {
            lit: ["d"],
            done: ["a", "b", "c"],
            values: ["7", "[[3],[9,20],[15]]"],
            note: "Count 2 in the queue: that is this level. Take 15 from the front. It has no children.",
          },
          {
            lit: ["e"],
            done: ["a", "b", "c", "d"],
            values: ["empty", "[[3],[9,20],[15,7]]"],
            note: "Take 7 from the front. It has no children. Level finished. The queue is empty, so stop.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Count, then take that many",
        code: "level-order",
        notes: [
          { part: "The outer loop", text: "one pass of this loop handles one level." },
          {
            part: "The inner loop count",
            text: "is the queue's size, read once, before any child is added.",
          },
          { part: "Adding children", text: "only real ones. An empty child is skipped." },
          { part: "Saving the level", text: "saves the finished level." },
        ],
      },
      {
        kind: "check",
        question: "The queue holds 9 and 20. You save size = 2, then take 9 and take 20, which adds 15 and 7. How many nodes does this pass take?",
        options: ["2", "3", "4"],
        answer: 0,
        why: "The size was saved as 2. 15 and 7 are in the queue now, but they belong to the next pass. If your loop re-reads the size each time, it swallows them too.",
      },
      {
        kind: "text",
        heading: "A second row: the average of each level",
        body: "Same tree, same three steps. **What is the average of each level?** In place of a list, keep a total that starts at 0 for every level.\n\nThe count is 1 and the total is 3, so the average is 3. Next the count is 2: the total is 9 + 20 = 29, and 29 ÷ 2 = 14.5. Last, 15 + 7 = 22, and 22 ÷ 2 = 11.\n\nThe number you counted does two jobs: it says where the level ends, and it is what you divide by.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Is it about levels, or about the nearest of something? If it is about whole branches, such as heights, use recursion.",
          "Do you need to know anything about a node besides its value, such as its parent or its place? Put that in the queue with it.",
          "What do you do with each node as you take it?",
          "What must be fresh at the start of a level, and what do you save at the end?",
          "Can you stop early?",
        ],
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `Each node joins the queue once and leaves once, so the time is **O(n)**: twice the nodes, about twice the work.

The queue holds about a level or two at a time, so memory is **O(w)**, where w is the widest level. In a full tree the bottom level has about half of all the nodes.`,
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Using a plain Python list and `pop(0)` as the queue. Every removal shifts the whole list. Use `deque`.",
          "Forgetting the empty tree. Return an empty answer straight away.",
          "Calling a node with one child a leaf. It is not.",
        ],
      },
    ],
  },
  advanced: {
    intro: "Why the order comes out right, a tempting change that breaks it, and the harder questions that carry more in the queue or spread in every direction.",
    blocks: [
      {
        kind: "text",
        heading: "Why levels never mix",
        body: `Claim: at any moment the queue holds some nodes of depth d, followed by some of depth d + 1, and nothing else.

It is true at the start, with only the root. Taking a node of depth d from the front adds only depth d + 1 nodes at the back, so it stays true. When the last depth d node leaves, the queue is all depth d + 1, the next level.

So every node is taken after all shallower ones. The first node with a property that you take is a shallowest one.`,
      },
      {
        kind: "text",
        heading: "Where a clever change breaks it",
        body: `For zigzag you want level two read right to left. It is tempting to add the right child first when the flag is set.

But the level being read was queued one step earlier. Changing how children join only affects the level **after** this one. On the tree 1 to 7 it gives [1], [2, 3], [5, 4, 7, 6] in place of [1], [3, 2], [4, 5, 6, 7].`,
      },
      {
        kind: "graph",
        caption: "A wrong zigzag: changing the order children join",
        nodes: [
          { id: "n1", label: "1", x: 50, y: 0 },
          { id: "n2", label: "2", x: 26, y: 20 },
          { id: "n4", label: "4", x: 12, y: 40 },
          { id: "n5", label: "5", x: 38, y: 40 },
          { id: "n3", label: "3", x: 74, y: 20 },
          { id: "n6", label: "6", x: 62, y: 40 },
          { id: "n7", label: "7", x: 88, y: 40 },
        ],
        edges: [["n1", "n2"], ["n1", "n3"], ["n2", "n4"], ["n2", "n5"], ["n3", "n6"], ["n3", "n7"]],
        readouts: ["Queue", "This level"],
        steps: [
          {
            lit: ["n1"],
            done: [],
            path: ["n1-n2", "n1-n3"],
            values: ["2 3", "1"],
            note: "Take 1. Level one is read left to right, so add 2 then 3.",
          },
          {
            lit: ["n2"],
            done: ["n1"],
            path: ["n2-n5", "n2-n4"],
            values: ["3 5 4", "2"],
            note: "Take 2. This level reads right to left, so add the right child first: 5 then 4.",
          },
          {
            lit: ["n3"],
            done: ["n1", "n2"],
            path: ["n3-n7", "n3-n6"],
            values: ["5 4 7 6", "2 3"],
            note: "Take 3. This level reads right to left, so add the right child first: 7 then 6.",
          },
          {
            lit: ["n2", "n3"],
            done: ["n1"],
            values: ["5 4 7 6", "2 3"],
            note: "Level two should read 3, 2, but it came out 2, 3. Changing the order of the children does nothing to the level being read now. It scrambles the next one.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Turn the finished level",
        intro: "Leave the queue alone. Reverse only what you save.",
        code: "zigzag",
        notes: [
          { part: "Children", text: "always join left first, so every level arrives in the same order." },
          { part: "The flag", text: "flips once per level, not once per node." },
        ],
      },
      {
        kind: "graph",
        caption: "Finding the nearest leaf",
        nodes: [
          { id: "a", label: "1", x: 50, y: 0 },
          { id: "b", label: "2", x: 26, y: 20 },
          { id: "d", label: "4", x: 14, y: 40 },
          { id: "e", label: "5", x: 26, y: 60 },
          { id: "c", label: "3", x: 74, y: 20 },
        ],
        edges: [["a", "b"], ["a", "c"], ["b", "d"], ["d", "e"]],
        readouts: ["Queue", "Depth"],
        steps: [
          { values: ["1", "0"], note: "Start with the root in the queue." },
          {
            lit: ["a"],
            done: [],
            path: ["a-b", "a-c"],
            values: ["2 3", "1"],
            note: "Node 1 at depth 1 is not a leaf. Add its children.",
          },
          {
            lit: ["b"],
            done: ["a"],
            path: ["b-d"],
            values: ["3 4", "2"],
            note: "Node 2 at depth 2 is not a leaf. Add its children.",
          },
          {
            lit: ["c"],
            done: ["a", "b"],
            values: ["4", "2"],
            note: "Node 3 has no children, so it is a leaf at depth 2. Stop here. Nodes 4 and 5 are never processed.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Stop at the first leaf",
        code: "min-depth",
        notes: [
          { part: "Return inside the loop", text: "is safe because of the order proved above." },
          {
            part: "The saving",
            text: "depends on the shape. A nearby leaf can end the search after a few nodes, even under a very deep branch. A tree that is one chain still costs O(n).",
          },
        ],
      },
      {
        kind: "recipe",
        heading: "Harder questions, same four choices",
        intro: "The queue and the count stay. The harder ones change what travels with a node, or which nodes count as next to it.",
        same: [
          "Put the starting node or nodes in the queue.",
          "Count the queue: that is one round.",
          "Take that many, adding what is next to each and not yet seen.",
        ],
        decide: ["Goes in the queue", "Each node", "After a level", "Stop"],
        rows: [
          {
            question: "How wide is the widest level, gaps included?",
            picks: [
              "node and position number",
              "note the first and last position",
              "keep the biggest last − first + 1",
              "when the queue is empty",
            ],
          },
          {
            question: "Read the tree column by column",
            picks: [
              "node, row and column",
              "file (row, value) under its column",
              "nothing",
              "when the queue is empty, then sort",
            ],
          },
          {
            question: "Which nodes are k links from a given node?",
            picks: ["the node", "add unseen children and parent", "count one more round", "after k rounds"],
          },
          {
            question: "How long until a sickness reaches every node?",
            picks: ["the node", "add unseen children and parent", "add 1 minute", "when the queue is empty"],
          },
        ],
      },
      {
        kind: "text",
        heading: "Carry more with each node",
        body: "A level can have gaps, and a queue holds only real nodes. So give every node a place number and queue the pair. The root is 0. The children of place p are at 2p and 2p + 1.\n\nIf the root's left child has only a left child, and its right child only a right child, the bottom two get places 0 and 3. The width is 3 − 0 + 1 = 4, although the level holds two nodes.\n\nColumns work the same way: a left child is one column lower, a right child one higher.",
      },
      {
        kind: "text",
        heading: "Spreading upward too",
        body: "A sickness, or a distance, can travel from a child to its parent, and the tree has no link that way. So first walk the whole tree and write down each node's parent in a table.\n\nThen start the queue at the given node. Next to it are its left child, right child and parent. Keep a **seen** set and add a node only once, or you bounce straight back where you came from. Each pass of the outer loop is now one link further away.",
      },
      {
        kind: "check",
        question: "A node has a left child and no right child. A minimum depth solution takes 1 + the smaller of the two child depths, with an empty child counting 0. What goes wrong?",
        options: ["Nothing", "It returns a depth of 1 for this node, though it is not a leaf", "It counts the left side twice"],
        answer: 1,
        why: "The empty side gives 0 and wins the comparison, as if a path ended there. A path only ends at a leaf. The queue version avoids this because it tests for no children at all.",
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**Heights, diameter, path sums.** The answer is built from whole branches, so recursion is shorter.",
          "**You only need to visit everything, and levels do not matter.** Depth first remembers one path from the root, which usually takes less memory than holding a whole wide level.",
          "**Fewest steps in a graph.** The same queue works, but you must remember visited nodes, because a graph can lead you back to one.",
        ],
      },
    ],
  },
};
