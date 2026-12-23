import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Answering a question about a whole tree by asking the same question of each child and combining what they say.",
  signs: [
    "You are given the root of a binary tree and asked for one number, a yes or no, or a changed tree.",
    "A node's answer can be worked out from its left and right children's answers.",
    "It talks about paths from the root, or about what lies above a node.",
    "It asks about heights, sums, or whether two shapes match.",
  ],
  same: [
    "An empty place gets a ready answer.",
    "Call the same function on the left child and the right child.",
    "Use the node and the two answers to build what this node hands up.",
  ],
  decide: [
    { name: "Pass down", ask: "What must a node be told about the path above it?" },
    { name: "Empty place", ask: "What is the answer for no node at all?" },
    { name: "Send up", ask: "What does the parent need from each child?" },
    { name: "Answer", ask: "Where does the final answer come from?" },
  ],
  questions: {
    "maximum-depth-of-binary-tree": {
      about: "Count the nodes on the longest way from the root down to a leaf.",
      spot: "A height of the whole tree, built from the heights of its two sides.",
      picks: ["Nothing.", "0.", "1 plus the taller of the two sides.", "Whatever the root sends up."],
    },
    "invert-binary-tree": {
      about: "Turn the tree into its mirror image and return the root.",
      spot: "The mirror of a tree is made from the mirrors of its two sides.",
      picks: [
        "Nothing.",
        "An empty place.",
        "This node, after its two children have changed places.",
        "The root that comes back.",
      ],
      extra: "You change the tree while you walk it. Invert both sides and swap them at this node. Get both results, or save the old left child, before you write over either link, or one side is lost.",
    },
    "same-tree": {
      about: "Do two trees have the same shape and the same values in the same places?",
      spot: "Two trees match only if their roots match and both pairs of sides match.",
      picks: [
        "Nothing. Each call gets one node from each tree.",
        "Two empty places match. One empty and one not do not.",
        "Yes if the two values are equal and both pairs of children say yes.",
        "What the two roots send up.",
      ],
      extra: "The function takes two nodes and steps through both together: left with left, right with right. Check for empty places before reading any value.",
    },
    "path-sum": {
      about: "Is there a path from the root to a leaf whose values add up to the target?",
      spot: "Root-to-leaf path with a sum.",
      picks: [
        "The amount still needed, after subtracting this node.",
        "No.",
        "Yes if either child says yes. A leaf says yes when nothing is still needed.",
        "What the root sends up.",
      ],
      extra: "Decide at leaves only. A node with one child has one empty side, and treating that as the end of a path gives a false yes. Values can be negative, so never give up early because the total has passed the target.",
    },
    "diameter-of-binary-tree": {
      about: "Find the number of links on the longest path between any two nodes.",
      spot: "Every path bends at one highest node, and uses the height of each side there.",
      picks: [
        "Nothing.",
        "Height 0.",
        "1 plus the taller side.",
        "The largest left height plus right height seen at any node.",
      ],
    },
    "balanced-binary-tree": {
      about: "Is it true at every node that the two sides differ in height by at most 1?",
      spot: "A rule about heights that must hold at each node.",
      picks: [
        "Nothing.",
        "Height 0.",
        "The height, or −1 if something below already breaks the rule.",
        "Yes if the root does not send −1.",
      ],
      extra: "A height is never negative, so −1 is free to mean \"broken\". If either child sends −1, or the two heights differ by 2 or more, send −1 on. One walk does both jobs, with no separate height function.",
    },
    "subtree-of-another-tree": {
      about: "Does the big tree contain a node whose whole branch looks exactly like the small tree?",
      spot: "\"Looks exactly like\" is the same-tree check, tried at every node.",
      picks: [
        "Nothing. The small tree stays the same.",
        "No, the small tree was not found here.",
        "Yes if the branch starting here matches, or either child says yes.",
        "What the root sends up.",
      ],
      extra: "Write two recursive functions. One compares two trees node by node, as in the same-tree question. The other visits each node of the big tree and calls the first. A match must include everything below, down to the empty places.",
    },
    "count-good-nodes-in-binary-tree": {
      about: "Count the nodes that have no larger value anywhere on the way from the root to them.",
      spot: "Whether a node counts depends on what is above it.",
      picks: [
        "The largest value seen so far on this path.",
        "0 good nodes.",
        "The counts from both sides, plus 1 if this node is at least the value passed down.",
        "What the root sends up.",
      ],
      extra: "Each call gets its own copy of the largest value, so one branch can't affect another. Start with the root's value, or something lower than any value.",
    },
    "path-sum-ii": {
      about: "List every root-to-leaf path whose values add up to the target.",
      spot: "Root-to-leaf paths again, but now you must give the paths themselves.",
      picks: [
        "The amount still needed, and the list of values on the way here.",
        "Nothing to add.",
        "Nothing. Answers are saved as they are found.",
        "The saved list of paths.",
      ],
      extra: "Keep one shared list. Add the node's value on the way down and remove it after both children return, so it always holds the current path. At a leaf with nothing still needed, save a copy, because the list will keep changing.",
    },
    "lowest-common-ancestor-of-a-binary-tree": {
      about: "Find the deepest node that has both of two given nodes at or below it.",
      spot: "A meeting point: each side reports what it contains.",
      picks: [
        "The two nodes you are looking for.",
        "Found nothing.",
        "This node if it is one of the two. If both children found something, this node. Otherwise what was found.",
        "What the root sends up.",
      ],
      extra: "The first node to hear from both sides is the meeting point. A node that is one of the two can answer at once: both are promised to be in the tree, so if the other is below, this node is still right. Compare nodes, not paths.",
    },
    "construct-binary-tree-from-preorder-and-inorder-traversal": {
      about: "You get the values of a tree listed in two orders, with no repeats. Rebuild the tree.",
      spot: "A tree is a root plus two smaller trees, so build those the same way.",
      picks: [
        "The stretch of the inorder list this branch owns.",
        "An empty stretch makes no node.",
        "The new node, with both children attached.",
        "The node built for the whole list.",
      ],
      extra: "Preorder lists a node, then its left side, then its right side. Inorder lists left, node, right. So take preorder values one by one as roots. Find the root in the inorder list: everything before it is the left side, everything after is the right. Build left first. A table from value to position saves searching.",
    },
    "house-robber-iii": {
      about: "Each node holds money. Take the most you can without taking both a node and its child.",
      spot: "A choice at each node that depends on the choices below it.",
      picks: [
        "Nothing.",
        "0 if taken and 0 if left.",
        "Two numbers: taking this node adds its children's left-alone numbers. Leaving it adds the better number of each child.",
        "The bigger of the root's two numbers.",
      ],
      extra: "One number is not enough, because the parent needs to know what happens if this child is not taken. Sending both avoids working out the same branch twice.",
    },
    "binary-tree-maximum-path-sum": {
      about: "Find the largest total of values along any path. It must hold at least one node, and may start and end anywhere.",
      spot: "The longest-path question with values added up in place of links.",
      picks: [
        "Nothing.",
        "0.",
        "The node plus the better of its two sides, where a side below 0 counts as 0.",
        "The largest node plus both sides seen at any node.",
      ],
      extra: "A side that adds a negative total is left out. The parent can use only one side, but the path bending here may use both, so record one thing and return another. Start the best very low: all values may be negative.",
    },
    "binary-tree-cameras": {
      about: "A camera on a node watches it, its parent and its children. Use as few as possible to watch every node.",
      spot: "Each node's choice depends on what its children still need.",
      picks: [
        "Nothing.",
        "Watched, with no camera.",
        "One of three states: needs a camera, has one, or is watched.",
        "The number of cameras placed, plus 1 if the root still needs one.",
      ],
      extra: "In this order: if a child needs a camera, put one here and count it. Else if a child has one, this node is watched. Else it needs one. Cameras then go as high as they can while still covering what is below, and a camera one level above a leaf covers more than one on the leaf.",
    },
  },
};
