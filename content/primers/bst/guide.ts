import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Using the rule of a binary search tree, smaller on the left and bigger on the right, to skip parts of the tree or to read it in sorted order.",
  signs: [
    "The problem says binary search tree, or builds one from sorted values.",
    "You must find, add or remove a value, or find where two values part.",
    "It asks about order: kth smallest, next value, or a range.",
    "You must check whether a tree obeys the rule, or repair one.",
  ],
  same: [
    "Start at the root.",
    "Use the rule, smaller on the left and bigger on the right, to decide which side can matter.",
    "Go only there, and stop at an empty place.",
  ],
  decide: [
    { name: "Go", ask: "One side, both sides, or in sorted order?" },
    { name: "Carry", ask: "What must you keep with you as you move?" },
    { name: "At a node", ask: "What do you do with the node in front of you?" },
    { name: "Answer", ask: "What do you hand back at the end?" },
  ],
  questions: {
    "search-in-a-binary-search-tree": {
      about: "Find the node holding a given value, and return it.",
      spot: "One value to find in a search tree.",
      picks: [
        "One side: smaller values left, bigger right.",
        "Nothing.",
        "Compare the value you want with the node's value. Stop if equal.",
        "The node found, with everything below it, or empty.",
      ],
    },
    "insert-into-a-binary-search-tree": {
      about: "Put a new value into the tree so it still obeys the rule. The value is not already there.",
      spot: "Adding a value is searching for it until you fall off.",
      picks: [
        "One side, as in a search.",
        "The node you are standing on.",
        "If the side you want is empty, attach the new node there.",
        "The root. For an empty tree, the new node is the root.",
      ],
    },
    "range-sum-of-bst": {
      about: "Add up every value from low to high, ends included.",
      spot: "A range of values in a search tree.",
      picks: [
        "Right only if the node is below low, left only if above high, otherwise both.",
        "The two ends of the range.",
        "Add the value if it is inside the range.",
        "The total.",
      ],
      extra: "A node below the range has a left branch that is even smaller, so the whole branch can be skipped. The same holds on the other side.",
    },
    "validate-binary-search-tree": {
      about: "Does the tree really obey the rule at every node? Equal values are not allowed.",
      spot: "You are asked to check the rule itself.",
      picks: [
        "Both sides.",
        "The lowest and highest value this node may have.",
        "Fail if the value is not strictly between them. The node becomes the upper limit on the left and the lower limit on the right.",
        "Yes if every node passes.",
      ],
      extra: "Start with no limits. A node may hold the smallest or largest `int`, so use a wider number type or an empty marker for no limit.",
    },
    "lowest-common-ancestor-of-a-binary-search-tree": {
      about: "Find the lowest node that has both of two given nodes at or below it.",
      spot: "A meeting point in a tree sorted by value.",
      picks: [
        "One side, while both values are on it.",
        "The two values.",
        "If both are smaller go left, if both are bigger go right, otherwise stop.",
        "The node where you stopped.",
      ],
      extra: "Where the two values part, one lies to each side, or one is the node itself. No lower node can hold both.",
    },
    "kth-smallest-element-in-a-bst": {
      about: "Give the kth smallest value in the tree, counting from 1.",
      spot: "A rank in sorted order.",
      picks: [
        "In sorted order.",
        "A stack of nodes, and how many are still to count.",
        "Take the top of the stack, lower the count, then stack its right child and that child's left edge.",
        "The value where the count reaches 0.",
      ],
      extra: "A stack is a pile where you add and take only at the top. Go left as far as possible, piling nodes, and the top is the smallest not yet taken. Stop at k without reading the rest.",
    },
    "convert-sorted-array-to-binary-search-tree": {
      about: "Build a binary search tree from a sorted list of different numbers. At every node, the two sides may differ in height by at most 1.",
      spot: "Sorted data going into a search tree.",
      picks: [
        "Both sides.",
        "The first and last position of the part of the list this branch owns.",
        "Make the middle value the node. Build the left child from the part before it and the right child from the part after.",
        "The node built for the whole list. An empty part gives an empty place.",
      ],
      extra: "Here you build the tree instead of walking it. The middle value leaves two halves of nearly equal size, so heights differ by at most 1. Either middle is fine when there are two.",
    },
    "delete-node-in-a-bst": {
      about: "Remove the node with a given value, if it exists, keeping the rule. Return the root.",
      spot: "Removing a value from a search tree.",
      picks: [
        "One side until the value is found.",
        "The value to remove.",
        "Attach whatever the call on that side returns. On the match, hand back the replacement.",
        "The root of the changed tree.",
      ],
      extra: "With at most one child, hand that child to the parent. With two, copy in the smallest value of the right branch (go right once, then left while you can), then delete that value there. An empty place returns empty.",
    },
    "trim-a-binary-search-tree": {
      about: "Remove every value outside a given range. The values that stay keep their order above and below.",
      spot: "A range, and a tree that changes shape.",
      picks: [
        "One side if the node is outside the range, both if inside.",
        "The two ends of the range.",
        "Below the range: return the trimmed right branch. Above: the trimmed left branch. Inside: trim both and attach them.",
        "The new root.",
      ],
      extra: "A node below the range takes its whole left branch with it, but its right branch may hold good values. So return that side's result in its place.",
    },
    "binary-search-tree-iterator": {
      about: "Build an object that hands out the tree's values from smallest to largest, one per call, and says whether any are left.",
      spot: "Sorted order, one value at a time.",
      picks: [
        "In sorted order, pausing between calls.",
        "A stack of nodes kept inside the object.",
        "Take the top, then stack its right child and that child's left edge.",
        "The value taken. Any are left while the stack is not empty.",
      ],
      extra: "This is the sorted walk with your own stack, cut into one step per call. At the start, stack the root and everything down its left edge. Each node goes on once, so calls cost a small constant on average, and memory is the tree's height.",
    },
    "recover-binary-search-tree": {
      about: "Exactly two values in a search tree were swapped. Put them back without changing the shape.",
      spot: "A search tree that breaks its own rule.",
      picks: [
        "In sorted order.",
        "The node visited just before, and the two wrong nodes.",
        "If the previous value is bigger, keep the earlier node the first time, and keep the current node every time.",
        "Swap the values of the two nodes kept.",
      ],
      extra: "Walk left branch, node, right branch, with a stack as in the kth smallest question. A good tree read this way only goes up. A swap makes one or two drops. The first wrong node is the bigger one of the first drop, the second is the smaller one of the last drop.",
    },
    "maximum-sum-bst-in-binary-tree": {
      about: "In a plain binary tree, find the largest total of any branch that is itself a binary search tree. An empty one counts as 0.",
      spot: "It asks which branches obey the rule.",
      picks: [
        "Both sides, children before the node.",
        "Nothing downward. Each child reports back.",
        "Check both children obey the rule and the value is strictly between the left largest and the right smallest.",
        "The largest good total seen, or 0.",
      ],
      extra: "Each branch reports whether it obeys the rule, its smallest, largest and total, so one visit per node is enough. A broken branch breaks every branch above it. An empty branch obeys, with total 0, smallest infinity and largest minus infinity. Start the best at 0.",
    },
  },
};
