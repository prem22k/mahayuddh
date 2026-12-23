/**
 * Every pattern on the roadmap, in the order they're best learned: each one
 * leans on the ones above it (two pointers before sliding window, trees before
 * graphs, recursion before backtracking before DP). Order is advice, never a
 * lock.
 *
 * `slug` is the primer's slug once it exists in public.primers. A pattern with
 * no primer yet still appears, marked as coming, so the list shows the whole
 * map rather than only what's written.
 */
export interface RoadmapPattern {
  slug: string;
  pattern: string;
  /** One line on what it's for, in words a beginner knows. */
  blurb: string;
}

/** The patterns in chapters. Reading them in order is reading ROADMAP in order. */
export const ROADMAP_PARTS: { title: string; patterns: RoadmapPattern[] }[] = [
  {
    title: "Walking through a list",
    patterns: [
      { slug: "arrays-hashing", pattern: "Arrays & Hashing", blurb: "Remember what you've seen, so you can count it or find it at once." },
      { slug: "prefix-sum", pattern: "Prefix Sum", blurb: "Keep running totals, so the sum of any stretch is one subtraction." },
      { slug: "two-pointers", pattern: "Two Pointers", blurb: "Two markers moving through a list, so you skip most pairs." },
      { slug: "sliding-window", pattern: "Sliding Window", blurb: "Slide a frame along a list to find the best stretch." },
      { slug: "binary-search", pattern: "Binary Search", blurb: "Cut what's left in half with every look." },
    ],
  },
  {
    title: "Stacks and linked lists",
    patterns: [
      { slug: "stack", pattern: "Stack", blurb: "Deal with the newest unfinished thing first." },
      { slug: "monotonic-stack", pattern: "Monotonic Stack", blurb: "For every item, find the next bigger or smaller one." },
      { slug: "linked-list", pattern: "Linked List", blurb: "Items joined like train coaches: reverse them, join them, find the middle." },
    ],
  },
  {
    title: "Sorting and picking the best",
    patterns: [
      { slug: "intervals", pattern: "Intervals", blurb: "Sort time slots by start, then merge them or count overlaps." },
      { slug: "heap-top-k", pattern: "Heap / Top-K", blurb: "Keep only the best few while you read the rest." },
      { slug: "greedy", pattern: "Greedy", blurb: "Take the best choice now, once you know it can't hurt later." },
    ],
  },
  {
    title: "Trees",
    patterns: [
      { slug: "tree-dfs", pattern: "Tree DFS", blurb: "Go down one branch to the end, then come back with an answer." },
      { slug: "tree-bfs", pattern: "Tree BFS", blurb: "Read a tree one level at a time." },
      { slug: "bst", pattern: "Binary Search Tree", blurb: "A sorted tree: at each step, go left or right, never both." },
      { slug: "trie", pattern: "Trie", blurb: "Store words letter by letter, so you can search by how they start." },
    ],
  },
  {
    title: "Graphs",
    patterns: [
      { slug: "graphs-bfs", pattern: "Graph BFS / DFS", blurb: "Visit every place you can reach, each one once." },
      { slug: "topological-sort", pattern: "Topological Sort", blurb: "Put tasks in order, so nothing starts before what it needs." },
      { slug: "union-find", pattern: "Union-Find", blurb: "Join groups together and ask if two things are in the same one." },
      { slug: "shortest-path", pattern: "Shortest Path", blurb: "The cheapest route when roads have different costs." },
    ],
  },
  {
    title: "Trying choices, saving answers",
    patterns: [
      { slug: "backtracking", pattern: "Backtracking", blurb: "Try a choice, go on, and undo it if it fails." },
      { slug: "dp-1d", pattern: "1D Dynamic Programming", blurb: "Build each answer from smaller answers you've already saved." },
      { slug: "dp-2d", pattern: "2D Dynamic Programming", blurb: "The same idea on a table: grids, two words, a bag with a limit." },
    ],
  },
  {
    title: "Working with bits",
    patterns: [
      { slug: "bit-manipulation", pattern: "Bit Manipulation", blurb: "Work with the 0s and 1s inside a number." },
    ],
  },
];

export const ROADMAP: RoadmapPattern[] = ROADMAP_PARTS.flatMap((p) => p.patterns);
