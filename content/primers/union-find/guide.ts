import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Keeping items in groups that only ever merge, and asking fast whether two items are in the same group or how many groups there are.",
  signs: [
    "Things are linked in pairs: cables, friendships, shared emails, touching squares.",
    "It asks whether two things are connected, or how many groups there are. It does not ask for the route.",
    "Links are only added, never taken away.",
    "Being linked passes on: if a goes with b and b with c, then a goes with c.",
  ],
  same: [
    "Start with every item alone, as its own parent, and a group count equal to the number of items.",
    "For each link, find the root of both ends by walking up the parents. Point the items you passed straight at the root.",
    "If the two roots differ, hang the smaller group under the bigger one and lower the count by 1.",
    "Read the answer from the groups.",
  ],
  decide: [
    { name: "Items", ask: "What are the things I put into groups?" },
    { name: "Join", ask: "Which two belong together, and in what order do I join them?" },
    { name: "Answer", ask: "What do I read from the groups?" },
  ],
  questions: {
    "number-of-provinces": {
      about: "A table says which cities are directly linked. Cities linked directly or through others form one province. Count the provinces.",
      spot: "Links between pairs, and the question is how many groups.",
      picks: ["The cities.", "Every pair the table marks with 1, in any order.", "The number of groups left."],
      extra: "The table is the same on both sides of its diagonal, so reading the pairs where the second city comes before the first is enough.",
    },
    "redundant-connection": {
      about: "A tree had one extra edge added. The edges are listed in order. Find the edge to remove, choosing the last listed one if several would do.",
      spot: "An extra edge closes a loop, which means it links two nodes that were already connected.",
      picks: ["The nodes, numbered from 1.", "Each edge, in the order given.", "The first edge whose two ends already have the same root."],
      extra: "There is only one loop. Its edge that comes last in the list is the one that finds its ends already joined, so the first failed join is the answer.",
    },
    "number-of-operations-to-make-network-connected": {
      about: "You may unplug a cable and use it to link two other computers. Find the fewest moves to connect them all, or -1 if it can't be done.",
      spot: "Computers linked in pairs, and the goal is one single group.",
      picks: ["The computers.", "Each cable, in any order.", "The number of groups minus 1, after checking there are enough cables."],
      extra: "Connecting n computers takes at least n − 1 cables, so with fewer the answer is -1. Otherwise there are always enough spare cables inside the groups, and each move merges two groups.",
    },
    "satisfiability-of-equality-equations": {
      about: "You get statements like a==b and b!=c about one-letter names. Can numbers be given to the letters so that every statement is true?",
      spot: "Equality passes on from one letter to the next, so equal letters form groups.",
      picks: ["The 26 small letters.", "The two letters of every == statement. Do all of these before looking at any !=.", "False if the two letters of some != statement share a root, true otherwise."],
      extra: "Two passes matter. A != that looks fine early on can be broken by an == that comes later in the list.",
    },
    "accounts-merge": {
      about: "Each account has a name and some emails. Accounts sharing an email belong to one person. Return each person's name and all their emails, sorted.",
      spot: "A shared email links accounts, and the links chain together.",
      picks: ["The email addresses, each given a number the first time you see it.", "Every email in an account with the first email of that account.", "Collect the emails under each root, sort them, and put the owner's name in front."],
      extra: "Keep two tables: email to number, and email to name. Two people may share a name, so never join by name. Only a shared email joins accounts.",
    },
    "most-stones-removed-with-same-row-or-column": {
      about: "Stones sit on grid points. A stone may be removed if another remaining stone shares its row or column. How many can be removed at most?",
      spot: "Sharing a row or column links stones, and the links chain into groups.",
      picks: ["The rows and the columns that hold stones. Name them so row 2 and column 2 differ.", "For each stone, its row with its column.", "The number of stones minus the number of groups."],
      extra: "In a connected group you can remove stones from the outer ends inwards until exactly one is left. So each group keeps one stone. Each stone is a link between its row and its column, so stones in one group share a root.",
    },
    "smallest-string-with-swaps": {
      about: "You may swap the letters at certain pairs of positions, as often as you like. Return the alphabetically smallest text you can reach.",
      spot: "Swaps that share a position chain together into groups of positions.",
      picks: ["The positions in the text.", "The two positions of every allowed swap.", "The positions in each group. Sort that group's letters and put them back from left to right."],
      extra: "Within one group, repeated swaps can put the letters in any order. So each group can be sorted on its own, and its smallest letter goes to its leftmost position.",
    },
    "min-cost-to-connect-all-points": {
      about: "Join all points on a grid. A link costs the sideways distance plus the up and down distance. Find the lowest total cost that connects everything.",
      spot: "Connect everything as cheaply as possible, choosing which links to build.",
      picks: ["The points.", "Every pair of points, sorted from cheapest to dearest.", "Add up the cost of each link that really joins two groups. Stop after n − 1 such links."],
      extra: "This is Kruskal's method. A link inside one group would make a loop and adds nothing. The cheapest link between two groups is always safe to take.",
    },
    "swim-in-rising-water": {
      about: "Each square has a different height. At time t you can move between neighbouring squares of height t or less. When can you first get from top left to bottom right?",
      spot: "The water only rises, so squares only get added, and you ask when two squares become connected.",
      picks: ["The squares of the grid. Square at row r, column c gets number r × n + c.", "Open squares from lowest height to highest, joining each to its neighbours already open.", "The height at which both corners are open and share a root."],
      extra: "Handle time in order by sorting the squares by height. Check the corners after each square is opened. This also covers a grid of one square.",
    },
    "remove-max-number-of-edges-to-keep-graph-fully-traversable": {
      about: "Each edge has a type: 1 only Alice may use, 2 only Bob, 3 both. Remove as many as possible so each can still reach every node, or return -1.",
      spot: "Each person needs everything connected, and an edge inside an existing group is spare.",
      picks: ["The nodes, in two separate sets of groups: one for Alice, one for Bob.", "Shared edges first, in both sets. Then each person's own edges in their own set.", "All edges minus the edges that joined something. -1 if either person has more than one group."],
      extra: "Shared edges go first because one of them serves both people at once. Count a shared edge as used once, if it joined groups in either set.",
    },
    "checking-existence-of-edge-length-limited-paths": {
      about: "Each query gives two nodes and a limit. Is there a path between them using only edges shorter than the limit? Answer every query.",
      spot: "Only connection matters, and a bigger limit only allows more edges.",
      picks: ["The nodes.", "Sort edges by length and queries by limit. Before each query, join all edges shorter than its limit.", "Whether the query's two nodes share a root, stored at the query's original position."],
      extra: "You may answer the queries in any order, since you know them all at the start. In order of limit, no edge ever has to be taken back. Keep a place in the sorted edges and only move it forward.",
    },
  },
};
