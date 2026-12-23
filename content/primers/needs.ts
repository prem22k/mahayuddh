/**
 * What a reader should already know before a pattern: lessons of the "Code
 * from zero" course, by slug, in the order that course teaches them.
 */
export const NEEDS: Record<string, string[]> = {
  "arrays-hashing": ["loops", "arrays", "hash-maps", "sets"],
  "prefix-sum": ["loops", "arrays", "hash-maps"],
  "two-pointers": ["while-loops", "arrays", "sorting"],
  "sliding-window": ["loops", "arrays", "hash-maps"],
  "binary-search": ["while-loops", "arrays", "big-o"],
  stack: ["loops", "strings", "stacks-and-queues"],
  "monotonic-stack": ["while-loops", "arrays", "stacks-and-queues"],
  "linked-list": ["while-loops", "nodes"],
  intervals: ["loops", "sorting", "pairs"],
  "heap-top-k": ["loops", "sorting", "heaps"],
  greedy: ["loops", "arrays", "sorting"],
  "tree-dfs": ["functions", "recursion", "nodes"],
  "tree-bfs": ["while-loops", "stacks-and-queues", "nodes"],
  bst: ["while-loops", "recursion", "nodes"],
  trie: ["strings", "hash-maps", "nodes"],
  "graphs-bfs": ["grids", "sets", "stacks-and-queues", "recursion"],
  "topological-sort": ["lists", "hash-maps", "stacks-and-queues"],
  "union-find": ["functions", "arrays", "recursion"],
  "shortest-path": ["pairs", "hash-maps", "heaps"],
  backtracking: ["functions", "lists", "recursion"],
  "dp-1d": ["loops", "arrays", "recursion"],
  "dp-2d": ["grids", "recursion"],
  "bit-manipulation": ["numbers", "loops", "arrays"],
};

/** What each of those lessons is called inside a sentence. */
export const NEED_NAMES: Record<string, string> = {
  numbers: "whole numbers",
  loops: "loops",
  "while-loops": "while loops",
  functions: "functions",
  arrays: "arrays",
  strings: "text",
  grids: "grids",
  "big-o": "Big O",
  lists: "lists",
  sorting: "sorting",
  pairs: "pairs",
  "hash-maps": "hash maps",
  sets: "sets",
  "stacks-and-queues": "stacks and queues",
  heaps: "heaps",
  recursion: "recursion",
  nodes: "linked boxes",
};
