import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Visiting a tree one level at a time, nearest first, for questions about rows, the closest node, or spreading outwards.",
  signs: [
    "The answer is grouped by level: one list or one number for each row.",
    "It asks for the nearest or shallowest node.",
    "Nodes on the same level must be compared with each other.",
    "Something spreads one step at a time from a starting node.",
  ],
  same: [
    "Put the starting node in the queue.",
    "Count the queue: that many nodes make up one level.",
    "Take that many from the front, adding each one's children to the back.",
  ],
  decide: [
    { name: "Goes in the queue", ask: "What must travel with each node?" },
    { name: "Each node", ask: "What do you do with a node as you take it?" },
    { name: "After a level", ask: "What do you save or update when the count is used up?" },
    { name: "Stop", ask: "When is the answer known?" },
  ],
  questions: {
    "average-of-levels-in-binary-tree": {
      about: "Give the average value of each level, from the top down.",
      spot: "One number for each level.",
      picks: [
        "The node.",
        "Add its value to this level's total.",
        "Save the total divided by the count. Start the next total at 0.",
        "When the queue is empty.",
      ],
      extra: "Keep decimals when you divide. In C++ or Java, values can be as large as an `int` holds, so keep the total in a `double`, or it overflows.",
    },
    "minimum-depth-of-binary-tree": {
      about: "Count the nodes on the shortest way from the root to a leaf.",
      spot: "Nearest leaf: levels come out nearest first.",
      picks: [
        "The node.",
        "If it has no children, return the current depth.",
        "Add 1 to the depth.",
        "At the first leaf. An empty tree has depth 0.",
      ],
      extra: "Start the depth at 1, for the root's level. A leaf has no children at all. A node with one child does not end a path.",
    },
    "cousins-in-binary-tree": {
      about: "Are two given values on the same level but under different parents? All values are different.",
      spot: "It asks whether two nodes share a level.",
      picks: [
        "The node.",
        "Look at its children. If one is either value, remember this node as that child's parent.",
        "If both were found, they are cousins when the parents differ. If only one was found, they are not.",
        "At the first level where either value shows up, or when the queue is empty.",
      ],
      extra: "Meet each target while you stand at its parent. Then you know both facts at once: the level, and who the parent is. The root has no parent and can never be a cousin.",
    },
    "binary-tree-level-order-traversal": {
      about: "Return the values as one list for each level, left to right.",
      spot: "The words \"level order\" say it.",
      picks: [
        "The node.",
        "Add its value to this level's list.",
        "Save the list and start a new one.",
        "When the queue is empty.",
      ],
    },
    "binary-tree-right-side-view": {
      about: "Looking at the tree from the right, list the value you can see on each level.",
      spot: "One node from each level.",
      picks: [
        "The node.",
        "If it is the last one of this level's count, save its value.",
        "Nothing more.",
        "When the queue is empty.",
      ],
      extra: "Following right links only is wrong: a level may reach deepest on the left side, and that node is then the one you see.",
    },
    "binary-tree-zigzag-level-order-traversal": {
      about: "List the levels, reading the first left to right, the next right to left, and so on turn by turn.",
      spot: "Level lists with a changing reading direction.",
      picks: [
        "The node. Always add the left child first.",
        "Add its value to this level's list.",
        "Turn the list backwards if it is a backwards turn, save it. Then switch direction for the next level.",
        "When the queue is empty.",
      ],
      extra: "Never change the order children join the queue. That alters the next level, not the one you are reading.",
    },
    "find-largest-value-in-each-tree-row": {
      about: "Give the largest value on each level.",
      spot: "One number for each row.",
      picks: [
        "The node.",
        "Keep the larger of its value and the best so far in this level.",
        "Save the best. Start the next level from nothing.",
        "When the queue is empty.",
      ],
      extra: "Values may be negative, so don't start the best at 0. Start with the first value of the level or something lower than any value.",
    },
    "maximum-level-sum-of-a-binary-tree": {
      about: "Which level has the largest total? The root's level is number 1. On a tie, give the smallest number.",
      spot: "Whole levels are compared with each other.",
      picks: [
        "The node.",
        "Add its value to this level's total.",
        "If the total is strictly larger than the best so far, keep it and this level's number.",
        "When the queue is empty.",
      ],
      extra: "Use \"larger than\", not \"larger or equal\", so the first of two equal levels stays. Totals can all be negative, so don't start the best at 0.",
    },
    "even-odd-tree": {
      about: "Counting levels from 0, even levels need odd values growing left to right. Odd levels need even values shrinking. Does the tree obey?",
      spot: "A rule between neighbours on the same level.",
      picks: [
        "The node.",
        "Check odd or even, then compare with the previous value on this level.",
        "Flip to the other rule and forget the previous value.",
        "At the first break, the answer is no. If the queue empties, yes.",
      ],
      extra: "\"Growing\" and \"shrinking\" are strict, so two equal neighbours break the rule. Remember one value, the one taken just before.",
    },
    "maximum-width-of-binary-tree": {
      about: "Find the widest level, measured from its leftmost node to its rightmost, counting the empty places between them.",
      spot: "A measure across each level.",
      picks: [
        "The node and its position number. The root is 0, and position p has children at 2p and 2p + 1.",
        "Note the first and last position on the level.",
        "Keep the bigger of the best and last minus first plus 1.",
        "When the queue is empty.",
      ],
      extra: "The positions are the ones a full tree would have, so gaps are counted without storing them. They double on every level. In C++ or Java, subtract the level's first position from each one before doubling, so the numbers stay small.",
    },
    "all-nodes-distance-k-in-binary-tree": {
      about: "Given one node in the tree, list the values of all nodes exactly k links away from it.",
      spot: "Distance in links, from a node that need not be the root.",
      picks: [
        "The node. Start with the given node, and keep a seen set.",
        "Add its unseen children and parent.",
        "Count one more link travelled.",
        "After k passes. What is left in the queue is the answer.",
      ],
      extra: "Links run downward only, so first walk the tree and record each node's parent. The seen set stops you going back the way you came.",
    },
    "amount-of-time-for-binary-tree-to-be-infected": {
      about: "A sickness starts at the node with a given value and spreads to all linked nodes each minute. How many minutes until everyone has it?",
      spot: "Spreading one step at a time from a starting point.",
      picks: [
        "The node, starting at the one with the given value, with a seen set.",
        "Add its unseen children and parent.",
        "Count one minute.",
        "When the queue is empty.",
      ],
      extra: "Record each node's parent first, and find the starting node on the same walk. The first pass is the start itself, at minute 0, so the answer is one less than the number of passes.",
    },
    "vertical-order-traversal-of-a-binary-tree": {
      about: "List the values column by column from left to right. Inside a column go top to bottom, and at the same row and column put the smaller first.",
      spot: "Every node has a place, and the output is grouped by it.",
      picks: [
        "The node with its row and column. A left child is one column lower, a right child one higher, both one row down.",
        "File the pair of row and value under its column.",
        "Nothing.",
        "When the queue is empty. Then take columns from smallest to largest and sort each by row, then value.",
      ],
      extra: "Level order alone does not settle two nodes at the same spot: they need sorting by value. That is why you store the row with each value and sort at the end.",
    },
    "serialize-and-deserialize-binary-tree": {
      about: "Write a tree as one string, and later rebuild exactly the same tree from that string.",
      spot: "The text can list the tree level by level.",
      picks: [
        "The node. When writing, empty places go in too.",
        "Writing: add the value, or a mark for empty. Reading: give this node its next two items as children.",
        "Nothing. Levels need no marking here.",
        "When the queue is empty.",
      ],
      extra: "Without marks for empty places, different shapes give the same text. Writing: queue both children of every real node, empty or not. Reading: the first item is the root. Each node taken from the queue uses the next two items, and only real children join. Handle the empty tree, and keep a separator between numbers.",
    },
  },
};
