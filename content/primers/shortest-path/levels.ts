import type { Lesson, LessonLevel } from "../types.ts";

const bikeNodes = [
  { id: "H", label: "Home", x: 10, y: 20 },
  { id: "P", label: "Park", x: 28, y: 48 },
  { id: "S", label: "Shop", x: 50, y: 30 },
  { id: "L", label: "Lake", x: 74, y: 48 },
  { id: "C", label: "School", x: 90, y: 14 },
];
const bikeRoads = [["H", "P", "2"], ["H", "S", "7"], ["P", "S", "3"], ["P", "L", "8"], ["S", "C", "4"], ["L", "C", "1"], ["H", "C", "15"]];

const netNodes = [
  { id: "1", x: 12, y: 22 },
  { id: "2", x: 50, y: 0 },
  { id: "3", x: 50, y: 44 },
  { id: "4", x: 70, y: 22 },
  { id: "5", x: 90, y: 22 },
];
const netEdges = [["1", "2", "4"], ["1", "3", "1"], ["3", "2", "2"], ["2", "4", "1"], ["3", "4", "5"], ["4", "5", "2"]];

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "When some roads take longer than others, the trip with the fewest roads may not be the quickest. This lesson shows how to find the quickest one.",
    blocks: [
      {
        kind: "text",
        heading: "Cycling to school",
        body: `Kiran cycles to school. The roads, with the minutes each takes, are: Home to Park 2, Home to Shop 7, Park to Shop 3, Park to Lake 8, Shop to School 4, Lake to School 1, and Home to School 15. Kiran can ride any road either way.

**What is the fewest minutes from Home to School?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `The road straight to school takes 15 minutes. It is the fewest roads, but is it the quickest?

You could list every possible trip, add up each one and keep the smallest. With five places that is manageable. In a city there are far too many trips to list.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Write beside each place the best time you have found so far. Home gets 0. Every other place gets "?" because you have not found a way yet.

Now repeat this. Pick the unfinished place with the **smallest** time. It is finished: no other way can beat it, since every other way starts from a time at least as big and roads only add minutes.

Then, from that place, look down each road. If "my time plus this road" beats the number beside the neighbour, write the better number.

In the picture, the number on a road is its minutes, and the number under a place is the best time so far.`,
      },
      {
        kind: "graph",
        caption: "Finding Kiran's quickest ride",
        nodes: bikeNodes,
        edges: bikeRoads,
        readouts: ["Finishing", "School"],
        steps: [
          { tags: { H: "0", P: "?", S: "?", L: "?", C: "?" }, values: ["none", "?"], note: "Only Home has a time." },
          {
            lit: ["H"],
            path: ["H-P", "H-S", "H-C"],
            tags: { H: "0", P: "2", S: "7", L: "?", C: "15" },
            values: ["Home", "15"],
            note: "From Home: Park 2, Shop 7, School 15.",
          },
          {
            lit: ["P"],
            done: ["H"],
            path: ["P-S", "P-L"],
            tags: { H: "0", P: "2", S: "5", L: "10", C: "15" },
            values: ["Park", "15"],
            note: "Park has the smallest time. Through Park, Shop takes 2 + 3 = 5, better than 7. Lake takes 10.",
          },
          {
            lit: ["S"],
            done: ["H", "P"],
            path: ["S-C"],
            tags: { H: "0", P: "2", S: "5", L: "10", C: "9" },
            values: ["Shop", "9"],
            note: "Shop is next. School through Shop takes 5 + 4 = 9, better than 15.",
          },
          {
            lit: ["C"],
            done: ["H", "P", "S"],
            tags: { H: "0", P: "2", S: "5", L: "10", C: "9" },
            values: ["School", "9"],
            note: "School has the smallest time left, so 9 is final. Going on to Lake would take 10, which changes nothing there.",
          },
          {
            lit: ["L"],
            done: ["H", "P", "S", "C"],
            tags: { H: "0", P: "2", S: "5", L: "10", C: "9" },
            values: ["Lake", "9"],
            note: "Lake is last. The quickest ride is Home, Park, Shop, School: 9 minutes.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          { word: "Graph", meaning: "Places joined by roads. A place is a **node** and a road is an **edge**." },
          { word: "Weight", meaning: "The number on an edge. Here, minutes." },
          { word: "Dijkstra's method", meaning: "The name of this method, after the person who found it. Said \"dike-stra\"." },
          { word: "List", meaning: "Things written in order. You can remove one." },
          { word: "Map", meaning: "A two-column table. You look up a name and get what is written beside it." },
          { word: "Loop", meaning: "A way to repeat steps, once for each item, or for as long as something stays true." },
        ],
      },
      {
        kind: "code",
        heading: "Kiran's method in code",
        intro: "`roads` is a map. For each place it holds another map: neighbour to minutes.",
        code: "quickest-trip",
        notes: [
          { part: "never", text: "is a huge number that means \"no way found yet\", our \"?\"." },
          { part: "best", text: "holds the time beside each place." },
          { part: "Picking the place", text: "looks through everyone still waiting and takes the smallest time." },
          { part: "The update", text: "keeps a new time only when it is better than the old one." },
          { part: "-1", text: "means the goal cannot be reached." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "Kiran's ride is one question. Three steps never change, and you choose two things.",
        same: [
          "Write 0 at the start and \"?\" everywhere else.",
          "Finish the unfinished place with the smallest number.",
          "Try each road from it, and keep a neighbour's new number only if it is smaller.",
        ],
        decide: ["A road's number", "What you want"],
        rows: [
          { question: "What is the quickest ride from Home to School?", picks: ["minutes to ride it", "the number at School"] },
          { question: "What is the cheapest set of bus tickets to the next town?", picks: ["the ticket price", "the number at the town"] },
          { question: "A post van leaves the depot. What is the least distance to every village?", picks: ["kilometres", "the number at each village"] },
        ],
      },
      {
        kind: "check",
        question: "The road from Shop to School is closed. What is the quickest time now?",
        options: ["11 minutes", "15 minutes", "12 minutes"],
        answer: 0,
        why: "Home, Park, Lake, School takes 2 + 8 + 1 = 11. If you said 15, you fell back to the direct road and missed the way round the lake.",
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It asks for the least time, cost or distance from one place to another.",
          "The steps do not all cost the same.",
          "No step costs less than zero.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Calling a time final the first time you write it. Shop said 7 before it became 5.",
          "Picking the next place in any order. It must be the smallest unfinished time.",
          "Counting roads instead of adding minutes.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "A signal spreads through a network where each link takes its own time. A structure that always hands you the smallest item makes Dijkstra's method fast.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Keep the best cost found so far for every node. A **min-heap** is a container that always gives back its smallest item first. Putting an item in is a **push**. Taking it out is a **pop**.",
        same: [
          "Set the start's cost, leave the rest unknown, and put the start in the heap.",
          "Take out the best entry. Skip it if a better cost is already stored.",
          "For each neighbour, work out the cost of going through this node.",
          "If that is better, store it and push it.",
        ],
        decide: ["Node and moves", "Cost of a route", "Answer"],
        rows: [
          { question: "When does a signal reach every machine?", picks: ["machines and one-way links", "add link times", "the largest best time"] },
          { question: "Cross hills with the smallest biggest climb", picks: ["squares and four neighbours", "the largest step so far", "cost at the last square"] },
          { question: "Best chance that a message gets through", picks: ["points and two-way links", "multiply the chances, larger wins", "chance at the end"] },
          { question: "Fewest squares across a maze", picks: ["clear squares and 8 neighbours", "add 1, so a plain queue works", "count at the last square"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `Five machines are numbered 1 to 5. A link \`[u, v, w]\` sends from u to v only, and takes w seconds: [1,2,4], [1,3,1], [3,2,2], [2,4,1], [3,4,5], [4,5,2]. **A signal starts at machine 1. When has every machine received it? Return -1 if some never do.**

Keep \`dist[v]\`, the best time for machine v, starting at 0 for machine 1 and infinity, bigger than any time, for the rest. Updating it when a link gives a better time is called **relaxing** the edge. This method is **Dijkstra's**.

A machine can be in the heap twice, once with an old, worse time. When that entry comes out, its time is bigger than \`dist[u]\`, so skip it.`,
      },
      {
        kind: "graph",
        caption: "Signal times from machine 1",
        directed: true,
        nodes: netNodes,
        edges: netEdges,
        readouts: ["Popped", "Heap"],
        steps: [
          { tags: { "1": "0", "2": "inf", "3": "inf", "4": "inf", "5": "inf" }, values: ["none", "(0,1)"], note: "Heap entries are written (time, machine)." },
          {
            lit: ["1"],
            path: ["1-2", "1-3"],
            tags: { "1": "0", "2": "4", "3": "1", "4": "inf", "5": "inf" },
            values: ["(0,1)", "(1,3) (4,2)"],
            note: "Machine 1 gives 4 to machine 2 and 1 to machine 3.",
          },
          {
            lit: ["3"],
            done: ["1"],
            path: ["3-2", "3-4"],
            tags: { "1": "0", "2": "3", "3": "1", "4": "6", "5": "inf" },
            values: ["(1,3)", "(3,2) (4,2) (6,4)"],
            note: "Through 3, machine 2 improves to 1 + 2 = 3. Machine 4 gets 6.",
          },
          {
            lit: ["2"],
            done: ["1", "3"],
            path: ["2-4"],
            tags: { "1": "0", "2": "3", "3": "1", "4": "4", "5": "inf" },
            values: ["(3,2)", "(4,2) (4,4) (6,4)"],
            note: "Through 2, machine 4 improves to 3 + 1 = 4.",
          },
          {
            done: ["1", "3", "2"],
            tags: { "1": "0", "2": "3", "3": "1", "4": "4", "5": "inf" },
            values: ["(4,2)", "(4,4) (6,4)"],
            note: "4 is bigger than dist[2] = 3. An old entry, so skip it.",
          },
          {
            lit: ["4"],
            done: ["1", "3", "2"],
            path: ["4-5"],
            tags: { "1": "0", "2": "3", "3": "1", "4": "4", "5": "6" },
            values: ["(4,4)", "(6,4) (6,5)"],
            note: "Machine 4 is final at 4. Machine 5 gets 4 + 2 = 6.",
          },
          {
            done: ["1", "3", "2", "4"],
            tags: { "1": "0", "2": "3", "3": "1", "4": "4", "5": "6" },
            values: ["(6,4)", "(6,5)"],
            note: "Another old entry, since dist[4] is 4. Skip it.",
          },
          {
            lit: ["5"],
            done: ["1", "3", "2", "4"],
            tags: { "1": "0", "2": "3", "3": "1", "4": "4", "5": "6" },
            values: ["(6,5)", "empty"],
            note: "Machine 5 is final at 6. The heap is empty. The largest time is 6, the answer.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Dijkstra with a heap",
        code: "dijkstra",
        notes: [
          { part: "graph[u]", text: "lists the links leaving u as (v, w) pairs." },
          { part: "(distance, node)", text: "is stored distance first, so the heap orders by distance." },
          { part: "d > dist[u]", text: "throws away old entries." },
          { part: "The last loop", text: "returns -1 if any machine still holds infinity." },
        ],
      },
      {
        kind: "check",
        question: "Why is a machine's time final when it is first popped?",
        options: [
          "Each machine is pushed only once",
          "Everything left in the heap is at least as large, and links never take negative time",
          "The links are listed in order of time",
        ],
        answer: 1,
        why: "Any other route must pass through something still in the heap, which is already this large, and can only add to it. A machine can be pushed several times.",
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `With V machines and E links, there are at most about E pushes, and each heap operation takes about log E steps. The total is **O((V + E) log V)**. A log grows very slowly: a million items need about 20 steps.

Memory is **O(V + E)** for the links, times and heap.`,
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: `**Cross a grid of heights with the smallest biggest step.** The rows are 1 2 2, then 3 8 2, then 5 3 5, from top left to bottom right.

A route now costs \`max(cost so far, step)\`, not a sum. Along the top and down the right, the heights are 1, 2, 2, 2, 5. The steps are 1, 0, 0 and 3, so it costs 3. Down the left and along the bottom they are 1, 3, 5, 3, 5. Every step is 2, so it costs 2, the answer. The heap finds it because it always extends the cheapest route first.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What is a node, and where can you move from it?",
          "How does one more step change the cost? Add, take the larger, or multiply?",
          "Can a route ever get better by going further? If it can, this method is not safe.",
          "Are all steps equal? Use a plain queue. Otherwise use a heap.",
          "Do you stop at one goal, or finish and look at every node?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Adding both directions when links go one way.",
          "Marking a node done when you push it. A cheaper route found later is then ignored.",
          "[cpp, java] Adding to a huge integer used as infinity. It overflows, often to a negative number.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Where Dijkstra's promise fails, how to limit the number of steps in a route, and a faster method when every cost is 0 or 1.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "Most keep the loop and change one choice. The explanations below cover the ones that need more.",
        same: [
          "Store the best cost for each node.",
          "Take the best waiting node.",
          "Try each move, and keep it if it is better.",
        ],
        decide: ["Node and moves", "Cost of a route", "Answer"],
        rows: [
          { question: "Earliest time to swim across rising water", picks: ["squares, four neighbours", "the highest square so far", "cost at the last square"] },
          { question: "How many routes take the least time?", picks: ["junctions and roads", "add times, and count ties", "the count at the end"] },
          { question: "Fewest arrows to change to get across", picks: ["squares, four moves", "0 with the arrow, 1 against", "cost at the last square"] },
          { question: "Cheapest flight with at most k stops", picks: ["cities and flights", "add prices, k + 1 rounds", "price at the destination"] },
          { question: "Earliest arrival when squares open late", picks: ["squares, one move a second", "wait by stepping back and forth", "time at the last square"] },
        ],
      },
      {
        kind: "text",
        heading: "A negative edge breaks the promise",
        body: `The proof says a popped node cannot get cheaper, because more edges only add cost. A negative edge takes cost away.

Below, S to A costs 2, S to B costs 5 and B to A costs -4. **What is the cheapest way to A?** Stopping when A is first popped answers 2. The truth is 1.

The code in the intermediate level would push A again and repair itself, but by redoing work, which can cost far more. With a loop of negative total there is no cheapest route at all.`,
      },
      {
        kind: "graph",
        caption: "Popped too early",
        directed: true,
        nodes: [
          { id: "S", x: 10, y: 20 },
          { id: "A", x: 50, y: 0 },
          { id: "B", x: 50, y: 40 },
          { id: "C", x: 88, y: 0 },
          { id: "D", x: 88, y: 40 },
        ],
        edges: [["S", "A", "2"], ["S", "B", "5"], ["B", "A", "-4"], ["A", "C", "1"], ["B", "D", "1"]],
        readouts: ["Popped", "Best to A"],
        steps: [
          { tags: { S: "0" }, values: ["none", "?"], note: "Start at S. A negative number on an arrow takes cost away." },
          { lit: ["S"], path: ["S-A", "S-B"], tags: { S: "0", A: "2", B: "5" }, values: ["S", "2"], note: "From S: A costs 2, B costs 5." },
          { lit: ["A"], done: ["S"], path: ["A-C"], tags: { S: "0", A: "2", B: "5", C: "3" }, values: ["A", "2"], note: "A is the smallest, so it is popped. A search for A alone would stop here." },
          { lit: ["B"], done: ["S", "A", "C"], path: ["B-A"], tags: { S: "0", A: "1", B: "5", C: "3", D: "6" }, values: ["B", "1"], note: "Later, B reaches A for 5 - 4 = 1. C still says 3 and is now wrong too." },
        ],
      },
      {
        kind: "text",
        heading: "At most k stops",
        body: `**Cheapest flight from city 0 to city 3 with at most 1 stop**, which means at most 2 flights.

**Bellman-Ford** works in rounds: each round tries every flight once. To let a round add only one flight, read from a **copy** of last round's costs. After 2 rounds you have the best with at most 2 flights.`,
      },
      {
        kind: "graph",
        caption: "Two rounds, two flights",
        directed: true,
        nodes: [
          { id: "0", x: 10, y: 20 },
          { id: "1", x: 36, y: 0 },
          { id: "2", x: 64, y: 0 },
          { id: "3", x: 88, y: 24 },
          { id: "4", x: 40, y: 40 },
        ],
        edges: [["0", "1", "100"], ["1", "2", "100"], ["2", "0", "100"], ["1", "3", "600"], ["2", "3", "200"], ["0", "4", "50"]],
        readouts: ["Round", "City 3"],
        steps: [
          { tags: { "0": "0" }, values: ["0", "none"], note: "Before any flight, only city 0 is reached." },
          { path: ["0-1", "0-4"], tags: { "0": "0", "1": "100", "4": "50" }, values: ["1", "none"], note: "Round 1: one flight reaches cities 1 and 4." },
          { path: ["1-2", "1-3"], tags: { "0": "0", "1": "100", "4": "50", "2": "200", "3": "700" }, values: ["2", "700"], note: "Round 2: 1 to 2 gives 200, and 1 to 3 gives 700. The answer is 700." },
          { path: ["2-3"], tags: { "0": "0", "1": "100", "4": "50", "2": "200", "3": "700" }, values: ["2", "700"], note: "The cheaper 400 goes 0, 1, 2, 3. That is three flights, one too many. Without the copy, the code would wrongly use it." },
        ],
      },
      {
        kind: "code",
        heading: "Rounds with a copy",
        code: "bellman-ford-k",
        notes: [
          { part: "prev", text: "is the frozen copy that each round reads." },
          { part: "k + 1", text: "rounds, because k stops means k + 1 flights. Time is O(k · E)." },
        ],
      },
      {
        kind: "text",
        heading: "Costs of only 0 and 1",
        body: `**Fewest walls to break to cross a grid.** Entering an open square costs 0, a wall costs 1. Use a **deque**, a line you can join at either end. Push cost 0 moves to the front and cost 1 moves to the back. The line stays in order of cost, so no heap is needed and the time is O(V + E).`,
      },
      {
        kind: "code",
        heading: "0-1 BFS",
        code: "zero-one-bfs",
        notes: [
          { part: "Adding at the front", text: "is for a square that costs no more, so it goes next." },
        ],
      },
      {
        kind: "text",
        heading: "When you have to wait",
        body: `**Each second you must move, and a square opens at a set time.** You are beside a square at second 1, and it opens at second 5. You cannot stand still, but you can step back and forth, using 2 seconds each time. So you can enter it at second 2, 4, 6 and so on. The first of these that is 5 or more is 6.

The arrival time is this step's cost, and arriving earlier is never worse, so Dijkstra still works. If both squares beside the start open after second 1, you can never make the first move.`,
      },
      {
        kind: "check",
        question: "Every edge costs 3 or more, and you add 10 to every edge. Is the cheapest path always unchanged?",
        options: ["Yes, all paths grow equally", "No, paths with more edges grow more", "Yes, if no edge is negative"],
        answer: 1,
        why: "A path of 3 edges grows by 30 and a path of 1 edge by 10. This is also why adding a constant cannot remove negative edges.",
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**All pairs, a few hundred nodes:** Floyd-Warshall, three loops, one inside another.",
          "**No cycles:** relax edges in topological order. Negative costs are fine.",
          "**Only whether two nodes connect:** breadth-first search or union-find.",
        ],
      },
    ],
  },
};
