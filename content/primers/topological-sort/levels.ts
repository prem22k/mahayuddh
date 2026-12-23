import type { Lesson, LessonLevel } from "../types.ts";

const clothesNodes = [
  { id: "shirt", label: "Shirt", x: 12, y: 2 },
  { id: "pants", label: "Pants", x: 12, y: 24 },
  { id: "socks", label: "Socks", x: 12, y: 46 },
  { id: "tie", label: "Tie", x: 48, y: 0 },
  { id: "belt", label: "Belt", x: 48, y: 22 },
  { id: "shoes", label: "Shoes", x: 48, y: 46 },
  { id: "coat", label: "Coat", x: 86, y: 10 },
];
const clothesRules = [
  ["shirt", "tie"], ["shirt", "belt"], ["pants", "belt"], ["pants", "shoes"],
  ["socks", "shoes"], ["tie", "coat"], ["belt", "coat"],
];

const courseNodes = [
  { id: "0", x: 12, y: 0 },
  { id: "1", x: 38, y: 0 },
  { id: "2", x: 38, y: 24 },
  { id: "3", x: 64, y: 12 },
  { id: "4", x: 90, y: 24 },
  { id: "5", x: 64, y: 40 },
];
const courseRules = [["0", "1"], ["0", "2"], ["1", "3"], ["2", "3"], ["3", "4"], ["5", "4"]];

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some jobs must be done before others. This lesson shows how to put a whole set of jobs in an order that never breaks a rule, and how to tell when no such order exists.",
    blocks: [
      {
        kind: "text",
        heading: "Getting dressed for a wedding",
        body: `Arjun is getting dressed. Some things must go on before others:

The shirt goes before the tie and before the belt. The pants go before the belt and before the shoes. Socks go before shoes. The tie and the belt both go before the coat.

**In what order can Arjun put on all seven things without breaking a rule?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Try an order, check every rule, and if one is broken, try another order.

Seven things can be arranged in 5,040 different orders. With 20 things there are far too many to try, even for a computer.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Give every item a number: **how many things is it still waiting for?** The belt waits for the shirt and the pants, so its number is 2. The socks wait for nothing, so their number is 0.

Anything with 0 can go on now. Put it on. Then everything that was waiting for it has one thing fewer to wait for, so take 1 off its number. When a number reaches 0, that item is ready.

In the picture, an arrow from A to B means A goes first. The number under a circle is what it is still waiting for.`,
      },
      {
        kind: "graph",
        caption: "Arjun's clothes, one at a time",
        directed: true,
        nodes: clothesNodes,
        edges: clothesRules,
        readouts: ["Ready now", "Put on"],
        steps: [
          {
            tags: { shirt: "0", pants: "0", socks: "0", tie: "1", belt: "2", shoes: "2", coat: "2" },
            values: ["Shirt Pants Socks", "0 of 7"],
            note: "Count the arrows coming into each circle. Three things are waiting for nothing.",
          },
          {
            lit: ["shirt"],
            path: ["shirt-tie", "shirt-belt"],
            tags: { shirt: "0", pants: "0", socks: "0", tie: "0", belt: "1", shoes: "2", coat: "2" },
            values: ["Pants Socks Tie", "1 of 7"],
            note: "Put on the shirt. The tie drops to 0 and is ready. The belt drops to 1.",
          },
          {
            lit: ["pants"],
            done: ["shirt"],
            path: ["pants-belt", "pants-shoes"],
            tags: { shirt: "0", pants: "0", socks: "0", tie: "0", belt: "0", shoes: "1", coat: "2" },
            values: ["Socks Tie Belt", "2 of 7"],
            note: "Put on the pants. The belt is now ready. The shoes still wait for socks.",
          },
          {
            lit: ["socks"],
            done: ["shirt", "pants"],
            path: ["socks-shoes"],
            tags: { shirt: "0", pants: "0", socks: "0", tie: "0", belt: "0", shoes: "0", coat: "2" },
            values: ["Tie Belt Shoes", "3 of 7"],
            note: "Put on the socks. The shoes are ready.",
          },
          {
            lit: ["tie"],
            done: ["shirt", "pants", "socks"],
            path: ["tie-coat"],
            tags: { shirt: "0", pants: "0", socks: "0", tie: "0", belt: "0", shoes: "0", coat: "1" },
            values: ["Belt Shoes", "4 of 7"],
            note: "Put on the tie. The coat drops to 1. It still waits for the belt.",
          },
          {
            lit: ["belt"],
            done: ["shirt", "pants", "socks", "tie"],
            path: ["belt-coat"],
            tags: { shirt: "0", pants: "0", socks: "0", tie: "0", belt: "0", shoes: "0", coat: "0" },
            values: ["Shoes Coat", "5 of 7"],
            note: "Put on the belt. The coat is ready.",
          },
          {
            done: ["shirt", "pants", "socks", "tie", "belt", "shoes", "coat"],
            values: ["nothing", "7 of 7"],
            note: "Shoes, then coat. All seven are on, and no rule was broken.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          { word: "Graph", meaning: "Things joined to other things. Each thing is a **node** and each joining line is an **edge**. It is not a chart." },
          { word: "Directed", meaning: "The edges have arrows, so they go one way only." },
          { word: "Cycle", meaning: "Arrows that lead back to where they started. If the coat had to go on before the shirt, there would be one." },
          { word: "Topological sort", meaning: "The name for this job: put the nodes in a row so every arrow points forwards." },
          { word: "List", meaning: "Things written in order. You can add to the end." },
          { word: "Map", meaning: "A two-column table. You look up a name and get what is written beside it." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each item." },
        ],
      },
      {
        kind: "code",
        heading: "Arjun's method in code",
        intro: "`clothes` is the list of items. Each rule is a pair: the one that goes before, then the one that goes after.",
        code: "dress-order",
        notes: [
          { part: "waits", text: "is the map of numbers. The first rule loop counts how often each item comes second." },
          { part: "order", text: "starts with every item whose number is 0. It is both the answer and the waiting line." },
          { part: "The outer loop", text: "walks along `order`, and also reaches items that are added on the way." },
          { part: "waits drops by 1", text: "for each item that was waiting for the current one. At 0 it joins the end." },
          { part: "The last line", text: "gives back an empty list when some items never became ready." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "Dressing is one question. Three steps never change, and you choose two things.",
        same: [
          "Count, for each item, how many things it is still waiting for.",
          "Do any item with 0.",
          "Take 1 off every item that was waiting for it, and repeat.",
        ],
        decide: ["An arrow means", "What you want"],
        rows: [
          { question: "In what order can Arjun get dressed?", picks: ["this goes on first", "an order"] },
          { question: "Can every school subject be taken, if some need others first?", picks: ["this subject comes first", "yes or no"] },
          { question: "Which dishes can be cooked, if some sauces must be made first?", picks: ["this is needed for that", "the dishes that reach 0"] },
        ],
      },
      {
        kind: "check",
        question: "Add one rule: the coat goes before the shirt. What happens?",
        options: [
          "The coat goes on first",
          "No order exists: some numbers never reach 0",
          "Only the coat is left out",
        ],
        answer: 1,
        why: "The shirt waits for the coat, the coat waits for the tie, and the tie waits for the shirt. They wait for each other for ever. That also blocks the belt.",
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It has rules like \"do this before that\" or \"this needs that\".",
          "It asks for an order that works.",
          "Or it asks whether everything can be finished at all.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Drawing the arrow backwards. The arrow starts at the thing that goes first.",
          "Starting with only one ready item. Start with every item that has 0.",
          "Forgetting to check that everything made it into the order.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The course schedule question: given pairs of courses and what each needs first, return an order to take them in. The counting idea stays the same, with a queue and a list of followers for each course.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Every question here has \"before\" rules. Draw each rule as an arrow, giving a **directed graph**. A node's **indegree** is the number of arrows coming into it. A **queue** is a waiting line served from the front.",
        same: [
          "Build the arrows and count each node's indegree.",
          "Queue every node with indegree 0.",
          "Take one out. Pass on what you carry to each node it points to, and lower that node's indegree.",
          "Queue a node when its indegree reaches 0. If some never do, there is a loop.",
        ],
        decide: ["Arrow", "Carry along", "Answer"],
        rows: [
          { question: "Give an order to take all courses", picks: ["needed course to later course", "nothing", "the order, or empty"] },
          { question: "Can all courses be finished?", picks: ["needed course to later course", "nothing", "were all taken out?"] },
          { question: "Which recipes can you make?", picks: ["ingredient to recipe", "nothing", "recipes that reach 0"] },
          { question: "Shortest time when jobs run side by side", picks: ["earlier job to later job", "the finish time", "the largest finish"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `There are 6 courses, numbered 0 to 5. A pair \`[a, b]\` means take b before a. The pairs are [1,0], [2,0], [3,1], [3,2], [4,3], [4,5]. **Return an order that lets you take every course, or an empty list if there is none.**

The arrow runs from b to a. For each course keep a list of the courses that follow it, so you never search through all the pairs. This way of working is called **Kahn's algorithm**.`,
      },
      {
        kind: "graph",
        caption: "Six courses, taken as they become free",
        directed: true,
        nodes: courseNodes,
        edges: courseRules,
        readouts: ["Queue", "Order"],
        steps: [
          {
            tags: { "0": "need 0", "1": "need 1", "2": "need 1", "3": "need 2", "4": "need 2", "5": "need 0" },
            values: ["0 5", "none"],
            note: "Courses 0 and 5 need nothing, so they start in the queue.",
          },
          {
            lit: ["0"],
            path: ["0-1", "0-2"],
            tags: { "0": "need 0", "1": "need 0", "2": "need 0", "3": "need 2", "4": "need 2", "5": "need 0" },
            values: ["5 1 2", "0"],
            note: "Take 0. Courses 1 and 2 drop to 0 and join behind 5.",
          },
          {
            lit: ["5"],
            done: ["0"],
            path: ["5-4"],
            tags: { "0": "need 0", "1": "need 0", "2": "need 0", "3": "need 2", "4": "need 1", "5": "need 0" },
            values: ["1 2", "0 5"],
            note: "Take 5. Course 4 drops to 1 and keeps waiting.",
          },
          {
            lit: ["1"],
            done: ["0", "5"],
            path: ["1-3"],
            tags: { "0": "need 0", "1": "need 0", "2": "need 0", "3": "need 1", "4": "need 1", "5": "need 0" },
            values: ["2", "0 5 1"],
            note: "Take 1. Course 3 drops to 1.",
          },
          {
            lit: ["2"],
            done: ["0", "5", "1"],
            path: ["2-3"],
            tags: { "0": "need 0", "1": "need 0", "2": "need 0", "3": "need 0", "4": "need 1", "5": "need 0" },
            values: ["3", "0 5 1 2"],
            note: "Take 2. Course 3 drops to 0 and joins.",
          },
          {
            lit: ["3"],
            done: ["0", "5", "1", "2"],
            path: ["3-4"],
            tags: { "0": "need 0", "1": "need 0", "2": "need 0", "3": "need 0", "4": "need 0", "5": "need 0" },
            values: ["4", "0 5 1 2 3"],
            note: "Take 3. Course 4 drops to 0 and joins.",
          },
          {
            lit: ["4"],
            done: ["0", "5", "1", "2", "3"],
            values: ["empty", "0 5 1 2 3 4"],
            note: "Take 4. The queue is empty and all 6 are placed. Return the order.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Kahn's algorithm",
        code: "kahn",
        notes: [
          { part: "The arrow from b to a", text: "is stored by adding a to the list for b. Getting this backwards reverses every rule." },
          { part: "indegree", text: "is counted while the lists are built." },
          { part: "The starting queue", text: "holds every free course, including ones that appear in no pair." },
          { part: "The last check", text: "is the cycle test: fewer courses placed than there are." },
        ],
      },
      {
        kind: "check",
        question: "Pairs are [1,0], [2,1], [0,2] and there is a fourth course, 3, with no pairs. How many courses does the loop place?",
        options: ["0", "1", "4"],
        answer: 1,
        why: "Courses 0, 1 and 2 wait on each other in a cycle, so none of them reaches 0. Only course 3 is placed. Since 1 is less than 4, you return an empty list.",
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `Each course joins the queue at most once, and each pair lowers one count once. With V courses and E pairs the time is **O(V + E)**: the work grows in step with the size of the input. The lists and counts take the same order of memory.

More than one order can be correct. Here 5 could have gone first.`,
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: `**Which recipes can you make?** You have flour and water. Bread needs flour and water. A sandwich needs bread and ham.

Arrows run from ingredient to recipe. Bread waits for 2, the sandwich for 2. Start the queue with your supplies, not with every name that waits for nothing: ham has no arrow in, but you do not have it.

Taking flour and water drops bread to 0, so bread joins. Taking bread drops the sandwich to 1. Nothing else arrives. The answer is bread only.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What is a node, and what are the \"before\" rules?",
          "Which way does each arrow point? From the thing that must happen first.",
          "What starts in the queue: every node with indegree 0, or only what you are given?",
          "What must a node know from those before it? Carry that along the arrows.",
          "What does a node that never reaches 0 mean for the answer?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Adding a course to the queue each time its count drops, not only when it reaches 0.",
          "Treating a pair like [0,0] as harmless. A course that needs itself is a cycle.",
          "Comparing with one expected order when any valid order is accepted.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why the counting method catches every cycle, why a single visited mark fails when you search depth first, and how to carry finish times along the order.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The queue stays the same. What changes is which way the arrows point and what travels along them.",
        same: [
          "Count the arrows into each node.",
          "Queue the nodes at 0.",
          "Take one, pass values on, lower counts, queue new zeros.",
        ],
        decide: ["Arrow", "Carry along", "Answer"],
        rows: [
          { question: "Which nodes can never walk into a loop?", picks: ["turned round", "nothing", "every node taken out"] },
          { question: "Must course u come before course v?", picks: ["earlier to later", "the set of earlier courses", "look in v's set"] },
          { question: "Most repeats of one colour on any path", picks: ["as given", "26 colour counts", "the largest count, or -1"] },
          { question: "Which tree nodes are nearest the middle?", picks: ["lines, both ways", "nothing", "the last 2 or fewer left"] },
        ],
      },
      {
        kind: "text",
        heading: "Why it is correct",
        body: `A node is queued only when its count hits 0, so everything pointing to it is already in the order. So the order never breaks a rule.

Now suppose some nodes are never placed. Each still waits for at least one unplaced node. Step backwards from one to such a node, again and again. There are finitely many, so you must repeat one. That loop is a cycle. So an incomplete order means there is a cycle, and a cycle always gives an incomplete order.`,
      },
      {
        kind: "text",
        heading: "Depth first needs three marks",
        body: `**Depth-first search** follows arrows as far as it can, then backs up. A cycle means meeting a node that is on the path you are walking right now.

One "visited" mark cannot say that. Below there is no cycle, yet 3 is met twice, so "already visited means cycle" answers wrong. Use three marks: new, on the path, finished.`,
      },
      {
        kind: "graph",
        caption: "Meeting a node twice without a cycle",
        directed: true,
        nodes: [
          { id: "0", x: 10, y: 14 },
          { id: "1", x: 34, y: 0 },
          { id: "2", x: 34, y: 28 },
          { id: "3", x: 60, y: 14 },
          { id: "4", x: 86, y: 14 },
        ],
        edges: [["0", "1"], ["0", "2"], ["1", "3"], ["2", "3"], ["3", "4"]],
        readouts: ["Path now"],
        steps: [
          { lit: ["0", "1", "3"], path: ["0-1", "1-3"], tags: { "0": "path", "1": "path", "3": "path" }, values: ["0 1 3"], note: "Walk from 0 to 1 to 3. All three are on the path." },
          { lit: ["4"], path: ["3-4"], tags: { "0": "path", "1": "path", "3": "path", "4": "path" }, values: ["0 1 3 4"], note: "Go on to 4. It has no arrows out." },
          { lit: ["0"], done: ["1", "3", "4"], tags: { "0": "path", "1": "done", "3": "done", "4": "done" }, values: ["0"], note: "Back up to 0. As you leave each node, mark it finished." },
          { lit: ["2", "3"], done: ["1", "4"], path: ["0-2", "2-3"], tags: { "0": "path", "2": "path", "1": "done", "3": "done", "4": "done" }, values: ["0 2"], note: "From 2 you meet 3 again. It is finished, not on the path, so there is no cycle." },
        ],
      },
      {
        kind: "code",
        heading: "Three states",
        code: "dfs-cycle",
        notes: [
          { part: "state 1", text: "is set on the way in. Meeting it again means you came round a loop." },
          { part: "state 2", text: "is set on the way out. Such a node is never searched twice." },
          { part: "Depth", text: "a long chain can exceed Python's limit on calls inside calls. Kahn's method has no such limit." },
        ],
      },
      {
        kind: "text",
        heading: "Carry a value along the order",
        body: `**Each course takes some months, and any number can run at once. When can all be done?** Courses 1 to 5 take 1, 2, 3, 4 and 5 months. Courses 1, 2, 3 and 4 come before 5, and 3 comes before 4.

A course starts when its slowest earlier course ends. Kahn's order settles every earlier course first, so push each finish time forwards.`,
      },
      {
        kind: "graph",
        caption: "Start months pushed along the arrows",
        directed: true,
        nodes: [
          { id: "1", x: 14, y: 0 },
          { id: "2", x: 14, y: 22 },
          { id: "3", x: 14, y: 46 },
          { id: "4", x: 50, y: 46 },
          { id: "5", x: 86, y: 22 },
        ],
        edges: [["1", "5"], ["2", "5"], ["3", "5"], ["3", "4"], ["4", "5"]],
        readouts: ["Took", "Ends at"],
        steps: [
          { lit: ["1"], path: ["1-5"], tags: { "5": "from 1" }, values: ["course 1", "1"], note: "Course 1 ends at month 1, so 5 cannot start before 1." },
          { lit: ["2"], done: ["1"], path: ["2-5"], tags: { "5": "from 2" }, values: ["course 2", "2"], note: "Course 2 ends at 2. Keep the larger start." },
          { lit: ["3"], done: ["1", "2"], path: ["3-5", "3-4"], tags: { "4": "from 3", "5": "from 3" }, values: ["course 3", "3"], note: "Course 3 ends at 3. Both 4 and 5 hear about it." },
          { lit: ["4"], done: ["1", "2", "3"], path: ["4-5"], tags: { "4": "from 3", "5": "from 7" }, values: ["course 4", "7"], note: "Course 4 starts at 3 and ends at 7." },
          { lit: ["5"], done: ["1", "2", "3", "4"], tags: { "4": "from 3", "5": "from 7" }, values: ["course 5", "12"], note: "Course 5 starts at 7 and ends at 12. That is the answer." },
        ],
      },
      {
        kind: "code",
        heading: "The longest chain",
        code: "longest-path",
        notes: [
          { part: "start[v] = max(...)", text: "keeps the slowest earlier course." },
          { part: "best", text: "is the largest finish of any node, not only the last one taken." },
        ],
      },
      {
        kind: "text",
        heading: "Other loads, and other directions",
        body: `**What travels** can be a set or a list of counts. A node joins the queue after every arrow into it has been used, so its value is complete. For colour counts, a node adds its own colour, and each follower keeps the larger count, colour by colour.

**Turn the arrows round** when a node's answer depends on where it points. With arrows 0 to 1, 1 to 2, 2 to 1 and 0 to 3, only node 3 is safe. Start at dead ends and work backwards.

**Lines without arrows** in a tree can be peeled from the outside. In the line 0, 1, 2, 3, 4, remove 0 and 4, then 1 and 3. Node 2 is the middle.`,
      },
      {
        kind: "check",
        question: "You must return the valid order that is smallest when compared number by number. What changes?",
        options: [
          "Sort the finished order",
          "Replace the queue with a heap that always gives the smallest free node",
          "Sort the pairs first, keep the queue",
        ],
        answer: 1,
        why: "Sorting the finished order breaks rules, and sorting pairs does not control which free node leaves first. A heap picks the smallest among those free at each moment.",
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**Grouping things joined by two-way lines.** There is no before or after. Use graph search or union-find.",
          "**Cheapest route through loops.** Use a shortest path method.",
          "**Only whether two things are linked.** Use union-find.",
        ],
      },
    ],
  },
};
