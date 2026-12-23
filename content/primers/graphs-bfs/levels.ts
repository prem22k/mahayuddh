import type { Lesson, LessonLevel } from "../types.ts";

const busNodes = [
  { id: "H", label: "Home", x: 10, y: 20 },
  { id: "P", label: "Park", x: 30, y: 4 },
  { id: "M", label: "Mall", x: 30, y: 36 },
  { id: "S", label: "School", x: 52, y: 4 },
  { id: "B", label: "Bank", x: 52, y: 36 },
  { id: "L", label: "Lake", x: 74, y: 36 },
  { id: "Z", label: "Zoo", x: 90, y: 14 },
];
const busRoads = [["H", "P"], ["H", "M"], ["P", "S"], ["M", "S"], ["M", "B"], ["S", "Z"], ["B", "L"], ["L", "Z"]];

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Maps, friend circles and bus routes are all things joined to other things. This lesson shows how to find the fewest steps from one of them to another.",
    blocks: [
      {
        kind: "text",
        heading: "A bus to the zoo",
        body: `Meena wants to go from home to the zoo. In her town, a bus ride takes you from one stop to the next stop along a road.

The roads are: Home to Park, Home to Mall, Park to School, Mall to School, Mall to Bank, School to Zoo, Bank to Lake, and Lake to Zoo. Buses run both ways.

**What is the fewest number of rides from Home to Zoo?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Write down every possible trip from Home, count the rides in each, and pick the shortest.

In a small town that is fine. In a city the number of possible trips is huge, and many of them go round in circles: Home, Park, School, Mall, Home, Park, and so on for ever.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Spread out from Home, one ride at a time. First find every stop 1 ride away. Then every new stop 2 rides away. Then 3.

Keep a waiting line of stops, like a queue at a counter. Take the stop at the front. Look at its neighbours, the stops one ride from it. If a neighbour has no number yet, give it "my number plus 1" and put it at the back of the line.

A stop that already has a number is ignored. It was reached earlier, so this way there cannot be shorter. That also stops you going round in circles.

In the picture, the number under a stop is its fewest rides from Home.`,
      },
      {
        kind: "graph",
        caption: "Spreading out from Home",
        nodes: busNodes,
        edges: busRoads,
        readouts: ["Waiting line"],
        steps: [
          { lit: ["H"], tags: { H: "0" }, values: ["Home"], note: "Home is 0 rides from Home. It starts the line." },
          {
            lit: ["H"],
            path: ["H-P", "H-M"],
            tags: { H: "0", P: "1", M: "1" },
            values: ["Park, Mall"],
            note: "Take Home. Park and Mall are new, so each gets 0 + 1 = 1.",
          },
          {
            lit: ["P"],
            done: ["H"],
            path: ["P-S"],
            tags: { H: "0", P: "1", M: "1", S: "2" },
            values: ["Mall, School"],
            note: "Take Park. School is new and gets 2. It joins behind Mall.",
          },
          {
            lit: ["M"],
            done: ["H", "P"],
            path: ["M-B"],
            tags: { H: "0", P: "1", M: "1", S: "2", B: "2" },
            values: ["School, Bank"],
            note: "Take Mall. Bank is new and gets 2. School already has a number, so leave it alone.",
          },
          {
            lit: ["S"],
            done: ["H", "P", "M"],
            path: ["S-Z"],
            tags: { H: "0", P: "1", M: "1", S: "2", B: "2", Z: "3" },
            values: ["Bank, Zoo"],
            note: "Take School. Zoo is new and gets 3. That is already Meena's answer.",
          },
          {
            lit: ["B"],
            done: ["H", "P", "M", "S"],
            path: ["B-L"],
            tags: { H: "0", P: "1", M: "1", S: "2", B: "2", Z: "3", L: "3" },
            values: ["Zoo, Lake"],
            note: "Take Bank. Lake is new and gets 3.",
          },
          {
            done: ["H", "P", "M", "S", "B", "Z", "L"],
            tags: { H: "0", P: "1", M: "1", S: "2", B: "2", Z: "3", L: "3" },
            values: ["empty"],
            note: "Zoo and Lake have no new neighbours. The line is empty. Zoo needs 3 rides.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          { word: "Graph", meaning: "Things joined to other things. Here, stops joined by roads. It is not a chart." },
          { word: "Node", meaning: "One of the things: a stop." },
          { word: "Edge", meaning: "One joining line: a road. Nodes joined by an edge are **neighbours**." },
          { word: "Queue", meaning: "A waiting line. You join at the back and are served from the front." },
          { word: "Variable", meaning: "A name for something you want to remember, like `waiting`." },
          { word: "List", meaning: "Things written in order. You can add to the end." },
          { word: "Map", meaning: "A two-column table. You look up a name and get what is written beside it." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each item." },
          { word: "Breadth-first search", meaning: "The method above: all the near ones before the far ones. Often written **BFS**." },
        ],
      },
      {
        kind: "code",
        heading: "The bus question in code",
        intro: "`roads` is a map: for each stop it lists the neighbours.",
        code: "fewest-rides",
        notes: [
          { part: "rides", text: "is a map from a stop to its number. It starts with only Home, at 0." },
          { part: "waiting", text: "is the line. In this code we never remove anyone. We read from the front onwards, and new stops are added at the end." },
          { part: "The inner loop", text: "looks at each neighbour of the stop we are on." },
          { part: "The if", text: "lets a stop in only the first time it is seen." },
          { part: "-1", text: "is the answer when no trip reaches the goal at all." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The bus trip is one question. Others are solved the same way. Three steps never change, and you choose three things.",
        same: [
          "Put the starting things in the waiting line and remember that you have seen them.",
          "Take the one at the front and look at its neighbours.",
          "Add each neighbour you have not seen to the back, and remember it.",
        ],
        decide: ["One step is", "Start with", "What you want"],
        rows: [
          { question: "What is the fewest bus rides from Home to Zoo?", picks: ["one ride to the next stop", "Home", "the number beside Zoo"] },
          { question: "News passes from friend to friend, one day each time. After how many days has everyone heard it?", picks: ["one friend telling another", "the person who knows first", "the biggest day number"] },
          { question: "A house has rooms joined by doors. Can you walk from the front door to the kitchen?", picks: ["going through one door", "the room by the front door", "whether the kitchen is ever reached"] },
        ],
      },
      {
        kind: "check",
        question: "A new road joins Home to Lake. What is the fewest number of rides from Home to Zoo now?",
        options: ["1", "2", "3"],
        answer: 1,
        why: "Lake gets 1, and Zoo is a neighbour of Lake, so Zoo gets 2. If you said 3, you kept the old route without checking the new road.",
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "There are things, and connections between them: roads, friendships, rooms with doors.",
          "It asks for the fewest moves, rides or steps.",
          "Every move counts the same. No road is longer or costlier than another.",
          "Or it asks what you can reach at all from a starting point.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Not remembering which stops you have already seen. You then circle for ever.",
          "Serving the newest stop first instead of the oldest. You still reach everything, but the numbers can be too big.",
          "Forgetting that the goal may be cut off from the start.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "A maze drawn as a grid of squares is also a graph, even though nobody gives you the roads. Here you work out the neighbours as you go and count moves one layer at a time.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Every graph search question uses the same four steps. A **node** is one thing and its **neighbours** are the things joined to it. A **queue** is a waiting line served from the front.",
        same: [
          "Put the starting nodes in a queue and mark them **seen**.",
          "Take one node out and look at its neighbours.",
          "Add each allowed neighbour that is not seen, marking it as it joins.",
          "If some nodes are still unseen and matter, start a new search from one.",
        ],
        decide: ["Node and neighbours", "Start from", "Answer"],
        rows: [
          { question: "Fewest moves out of a maze", picks: ["open squares and the four beside each", "the entrance", "moves when the first exit comes out"] },
          { question: "Can point A reach point B along a list of roads?", picks: ["points and their road partners", "point A", "yes if B is reached"] },
          { question: "How many islands are in a grid?", picks: ["land squares and the land beside each", "every unseen land square in turn", "the number of searches started"] },
          { question: "Repaint one patch of colour", picks: ["squares of the same colour side by side", "the chosen square", "the repainted grid"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `A maze has walls \`+\` and open squares \`.\`. You move up, down, left or right from the start. **What is the fewest moves to an open square on the outer border?** The start itself does not count.

The rows are \`++++++\`, \`+....+\`, \`+.++..\` and \`++++++\`. The start is row 1, column 1, counting from 0.

Each open square is a node. You never build a list of edges: you try the four directions and skip squares that are outside or walls. Because the queue is first in, first out, all squares 1 move away leave before any square 2 moves away. This is **breadth-first search** (BFS), and the first border square you take is a nearest one.`,
      },
      {
        kind: "graph",
        caption: "The open squares, labelled row,column",
        nodes: [
          { id: "11", label: "1,1", x: 14, y: 0 },
          { id: "12", label: "1,2", x: 32, y: 0 },
          { id: "13", label: "1,3", x: 50, y: 0 },
          { id: "14", label: "1,4", x: 68, y: 0 },
          { id: "21", label: "2,1", x: 14, y: 20 },
          { id: "24", label: "2,4", x: 68, y: 20 },
          { id: "25", label: "2,5", x: 86, y: 20 },
        ],
        edges: [["11", "12"], ["12", "13"], ["13", "14"], ["11", "21"], ["14", "24"], ["24", "25"]],
        readouts: ["Queue", "Moves"],
        steps: [
          { lit: ["11"], tags: { "11": "0" }, values: ["1,1", "0"], note: "The start joins the queue and is marked seen." },
          {
            lit: ["11"],
            path: ["11-21", "11-12"],
            tags: { "11": "0", "21": "1", "12": "1" },
            values: ["2,1 1,2", "0"],
            note: "Take 1,1. It is the start, so it is not an exit. Add its two open neighbours.",
          },
          {
            lit: ["21"],
            done: ["11"],
            tags: { "11": "0", "21": "1", "12": "1" },
            values: ["1,2", "1"],
            note: "Take 2,1. It is not on the border and has nothing new. A dead end costs one look.",
          },
          {
            lit: ["12"],
            done: ["11", "21"],
            path: ["12-13"],
            tags: { "11": "0", "21": "1", "12": "1", "13": "2" },
            values: ["1,3", "1"],
            note: "Take 1,2. Add 1,3.",
          },
          {
            lit: ["13"],
            done: ["11", "21", "12"],
            path: ["13-14"],
            tags: { "11": "0", "21": "1", "12": "1", "13": "2", "14": "3" },
            values: ["1,4", "2"],
            note: "Take 1,3. Add 1,4.",
          },
          {
            lit: ["14"],
            done: ["11", "21", "12", "13"],
            path: ["14-24"],
            tags: { "11": "0", "21": "1", "12": "1", "13": "2", "14": "3", "24": "4" },
            values: ["2,4", "3"],
            note: "Take 1,4. Add 2,4.",
          },
          {
            lit: ["24"],
            done: ["11", "21", "12", "13", "14"],
            path: ["24-25"],
            tags: { "11": "0", "21": "1", "12": "1", "13": "2", "14": "3", "24": "4", "25": "5" },
            values: ["2,5", "4"],
            note: "Take 2,4. Add 2,5.",
          },
          {
            lit: ["25"],
            done: ["11", "21", "12", "13", "14", "24"],
            tags: { "11": "0", "21": "1", "12": "1", "13": "2", "14": "3", "24": "4", "25": "5" },
            values: ["empty", "5"],
            note: "Take 2,5. It is on the right border and is not the start. Answer: 5.",
          },
        ],
      },
      {
        kind: "code",
        heading: "One layer at a time",
        intro: "A **layer** is all the squares the same number of moves away.",
        code: "nearest-exit",
        notes: [
          { part: "seen", text: "is a grid of yes or no, the same size as the maze." },
          { part: "The queue size", text: "is read once, before the layer is processed. Squares added now belong to the next layer." },
          { part: "The step count", text: "goes up after a whole layer, not after each square." },
          { part: "The bounds test", text: "comes before reading `maze[nr][nc]`, so you never look outside the grid." },
        ],
      },
      {
        kind: "check",
        question: "You mark a square seen only when you take it from the queue. What goes wrong?",
        options: [
          "The answer is always one too big",
          "The same square can join the queue more than once",
          "Nothing changes",
        ],
        answer: 1,
        why: "Until it is taken, every neighbour that reaches it still thinks it is new and adds it again. Mark it as it joins.",
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `Each square joins the queue at most once, and then checks four directions. So twice as many squares means about twice the work. This is written **O(rows × cols)**.

For a general graph with V nodes and E edges it is **O(V + E)**: each node once, each edge once from each end. The extra memory is the seen marks and the queue.`,
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: `**How many islands?** The grid rows are \`110\`, \`010\` and \`001\`, where 1 is land.

Scan row by row. Row 0, column 0 is unseen land, so count 1 and search from it. It reaches the square to its right, and from there the square below. Those 3 squares are marked seen. The scan skips them, then meets row 2, column 2: unseen land, so count 2. Diagonal squares do not join. The answer is 2.

No layers are needed, so a **stack** (last in, first out) works as well. That order is **depth-first search** (DFS).`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What is one node: a square, a point, a word?",
          "From a node, which nodes can you go to? Say the rule for one step.",
          "Where does the search start: one node, many at once, or every unseen node in turn?",
          "Do you need fewest steps? Then use a queue and count layers. If not, a stack is fine too.",
          "What do you note down when a node joins, and what do you return?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Using DFS for fewest moves. It finds a way, not the shortest way.",
          "Mixing up row and column in the bounds test.",
          "Counting the start as an exit when it sits on the border.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why the first visit is the shortest, what happens when moves have different costs, and how one queue can handle many starting points at once.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The steps do not change. What gets harder is deciding what a node is and where to start.",
        same: [
          "Queue the starts and mark them seen.",
          "Take a node and look at its neighbours.",
          "Queue each unseen neighbour and mark it.",
        ],
        decide: ["Node and neighbours", "Start from", "Answer"],
        rows: [
          { question: "Distance from every square to the nearest 0", picks: ["squares, four neighbours", "every 0 at once", "a distance on every square"] },
          { question: "Which squares can drain to both oceans?", picks: ["squares, stepping same height or higher", "each ocean's edge, in two searches", "squares reached by both"] },
          { question: "Shortest chain of words, one letter changed each time", picks: ["words that differ in one letter", "the first word", "words in the chain"] },
          { question: "Fewest moves if you may remove k walls", picks: ["(square, removals left)", "the corner with k left", "moves at the other corner"] },
        ],
      },
      {
        kind: "text",
        heading: "Why the first visit is shortest",
        body: `Claim: the queue always holds nodes at distance d, followed by nodes at distance d + 1, and nothing else.

True at the start. Taking a distance d node from the front adds only distance d + 1 nodes to the back, so it stays true. So nodes get their numbers in rising order. A shorter route to a node would have gone through an earlier node, which would have numbered it first.

The same claim shows why you mark on joining: the first number given is already final. If you mark on removal, an open 10 × 10 grid searched from a corner queues 181 entries instead of 100.`,
      },
      {
        kind: "text",
        heading: "Where it breaks: unequal costs",
        body: `BFS counts edges, not cost. Below, the direct edge from S to G costs 10. The route through A and B uses three edges costing 2 each, total 6.`,
      },
      {
        kind: "graph",
        caption: "Fewest edges is not cheapest",
        nodes: [
          { id: "S", x: 12, y: 20 },
          { id: "A", x: 36, y: 40 },
          { id: "B", x: 64, y: 40 },
          { id: "G", x: 88, y: 20 },
          { id: "C", x: 36, y: 0 },
        ],
        edges: [["S", "G", "10"], ["S", "A", "2"], ["A", "B", "2"], ["B", "G", "2"], ["S", "C", "1"]],
        readouts: ["BFS says", "True cost"],
        steps: [
          { lit: ["S"], tags: { S: "0" }, values: ["?", "?"], note: "BFS starts at S and ignores the numbers on the edges." },
          {
            lit: ["S"],
            path: ["S-G", "S-A", "S-C"],
            tags: { S: "0", G: "1", A: "1", C: "1" },
            values: ["1 edge", "cost 10"],
            note: "G is numbered in the very first round, so BFS is finished with it.",
          },
          {
            lit: ["G"],
            path: ["S-A", "A-B"],
            tags: { S: "0", A: "2", B: "4", G: "10" },
            values: ["1 edge", "cost 10"],
            note: "Now walk the other way by hand: A costs 2, and B costs 4.",
          },
          {
            lit: ["G"],
            path: ["S-A", "A-B", "B-G"],
            tags: { S: "0", A: "2", B: "4", G: "6" },
            values: ["1 edge", "cost 6"],
            note: "Adding the costs along S, A, B, G gives 6. Use Dijkstra's method, taught under Shortest Path.",
          },
        ],
      },
      {
        kind: "text",
        heading: "Many starting points",
        body: `**Oranges in a row, the two end ones rotten. Each minute rot spreads to the neighbours. When are all rotten?**

Running a search from each rotten orange repeats work. Instead, put **all** of them in the queue at distance 0. It is as if one hidden node were joined to every source. Each node then gets the distance to its nearest source.`,
      },
      {
        kind: "graph",
        caption: "Rot from both ends",
        nodes: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: `${n}`, x: 8 + (n - 1) * 14, y: 0 })),
        edges: [["1", "2"], ["2", "3"], ["3", "4"], ["4", "5"], ["5", "6"], ["6", "7"]],
        readouts: ["Minute", "Fresh left"],
        steps: [
          { lit: ["1", "7"], tags: { "1": "0", "7": "0" }, values: ["0", "5"], note: "Both rotten oranges are queued before the search begins." },
          {
            lit: ["2", "6"],
            done: ["1", "7"],
            tags: { "1": "0", "7": "0", "2": "1", "6": "1" },
            values: ["1", "3"],
            note: "First layer: 2 and 6 rot.",
          },
          {
            lit: ["3", "5"],
            done: ["1", "7", "2", "6"],
            tags: { "1": "0", "7": "0", "2": "1", "6": "1", "3": "2", "5": "2" },
            values: ["2", "1"],
            note: "Second layer: 3 and 5 rot.",
          },
          {
            lit: ["4"],
            done: ["1", "7", "2", "6", "3", "5"],
            tags: { "1": "0", "7": "0", "2": "1", "6": "1", "3": "2", "5": "2", "4": "3" },
            values: ["3", "0"],
            note: "Third layer: 4 rots. Nothing fresh is left, so the answer is 3.",
          },
        ],
      },
      {
        kind: "code",
        heading: "All sources, one queue",
        code: "rotting-oranges",
        notes: [
          { part: "The first double loop", text: "queues every source and counts the fresh ones." },
          { part: "fresh > 0", text: "stops the clock before an extra, empty round is counted." },
          { part: "Changing 1 to 2", text: "doubles as the seen mark." },
          { part: "The last line", text: "returns -1 when some orange can never be reached." },
        ],
      },
      {
        kind: "text",
        heading: "Start from the other end",
        body: `**Which open squares are cut off from the border?** Proving one is cut off is awkward. Instead, start at every open square on the border and search inwards. What you never reach is cut off.

For water that flows downhill, start at the ocean and walk **uphill**. A square you reach can send water back along your route.

**Neighbours you work out yourself.** For the word \`hit\`, change each of its 3 letters to each of the other 25 letters, giving 75 tries, and keep the real words.

**Copying a graph.** Keep a map from each old node to its new copy. It is also your seen mark.`,
      },
      {
        kind: "text",
        heading: "When a square is not the whole story",
        body: `Say you may knock down one wall. Reaching a square with the wall still unused is better than reaching it with none left. So the node is the pair (square, walls left), and seen must record both. This is called searching over **states**. The work is multiplied by the number of values the extra part can take.`,
      },
      {
        kind: "check",
        question: "Every move costs 5 instead of 1. Does plain BFS still find the cheapest route?",
        options: ["No, it needs Dijkstra", "Yes, then multiply the move count by 5", "Only on a grid"],
        answer: 1,
        why: "Equal costs keep the order: fewer moves always means cheaper. Only unequal costs break it.",
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**Edges arrive one at a time** and you keep asking if two nodes are connected: use union-find.",
          "**An order that respects prerequisites:** use topological sort.",
          "**Every possible route:** use backtracking, which removes the seen mark on the way back.",
        ],
      },
    ],
  },
};
