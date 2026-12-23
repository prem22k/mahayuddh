import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Putting jobs that have \"this before that\" rules into an order that breaks no rule, or finding out that no such order exists.",
  signs: [
    "There are rules like \"a must come before b\" or \"b needs a\".",
    "It asks for an order, or whether everything can be finished.",
    "A loop of rules would make the job impossible.",
    "Something is passed from each item to the items that depend on it, such as a finish time.",
  ],
  same: [
    "Draw an arrow for every rule, and count the arrows coming into each node.",
    "Put every node with a count of 0 in a queue.",
    "Take one out. For each node it points to, pass on what you carry and lower the count by 1.",
    "A node whose count reaches 0 joins the queue. A node that never does is in a loop, or behind one.",
  ],
  decide: [
    { name: "Arrow", ask: "What is a node, and which way does an arrow point?" },
    { name: "Carry along", ask: "What does each node pass to the nodes it points to?" },
    { name: "Answer", ask: "What do you return after the queue empties?" },
  ],
  questions: {
    "find-the-town-judge": {
      about: "Find the one person who trusts nobody and is trusted by everyone else.",
      spot: "Each trust pair is an arrow, and the answer depends on how many arrows go in and out.",
      picks: ["A node is a person. An arrow runs from the one who trusts to the one trusted.", "Nothing moves along the arrows. Only the two counts matter.", "The person with 0 arrows out and n − 1 in, or -1 if there is none."],
      extra: "This one needs only the first step, counting arrows. You never run the queue. With one person and no pairs, that person is the judge.",
    },
    "course-schedule": {
      about: "Given courses and the courses each needs first, can you take them all?",
      spot: "Prerequisites, and a loop would make it impossible.",
      picks: ["A node is a course. The arrow runs from the needed course to the one that needs it.", "Nothing extra.", "Yes if the number of courses taken out equals the total, otherwise no."],
    },
    "course-schedule-ii": {
      about: "Given courses and the courses each needs first, give an order to take them all.",
      spot: "An order is asked for directly.",
      picks: ["A node is a course. The arrow runs from the needed course to the one that needs it.", "Nothing extra. Write each course down as it comes out.", "The written order if it holds every course, otherwise an empty list."],
    },
    "find-eventual-safe-states": {
      about: "In a graph with arrows, find the nodes from which every walk must end at a dead end.",
      spot: "Loops are what make a node unsafe, and safety depends on the nodes it points to.",
      picks: ["Turn every arrow round. A node's count is now how many arrows it had going out.", "Nothing extra. Every node that comes out of the queue is safe.", "The safe nodes in increasing number order."],
      extra: "A node is safe when everything it points to is safe. Dead ends are safe at once. So work backwards from them, lowering the count of each node that points at a safe one.",
    },
    "find-all-possible-recipes-from-given-supplies": {
      about: "Some recipes need other recipes. From a list of supplies you have plenty of, which recipes can you make?",
      spot: "A recipe needs its ingredients first, which is a before and after rule.",
      picks: ["A node is a name. The arrow runs from an ingredient to the recipe that uses it. A recipe's count is its number of ingredients.", "Nothing extra. Write down each recipe whose count reaches 0.", "The recipes written down."],
      extra: "Start the queue with your supplies, not with every name that has count 0. An ingredient you do not have and cannot cook never enters, so recipes needing it never reach 0.",
    },
    "course-schedule-iv": {
      about: "A pair [a, b] means a comes first, the reverse of Course Schedule. For each query [u, v], must u come before v, directly or through others?",
      spot: "Prerequisite chains, asked about over and over.",
      picks: ["A node is a course. The arrow runs from the earlier course to the later one.", "A set, a collection with no repeats, of all courses that must come before. Add your set, and yourself, to each follower's set.", "For each question, look whether u is in v's set."],
      extra: "Work out every set once, then each question is one look up. A course's set is complete when it leaves the queue, because all arrows into it have been used.",
    },
    "minimum-height-trees": {
      about: "A tree has lines without arrows. Which nodes, used as the top, make it least tall?",
      spot: "Not a before and after rule, but the same peeling of nodes that have nothing left to wait for.",
      picks: ["A node is a tree node. Lines go both ways, and a node's count is how many lines it has.", "Nothing. Remove all the current ends together, lowering their neighbours' counts.", "Stop when 2 or fewer nodes remain. Return them."],
      extra: "The best tops are in the middle of the longest path. Queue the nodes with count 1. Each round, take only as many as the queue holds at the start, and subtract them from the nodes remaining. A neighbour joins when its count falls to 1. When 2 or fewer remain, return the queued nodes. A tree of one node returns that node.",
    },
    "parallel-courses-iii": {
      about: "Each course takes some months, any number run at once, and some must finish before others start. How long for all of them?",
      spot: "Prerequisites plus durations, asking for the earliest finish.",
      picks: ["A node is a course. The arrow runs from the earlier course to the later one.", "The finish time. A course starts at the largest finish among the courses before it, or at 0.", "The largest finish time of any course."],
    },
    "largest-color-value-in-a-directed-graph": {
      about: "Every node has a colour. Along any one path, what is the most times a single colour appears? A loop means -1.",
      spot: "A value built up along arrows, with loops ruled out.",
      picks: ["A node is a node of the graph, and arrows are as given.", "For each of 26 colours, the most times it appears on a path ending here. Add your own colour, then give each follower the larger of its count and yours, colour by colour.", "The largest count seen, or -1 if not every node came out."],
      extra: "You cannot keep only the best colour. A colour that is behind here may win later. Keep all 26 counts.",
    },
    "sort-items-by-groups-respecting-dependencies": {
      about: "Each item lists the items that must come before it. Order all items so every rule holds and each group's members stand next to each other.",
      spot: "Before and after rules, with an extra rule about keeping groups together.",
      picks: ["Two graphs. One has items. One has groups, with an arrow between groups when an item in one must come before an item in the other.", "Nothing extra. Run the whole method once on the groups and once on all the items.", "List the items group by group, in group order, keeping the item order inside each group. Return empty if either graph has a loop."],
      extra: "First give every item with group -1 a new group number of its own. Get both orders from the method, then walk the item order and drop each item into its group's box. Rules inside one group add no arrow between groups.",
    },
  },
};
