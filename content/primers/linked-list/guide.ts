import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Working on a chain where each item only knows the next one: finding a place in it, or changing who points to whom, without copying it.",
  signs: [
    "You are given the first node of a linked list.",
    "It wants a place you can't jump to, such as the middle, the nth from the end, or where a loop starts.",
    "It asks you to reverse, reorder, join, split or remove nodes.",
    "It asks for little extra memory, so copying the values out is not wanted.",
  ],
  same: [
    "Put your names on their starting nodes. Add a spare node in front if the first node could change.",
    "Each turn, save any link you are about to overwrite, do the work, then move the names on.",
    "Stop when the leading name runs out, then join the pieces and hand back the right node.",
  ],
  decide: [
    { name: "Names", ask: "Which nodes must I keep a name on, and do I need a spare node in front?" },
    { name: "Each turn", ask: "What moves, and which link changes?" },
    { name: "Finish", ask: "When do I stop, and what do I hand back?" },
  ],
  questions: {
    "reverse-linked-list": {
      about: "Turn a linked list around so the last node comes first.",
      spot: "Every link has to point the other way.",
      picks: ["The node being turned, the node before it, and a saved copy of the next one.", "Save the next node, point this node back, move both names on.", "Stop when there is no node left to turn. Hand back the node before, which is the new first one."],
    },
    "merge-two-sorted-lists": {
      about: "Join two sorted lists into one sorted list.",
      spot: "Two chains, each in order, to be relinked into one.",
      picks: ["The front node of each list, the last node of the answer, and a spare node in front of the answer.", "Hang the smaller front node after the last one. Move on in that list, and move the last name.", "Stop when either list is empty. Hang on what is left of the other, and hand back the node after the spare one."],
    },
    "middle-of-the-linked-list": {
      about: "Find the middle node. With two middles, give the second.",
      spot: "A place you can't jump to, because the length is unknown.",
      picks: ["A slow name and a fast name, both on the first node.", "Slow moves one node, fast moves two. No link changes.", "Stop when fast is off the end or on the last node. Hand back the slow node."],
    },
    "linked-list-cycle": {
      about: "Does the list run round in a circle and never end?",
      spot: "A loop in the chain, and no memory to spare for a list of visited nodes.",
      picks: ["A slow name and a fast name.", "Slow moves one node, fast moves two. Then ask whether they are on the same node.", "Same node means yes. Fast running off the end means no."],
    },
    "remove-nth-node-from-end-of-list": {
      about: "Remove the node that is nth counting from the end.",
      spot: "A place counted from the end of a chain you can only walk forwards.",
      picks: ["A spare node in front, and two names, lead and trail, both starting on it.", "First move lead n nodes ahead. Then move both one node at a time.", "Stop when lead is on the last node. Trail is now right before the target, so link past it. Hand back the node after the spare one."],
      extra: "The gap between the two names never changes. So when one reaches the end, the other is exactly that far behind it. The spare node makes removing the first node work like any other.",
    },
    "linked-list-cycle-ii": {
      about: "If the list runs in a circle, give the node where the circle begins.",
      spot: "A loop, and the question asks where it starts.",
      picks: ["A slow name and a fast name, later both moving slowly.", "First one node against two until they meet. Then put slow back on the first node and move both by one.", "The node where they meet the second time is the answer. If fast runs off the end, there is no loop: hand back empty."],
      extra: "At the first meeting, the extra distance fast walked is a whole number of laps. So the walk from the first node to the loop's start has the same length as some walk from the meeting node to that start.",
    },
    "palindrome-linked-list": {
      about: "Do the values read the same from both ends?",
      spot: "You must compare front with back, but the links only go forwards.",
      picks: ["Slow and fast to find the middle, then the three reversing names, then one name in each half.", "Find the middle, turn the back half around, then step through both halves comparing values.", "Stop when the turned half runs out. Any different pair means no, otherwise yes."],
      extra: "Turn around from the slow node to the end. With an odd length, the turned half holds the middle node, which is compared with itself and does no harm.",
    },
    "reverse-linked-list-ii": {
      about: "Turn around only the nodes from position left to position right.",
      spot: "Reversing again, but with untouched pieces on each side.",
      picks: ["A spare node in front, the node right before the stretch, then the three reversing names.", "Walk to the node before the stretch. Then turn exactly right − left + 1 links.", "Join the node before to the stretch's new front, and the stretch's new end to the first untouched node. Hand back the node after the spare one."],
      extra: "The node right before the stretch still points at the stretch's old first node, which is now its end. Use that to hang on the rest first, then change the node before.",
    },
    "reorder-list": {
      about: "Rearrange into first, last, second, second from last, and so on.",
      spot: "Front and back are taken in turns, and you can't walk backwards.",
      picks: ["Slow and fast for the middle, the reversing names, then one name in each half.", "Cut after the middle, turn the back half around, then link one node from each half in turn.", "Stop when the back half runs out. The list is changed in place."],
      extra: "For the middle, move only while fast has two more nodes ahead of it, so slow ends on the last node of the front half. Set that node's next to empty. Save both next nodes before each weaving step.",
    },
    "add-two-numbers": {
      about: "Two lists hold the digits of two numbers, ones digit first. Give their sum as a list.",
      spot: "A new list is built node by node from two others.",
      picks: ["One name in each list, the last node of the answer, a spare node in front, and the carry.", "Add the two digits and the carry. Attach a node with the ones digit, and carry the rest.", "Stop only when both lists are done and the carry is 0. Hand back the node after the spare one."],
      extra: "The digits are stored in the order you add them by hand, so never reverse. A list that has run out counts as 0. 99 plus 1 needs a last node made from the carry alone.",
    },
    "sort-list": {
      about: "Sort the values of a linked list into rising order.",
      spot: "Sorting a chain, where you can't jump to a position but can split and join it.",
      picks: ["Slow and fast to find the middle, then the merging names.", "Cut at the middle, sort each half with the same method, then merge the two.", "A list of 0 or 1 node is already sorted. Hand it back as it is."],
      extra: "A function that calls itself on smaller pieces is called recursion. Start fast one node ahead of slow and move while fast and the node after it exist. A list of two then splits into one and one. Otherwise the pieces never get smaller.",
    },
    "reverse-nodes-in-k-group": {
      about: "Turn the list around in groups of k. A last group with fewer than k stays as it is.",
      spot: "The same reversing, repeated on stretches that must be joined up.",
      picks: ["A spare node in front, the node before the current group, and the reversing names.", "First look k nodes ahead. If they exist, turn those k links and join the group to both sides.", "Stop when fewer than k nodes are left. Hand back the node after the spare one."],
      extra: "The group's old first node ends up last. Remember it before turning: it becomes the node before the next group. Counting first means a short group is never touched.",
    },
    "find-the-duplicate-number": {
      about: "An array of n + 1 numbers, each from 1 to n, has one value that appears twice or more. Find it without changing the array or using extra memory.",
      spot: "Every value is a valid box number, so it can be read as a link.",
      picks: ["A slow name and a fast name, each holding a box number, both starting at box 0.", "Slow takes one link, fast takes two, where the link from box i goes to box `nums[i]`. Then put slow back on box 0 and move both by one.", "Where they meet the second time is the repeated number."],
      extra: "No value is 0, so box 0 is outside every loop. Boxes holding the same value all link to the box with that number, so it is where the loop is entered. Move before the first comparison, since both start together.",
    },
  },
};
