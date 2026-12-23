import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Exploring things that are joined to each other, such as squares on a grid or people and friendships, by visiting each one once.",
  signs: [
    "There are things and connections between them: squares side by side, rooms and keys, cities and roads.",
    "It asks what you can reach from a starting point, or how many separate groups there are.",
    "It asks for the fewest moves, steps or minutes, and every move costs the same.",
    "Something spreads from one or many places, one step at a time.",
  ],
  same: [
    "Put the starting node or nodes in a queue and mark them seen.",
    "Take one node out and look at each of its neighbours.",
    "Add every allowed neighbour that is not seen, and mark it as it joins.",
    "When the queue is empty, start again from another unseen node if the question needs it.",
  ],
  decide: [
    { name: "Node and neighbours", ask: "What is one node, and which nodes is it joined to?" },
    { name: "Start from", ask: "Which nodes go in the queue first?" },
    { name: "Answer", ask: "What do you note down as you go, and what do you return?" },
  ],
  questions: {
    "flood-fill": {
      about: "Repaint a chosen square, and every square of its old colour that is joined to it side by side.",
      spot: "\"Joined to it\" means everything you can reach from one starting square.",
      picks: ["A node is a square. Its neighbours are the squares up, down, left and right with the old colour.", "Only the chosen square.", "Paint each square as it joins the queue. Return the grid."],
      extra: "The new paint can be your seen mark. But if the new colour equals the old one, painting marks nothing and you loop for ever. Return the grid unchanged in that case.",
    },
    "find-if-path-exists-in-graph": {
      about: "Given two-way links between numbered points, say whether you can get from one point to another.",
      spot: "A list of edges and a question about what can be reached.",
      picks: ["A node is a numbered point. First build each point's list of neighbours, adding every link in both directions.", "The source point.", "Say yes if the destination is ever reached, otherwise no."],
    },
    "keys-and-rooms": {
      about: "Each room holds keys to other rooms. Starting in room 0, can you get into every room?",
      spot: "A key is a one-way link, and you ask what can be reached from room 0.",
      picks: ["A node is a room. Its neighbours are the rooms whose keys lie inside it.", "Room 0, the only unlocked one.", "Count the rooms you mark seen. Say yes if the count equals the number of rooms."],
    },
    "number-of-islands": {
      about: "A grid holds land and water. Count the separate pieces of land, joined side by side.",
      spot: "You are asked how many groups there are.",
      picks: ["A node is a land square. Its neighbours are the land squares on its four sides.", "Scan every square. Start a new search at each land square not yet seen.", "Count how many searches you start."],
    },
    "max-area-of-island": {
      about: "A grid holds land and water. Find the number of squares in the largest island.",
      spot: "Groups of joined squares again, this time measured.",
      picks: ["A node is a land square. Its neighbours are the land squares on its four sides.", "Scan every square. Start a new search at each land square not yet seen.", "Count the squares each search marks. Return the largest count, or 0 if there is no land."],
    },
    "nearest-exit-from-entrance-in-maze": {
      about: "Find the fewest moves from the entrance of a maze to another open square on its outer edge.",
      spot: "Fewest moves, and every move costs the same.",
      picks: ["A node is an open square. Its neighbours are the open squares on its four sides.", "The entrance.", "Count moves one layer at a time. Return the count at the first edge square that is not the entrance, or -1."],
    },
    "rotting-oranges": {
      about: "Each minute, rot spreads from rotten oranges to fresh ones beside them. When is every orange rotten?",
      spot: "Something spreads from many places at once, one step each minute.",
      picks: ["A node is a square with an orange. Its neighbours are the fresh oranges on its four sides.", "Every rotten orange, all at minute 0.", "Count the layers while fresh oranges remain. Return that count, or -1 if some are never reached."],
    },
    "01-matrix": {
      about: "For every square in a grid of zeros and ones, find how many steps it is from the nearest zero.",
      spot: "The nearest of many places, asked for every square.",
      picks: ["A node is a square. All four squares beside it are neighbours.", "Every zero, all at distance 0.", "Give each square the distance of the one that added it, plus 1. Return the grid of distances."],
      extra: "Do not search from each one. Turn it round: spread from all the zeros together. The first zero to reach a square is its nearest.",
    },
    "surrounded-regions": {
      about: "Capture every group of O squares that cannot reach the edge of the board, by turning it into X. Change the board itself and return nothing.",
      spot: "Groups of joined squares, sorted by whether they can reach the border.",
      picks: ["A node is an O square. Its neighbours are the O squares on its four sides.", "Every O on the border.", "Mark everything reached as safe. Afterwards, turn every other O into X."],
      extra: "It is hard to prove that a group is trapped, but easy to find the groups that are not. Search inwards from the edge, and whatever is left over is trapped.",
    },
    "pacific-atlantic-water-flow": {
      about: "Rain flows to a neighbouring square that is no higher. The Pacific touches the top and left edges, the Atlantic the bottom and right. List the squares that drain to both.",
      spot: "Reaching the edge of a grid, asked for every square, with a rule for each step.",
      picks: ["A node is a square. From it you may step to a neighbour that is the same height or higher, because you walk against the water.", "One search from all squares on the Pacific edges, another from all on the Atlantic edges.", "Return the squares that both searches reached."],
      extra: "Searching from every square repeats work. Start at each ocean and walk uphill. Any square you reach can send its water back down that route to that ocean.",
    },
    "clone-graph": {
      about: "Make a complete separate copy of a connected graph, given one of its nodes.",
      spot: "You must visit every node and every link once, and loops are allowed.",
      picks: ["A node is a node of the graph. Its neighbours are listed on it.", "The node you are given. If there is none, return nothing.", "Keep a map from each old node to its copy. Return the copy of the start."],
      extra: "Make a copy of the start node before queueing it. The map is also the seen mark. When a neighbour is new, make its copy and queue it. Every time, seen or not, add the neighbour's copy to the current copy's neighbour list, so no link is lost.",
    },
    "word-ladder": {
      about: "Change one letter at a time to turn one word into another, using only listed words. How many words are in the shortest chain?",
      spot: "Fewest changes, where each change costs the same.",
      picks: ["A node is a word. Its neighbours are the listed words that differ in exactly one letter.", "The first word.", "Count layers. Return the number of words in the chain, which is moves plus 1, or 0 if the last word is never reached."],
      extra: "Nobody gives you the links. For each letter position, try all 26 letters and keep the results that are in the word list. First put the list in a set: a collection that tells you at once whether it holds a word.",
    },
    "shortest-path-in-a-grid-with-obstacles-elimination": {
      about: "Find the fewest moves from the top left to the bottom right of a grid, when you may remove at most k walls.",
      spot: "Fewest moves, but what you may do next depends on how many removals are left.",
      picks: ["A node is a square together with the removals still left. Entering a wall uses one, and needs one to be left.", "The top left square with k removals left.", "Count layers. Return the count when any version of the last square comes out, or -1."],
      extra: "The same square with more removals left is a different, better place to be. So mark the pair as seen, not the square alone. There are at most rows × cols × (k + 1) pairs.",
    },
  },
};
