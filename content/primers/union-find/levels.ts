import type { Lesson, LessonLevel } from "../types.ts";

const friendNodes = [
  { id: "a", label: "Asha", x: 40, y: 0 },
  { id: "b", label: "Ben", x: 12, y: 22 },
  { id: "c", label: "Chen", x: 40, y: 22 },
  { id: "d", label: "Dev", x: 40, y: 44 },
  { id: "e", label: "Esha", x: 72, y: 22 },
  { id: "f", label: "Farid", x: 72, y: 44 },
];

const cableNodes = [
  { id: "1", x: 40, y: 0 },
  { id: "2", x: 12, y: 22 },
  { id: "3", x: 38, y: 22 },
  { id: "4", x: 56, y: 44 },
  { id: "5", x: 74, y: 22 },
  { id: "6", x: 88, y: 44 },
];

const chainNodes = [
  { id: "1", x: 16, y: 16 },
  { id: "2", x: 50, y: 0 },
  { id: "3", x: 30, y: 40 },
  { id: "4", x: 70, y: 40 },
  { id: "5", x: 84, y: 16 },
];

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Groups that keep merging: friend circles, teams, computers joined by cables. This lesson shows a quick way to ask whether two of them are in the same group.",
    blocks: [
      {
        kind: "text",
        heading: "First week at college",
        body: `Six new students arrive: Asha, Ben, Chen, Dev, Esha and Farid. At first nobody knows anybody.

Then friendships happen, one at a time: Asha and Ben, Chen and Dev, Ben and Dev, Esha and Farid. Friends of friends count as the same circle.

After each friendship, someone may ask: **are these two in the same circle, and how many circles are there?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Keep the list of friendships. For every question, start at one student and follow friend after friend until you either meet the other one or run out.

With six students that is quick. With a million students and a question after every new friendship, you would walk the same friendships over and over.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Give each circle one **leader**. Every student remembers only one person above them. A leader remembers themselves.

To find your leader, ask the person above you, then the person above them, until you reach someone who points at themselves. Two students are in the same circle exactly when they reach the same leader.

To join two circles, do not tell everyone. **Only one leader changes:** that leader now remembers the other leader. Everyone below comes along for free.

In the picture, an arrow goes from a student to the person above them. A student with no arrow out is a leader.`,
      },
      {
        kind: "graph",
        caption: "Six students joining circles",
        directed: true,
        nodes: friendNodes,
        edges: [],
        readouts: ["New friends", "Circles"],
        steps: [
          { values: ["none", "6"], note: "Everyone is their own leader. Six circles." },
          { lit: ["a", "b"], links: [["b", "a"]], path: ["b-a"], values: ["Asha, Ben", "5"], note: "Two leaders meet. Ben now points to Asha." },
          { lit: ["c", "d"], links: [["b", "a"], ["d", "c"]], path: ["d-c"], values: ["Chen, Dev", "4"], note: "Dev now points to Chen." },
          {
            lit: ["b", "d"],
            links: [["b", "a"], ["d", "c"], ["c", "a"]],
            path: ["c-a"],
            values: ["Ben, Dev", "3"],
            note: "Ben's leader is Asha. Dev's leader is Chen. So Chen points to Asha. Dev does not change.",
          },
          {
            lit: ["e", "f"],
            links: [["b", "a"], ["d", "c"], ["c", "a"], ["f", "e"]],
            path: ["f-e"],
            values: ["Esha, Farid", "2"],
            note: "Farid now points to Esha. Two circles are left.",
          },
          {
            lit: ["d", "a"],
            links: [["b", "a"], ["d", "c"], ["c", "a"], ["f", "e"]],
            path: ["d-c", "c-a"],
            values: ["question", "2"],
            note: "Are Dev and Asha together? Dev goes to Chen, then Asha. Same leader, so yes.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          { word: "Union-find", meaning: "The name of this method. **Find** means look up a leader. **Union** means join two circles." },
          { word: "List", meaning: "Things written in order." },
          { word: "Map", meaning: "A two-column table. You look up a name and get what is written beside it." },
          { word: "Function", meaning: "A named set of steps you can use again, like `leader`." },
          { word: "Loop", meaning: "A way to repeat steps, once for each item, or for as long as something stays true." },
        ],
      },
      {
        kind: "code",
        heading: "Counting circles in code",
        intro: "`above` is a map from each student to the person above them.",
        code: "friend-circles",
        notes: [
          { part: "Filling the map", text: "points every student at themselves." },
          { part: "leader", text: "walks upward until it reaches someone who points at themselves." },
          { part: "The if", text: "asks if these are two different circles, so there is something to join." },
          { part: "Lowering circles", text: "happens only on a real join. Two circles became one." },
        ],
      },
      {
        kind: "check",
        question: "After the four friendships, Asha and Chen become friends. How many circles are there now?",
        options: ["1", "2", "3"],
        answer: 1,
        why: "Asha and Chen already have the same leader, so nothing is joined and the count stays 2. Saying 1 means counting a friendship inside one circle as a join.",
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "Many questions work like the friend circles. Three steps never change, and you choose three things.",
        same: [
          "Everyone starts alone, as their own leader.",
          "To join two, find both leaders. If they differ, one leader now points to the other.",
          "Read your answer from the leaders.",
        ],
        decide: ["Who is in the groups", "What joins two", "What you answer"],
        rows: [
          { question: "How many friend circles are there at college?", picks: ["the students", "a new friendship", "the number of leaders left"] },
          { question: "Which new phone wire joins two houses that could already call each other?", picks: ["the houses", "each wire, in the order laid", "the first wire whose two ends have the same leader"] },
          { question: "Can you get from one island to another by the bridges?", picks: ["the islands", "each bridge", "yes if both have the same leader"] },
        ],
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "Things get connected one pair at a time.",
          "It asks whether two things are connected, or how many groups there are.",
          "It does not ask for the route between them.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Changing what the student points to in place of what their leader points to. That leaves the rest of their circle behind.",
          "Comparing the people directly above two students. Compare their leaders.",
          "Lowering the circle count when the two were already together.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The steps that stay the same, the three things you choose for each question, and two small improvements that keep every lookup short.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Every union-find question follows the same steps. What differs is the items, which pairs you join, and what you read at the end.",
        same: [
          "**Start.** Every item is its own parent.",
          "**Find.** For a pair, walk up from each one to its root.",
          "**Unite.** If the roots differ, hang the smaller group under the bigger one.",
          "**Read** the answer from the groups.",
        ],
        decide: ["Items", "Join", "Answer"],
        rows: [
          { question: "Which cable is the first one not needed?", picks: ["computers", "each cable, in order", "the first pair that already shares a root"] },
          { question: "How many cables must move to connect everything?", picks: ["computers", "each cable", "groups − 1, or -1 if fewer than n − 1 cables"] },
          { question: "Can all the == and != statements be true?", picks: ["letters", "every == pair first", "no != pair shares a root"] },
          { question: "Which accounts belong to one person?", picks: ["email addresses, numbered", "the emails of one account", "the emails under each root"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `Six computers are numbered 1 to 6. Cables are added in this order: [1,2], [3,4], [2,4], [5,6], [4,6], [1,5].

**Which is the first cable that joins two computers that could already reach each other?** It closes a loop, so it is not needed.`,
      },
      {
        kind: "text",
        heading: "Groups as trees",
        body: `Keep a row of numbers called \`parent\`. \`parent[x]\` is the item above x. A **root** is its own parent, and it names the group.

**find(x)** walks up to the root. **unite(a, b)** finds both roots and hangs one under the other. If both roots are the same, it returns false. In our question that false marks the answer.

Two improvements:

**Union by size:** hang the smaller group under the bigger one, so paths stay short.

**Path compression:** after walking up, point everyone you passed straight at the root.`,
      },
      {
        kind: "graph",
        caption: "Each arrow points to a parent",
        directed: true,
        nodes: cableNodes,
        edges: [],
        readouts: ["Cable", "Result"],
        steps: [
          { links: [["2", "1"]], lit: ["1", "2"], path: ["2-1"], values: ["1,2", "joined"], note: "Both groups have size 1. 2 goes under 1." },
          { links: [["2", "1"], ["4", "3"]], lit: ["3", "4"], path: ["4-3"], values: ["3,4", "joined"], note: "4 goes under 3." },
          { links: [["2", "1"], ["4", "3"], ["3", "1"]], lit: ["2", "4"], path: ["3-1"], values: ["2,4", "joined"], note: "The roots are 1 and 3, both with 2 members. Root 3 goes under 1." },
          { links: [["2", "1"], ["4", "3"], ["3", "1"], ["6", "5"]], lit: ["5", "6"], path: ["6-5"], values: ["5,6", "joined"], note: "6 goes under 5." },
          {
            links: [["2", "1"], ["4", "1"], ["3", "1"], ["6", "5"], ["5", "1"]],
            lit: ["4", "6"],
            path: ["4-1", "5-1"],
            values: ["4,6", "joined"],
            note: "find(4) walks 4, 3, 1, then points 4 straight at 1. Root 5 (size 2) goes under 1 (size 4).",
          },
          {
            links: [["2", "1"], ["4", "1"], ["3", "1"], ["6", "5"], ["5", "1"]],
            lit: ["1", "5"],
            path: ["5-1"],
            values: ["1,5", "false"],
            note: "find(1) is 1 and find(5) is 1. Already connected, so [1,5] is the answer.",
          },
        ],
      },
      {
        kind: "code",
        heading: "find and unite",
        code: "redundant",
        notes: [
          { part: "find", text: "calls itself on the parent, then stores the root it gets back. That is path compression." },
          { part: "size", text: "is only meaningful at a root." },
          { part: "ra, rb", text: "are roots. You always re-point a root, never a or b themselves." },
          { part: "The extra 1", text: "in the size is there because computers are numbered from 1." },
        ],
      },
      {
        kind: "check",
        question: "parent[2] is 1 and parent[4] is 3 and parent[3] is 1. Are 2 and 4 in the same group?",
        options: ["No, their parents differ", "Yes, both reach root 1", "Only after another cable"],
        answer: 1,
        why: "Compare roots, not parents. 2 reaches 1 in one step and 4 reaches 1 through 3.",
      },
      {
        kind: "text",
        heading: "How fast is it?",
        body: `With both improvements, each find or unite takes a tiny, almost fixed number of steps on average, however many items you have. You will see it written **O(α(n))**. The α function grows so slowly that it stays at 4 or below for any real input.

Memory is two numbers per item, **O(n)**. A full graph search for every cable would cost far more.`,
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: `**How many cables must move so all 6 computers are connected?** The cables are [1,2], [1,3], [2,3], [1,4], [2,4].

First count the cables. Six computers need at least 5, and we have 5, so it can be done. Start with 6 groups. [1,2], [1,3] and [1,4] each join two groups, leaving 3. [2,3] and [2,4] find the same root twice, so those two cables are spare.

The groups are {1,2,3,4}, {5} and {6}. Joining 3 groups takes 2 moves, and there are 2 spare cables to do it with. Same find and unite, a different thing read at the end.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Does it only ask what is connected, with links being added and never removed? If it wants a route or a distance, use another pattern.",
          "Name the items. If they are words or emails, give each a number, or use a map as `parent`.",
          "Say when two items belong together. It may be indirect: a stone links its row with its column.",
          "Ask whether the order of joining matters: cheapest first, or all the equal pairs before any check.",
          "Decide what to read: a failed join, the group count, the members, or whether two share a root.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Writing `parent[a] = b`. It tears a away from its group. Point root to root.",
          "Counting groups by counting different parent values. Count the roots.",
          "Using this when the question wants the route or the distance. It only knows the groups.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "What goes wrong without the two improvements, how union-find builds a cheapest network, and the facts it cannot handle in the order they arrive.",
    blocks: [
      {
        kind: "text",
        heading: "The chain that ruins it",
        body: `Join groups carelessly, always hanging the first computer's root under the second's: (1,2), (2,3), (3,4), (4,5). You get one long chain, and find(1) takes 4 steps. With n items it can take n − 1.

With **union by size**, a node gets one step deeper only when its group goes under one at least as big, so its group at least doubles. A group can double only about log n times, so no path is longer than that.`,
      },
      {
        kind: "graph",
        caption: "Same joins, three shapes",
        directed: true,
        nodes: chainNodes,
        edges: [],
        readouts: ["Rule", "find(1) steps"],
        steps: [
          {
            links: [["1", "2"], ["2", "3"]],
            path: ["1-2", "2-3"],
            lit: ["1"],
            values: ["none", "2"],
            note: "After joining (1,2) and (2,3), 1 is already two steps from its root.",
          },
          {
            links: [["1", "2"], ["2", "3"], ["3", "4"], ["4", "5"]],
            path: ["1-2", "2-3", "3-4", "4-5"],
            lit: ["1"],
            values: ["none", "4"],
            note: "Careless joining builds a chain. Finding the root of 1 walks every link.",
          },
          {
            links: [["1", "5"], ["2", "5"], ["3", "5"], ["4", "5"]],
            path: ["1-5"],
            lit: ["1"],
            values: ["squeeze", "1"],
            note: "Path compression: one find on the chain points all of 1, 2, 3 and 4 at root 5.",
          },
          {
            links: [["2", "1"], ["3", "1"], ["4", "1"], ["5", "1"]],
            lit: ["1"],
            values: ["by size", "0"],
            note: "Union by size never builds the chain: each single item goes under the bigger group. Here 1 stays the root.",
          },
        ],
      },
      {
        kind: "text",
        heading: "The cheapest network",
        body: `**Connect all towns with the least total cable.** Sort every possible link by cost. Take a link only if unite returns true, because a link inside one group would make a loop. This is **Kruskal's method**.

It is safe because the cheapest link leaving a group can always be part of a best answer: if a best answer skips it, adding it makes a loop, and you can drop another link on that loop that leaves the group. The total does not rise.`,
      },
      {
        kind: "graph",
        caption: "Kruskal on five towns",
        nodes: [
          { id: "A", x: 12, y: 0 },
          { id: "B", x: 42, y: 0 },
          { id: "C", x: 26, y: 26 },
          { id: "D", x: 58, y: 26 },
          { id: "E", x: 88, y: 8 },
        ],
        edges: [["A", "B", "1"], ["B", "C", "2"], ["A", "C", "3"], ["C", "D", "4"], ["D", "E", "5"], ["B", "E", "6"]],
        readouts: ["Link", "Total"],
        steps: [
          { lit: ["A", "B"], path: ["A-B"], values: ["A-B take", "1"], note: "Cheapest first: A and B." },
          { lit: ["B", "C"], path: ["A-B", "B-C"], values: ["B-C take", "3"], note: "B and C are in different groups." },
          { lit: ["A", "C"], path: ["A-B", "B-C"], values: ["A-C skip", "3"], note: "A and C are already joined through B. Taking it would make a loop." },
          { lit: ["C", "D"], path: ["A-B", "B-C", "C-D"], values: ["C-D take", "7"], note: "D joins the group." },
          { lit: ["D", "E"], path: ["A-B", "B-C", "C-D", "D-E"], values: ["D-E take", "12"], note: "Four links for five towns, so stop. B-E is never looked at." },
        ],
      },
      {
        kind: "code",
        heading: "Sort, then unite",
        intro: "Here the towns are points on a grid and a link costs the sideways distance plus the up and down distance.",
        code: "kruskal",
        notes: [
          { part: "edges.sort()", text: "dominates the time: O(E log E)." },
          { part: "used == n - 1", text: "stops early once everything is connected." },
        ],
      },
      {
        kind: "text",
        heading: "Order of facts matters",
        body: `Check these: \`a!=b\`, \`b==c\`, \`c==a\`. Testing each line as it arrives, the first one passes because a and b are still apart. The next two then join them, and the broken rule goes unnoticed.

So make two passes: unite every \`==\` first, then test every \`!=\`.

Union-find also **cannot undo a join** cheaply. If links are removed over time, see whether you can read the events backwards, so that each removal becomes an addition.`,
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        intro: "The find and unite code does not change. The new work is choosing the order, or keeping a second set of groups.",
        same: ["Start with every item alone.", "Join pairs in the order you chose.", "Check the groups at the right moment."],
        decide: ["Items", "Join", "Answer"],
        rows: [
          { question: "When can you first swim from one corner to the other as water rises?", picks: ["grid squares", "lowest squares first, to open neighbours", "the height when both corners share a root"] },
          { question: "How many links can go while two people can still reach everything?", picks: ["nodes, in two sets of groups", "shared links first, then each person's own", "the links that joined nothing"] },
          { question: "For many queries: is there a path using only links shorter than a limit?", picks: ["nodes", "links shorter than the limit, smallest limit first", "whether the two query nodes share a root"] },
        ],
      },
      {
        kind: "text",
        heading: "Choosing the order",
        body: `**Water rising.** A square opens when the water reaches its height. Sort the squares by height, open one at a time, and join it to its open neighbours. The first moment the two corners share a root is the earliest time.

**Limits.** Links 0 to 1, 1 to 2 and 2 to 3 have lengths 2, 4 and 6. You are asked about nodes 0 and 2 with limit 5, and nodes 0 and 3 with limit 3. Answer limit 3 first: only the length 2 link is in, so no. Then limit 5: add the length 4 link, so yes. Nothing is ever removed. Put each answer back in its query's original place.

**Two people.** Keep two \`parent\` rows. A shared link serves both, so use shared links first. With shared 1 to 2, Alice's own 1 to 2 and 2 to 3, and Bob's own 2 to 3, only Alice's 1 to 2 joins nothing. One link can go. If either person ends with more than one group, the task is impossible.`,
      },
      {
        kind: "check",
        question: "Cables are only ever cut, and after each cut you must say if two computers are still connected. All cuts are known in advance. What works?",
        options: [
          "Union-find, deleting the parent pointer of each cut cable",
          "Union-find on the events in reverse order",
          "Union by size handles cuts automatically",
        ],
        answer: 1,
        why: "A parent pointer is not a cable, so deleting it splits the wrong things. Start from the final network and add cables back in reverse.",
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**A fixed graph, counted once:** one graph search is as fast and shorter to write.",
          "**Fewest steps between two nodes:** use breadth-first search.",
          "**Arrows that matter:** union-find ignores direction. Use topological sort.",
        ],
      },
    ],
  },
};
