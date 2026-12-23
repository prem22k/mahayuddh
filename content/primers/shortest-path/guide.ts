import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Finding the cheapest route when different steps cost different amounts.",
  signs: [
    "It asks for the least time, cost or effort to get from one place to another.",
    "The steps do not all cost the same.",
    "A longer route is never better than the part of it you have already walked: costs do not go down as you go on.",
    "There may be an extra limit or twist: a number of stops, a chance to multiply, a square that opens late.",
  ],
  same: [
    "Write the best known cost of every node. The start gets the starting cost, the rest are unknown.",
    "Take the waiting node with the best cost. Skip it if a better cost was already stored.",
    "For each neighbour, work out the cost of going through this node.",
    "If that beats the stored cost, store it and add the neighbour to the waiting items.",
  ],
  decide: [
    { name: "Node and moves", ask: "What is one node, and where can you go from it?" },
    { name: "Cost of a route", ask: "How does one more step change the cost, and is smaller or larger better?" },
    { name: "Answer", ask: "When do you stop, and what do you return?" },
  ],
  questions: {
    "shortest-path-in-binary-matrix": {
      about: "Find the shortest clear path from the top left to the bottom right of a grid, moving in any of 8 directions.",
      spot: "Shortest path where every step costs the same.",
      picks: ["A node is a clear square. You may move to the 8 squares around it, corners included.", "Each step adds 1. Smaller is better.", "Return the number of squares on the path, or -1. A blocked start or end means -1."],
      extra: "Equal costs mean a plain first in, first out queue already gives the best cost first. No heap is needed. The count is of squares, so the start counts as 1.",
    },
    "network-delay-time": {
      about: "A signal leaves one machine and travels one-way links that each take some time. When have all machines got it?",
      spot: "Least time from one source, with different link times.",
      picks: ["A node is a machine. You go along links leaving it.", "Add the link's time. Smaller is better.", "Finish the whole search. Return the largest best time, or -1 if some machine was never reached."],
    },
    "path-with-maximum-probability": {
      about: "Each link succeeds with some chance. Find the best chance of getting from one node to another.",
      spot: "Best route where the steps combine by multiplying.",
      picks: ["A node is a graph node. Links go both ways.", "Multiply by the link's chance. Larger is better, and the start is 1.", "Stop when the end is taken out. Return 0 if it never is."],
      extra: "A chance is at most 1, so a route can only get worse as it grows. That is what the method needs. A heap that gives the smallest item can give the largest if you store chances with a minus sign.",
    },
    "path-with-minimum-effort": {
      about: "Cross a grid of heights so that the biggest single climb or drop on the way is as small as possible.",
      spot: "A route is judged by its worst step.",
      picks: ["A node is a square. You may move to the four beside it.", "Take the larger of the cost so far and the height difference of this step. Smaller is better, and the start is 0.", "Stop when the last square is taken out and return its cost."],
    },
    "cheapest-flights-within-k-stops": {
      about: "Find the cheapest way to fly from one city to another using at most k stops.",
      spot: "Cheapest route with a limit on how many steps it may use.",
      picks: ["A node is a city. You go along one-way flights.", "Add the price. Smaller is better, but a route may use at most k + 1 flights.", "Do k + 1 rounds over all flights. Return the price of the destination, or -1."],
      extra: "The usual method keeps only the cheapest way to each city, which may use too many flights. Instead, try every flight once per round, reading from a copy of last round's prices. Each round then adds at most one flight.",
    },
    "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance": {
      about: "For each city, count the others within a given travel distance. Which city has the fewest? On a tie, take the larger number.",
      spot: "Shortest distances again, but from every city.",
      picks: ["A node is a city. Roads go both ways.", "Add the road length. Smaller is better.", "Run the search once from each city, count the cities within the limit, and keep the city with the smallest count. Use \"less than or equal\" so later cities win ties."],
      extra: "With about 100 cities you can afford one search for each. Another way, called Floyd-Warshall, tries every city as a middle stop for every pair, with three loops one inside another.",
    },
    "number-of-ways-to-arrive-at-destination": {
      about: "Count how many different routes from the first place to the last take the least possible time.",
      spot: "Shortest route, plus how many routes tie for it.",
      picks: ["A node is a junction. Roads go both ways.", "Add the road's time. Smaller is better.", "Keep a count beside each node. Return the count at the last node, as a remainder after dividing by 1,000,000,007."],
      extra: "A strictly better time copies the count of the node you came from. An equal time adds that count, and pushes nothing. The start has count 1. A node's count is complete when it is taken out, because all road times are above 0.",
    },
    "minimum-obstacle-removal-to-reach-corner": {
      about: "Cross a grid from one corner to the other, removing as few obstacles as you can.",
      spot: "Least cost, where each move costs either 0 or 1.",
      picks: ["A node is a square. You may move to the four beside it.", "Add 1 when you enter an obstacle, 0 otherwise. Smaller is better.", "Return the stored cost of the last square."],
      extra: "With only 0 and 1, use a line you can join at both ends. A cost 0 move goes to the front and a cost 1 move to the back. The line stays in cost order, so no heap is needed.",
    },
    "swim-in-rising-water": {
      about: "Water rises one level each unit of time. You can swim between squares both under water. What is the earliest time to get across?",
      spot: "The wait is set by the highest square on the route, and you choose the route.",
      picks: ["A node is a square. You may move to the four beside it.", "Take the larger of the cost so far and the height of the square you enter. The start's cost is its own height.", "Stop when the last square is taken out and return its cost."],
    },
    "minimum-cost-to-make-at-least-one-valid-path-in-a-grid": {
      about: "Each square has an arrow: 1 right, 2 left, 3 down, 4 up. Changing one costs 1. Find the least cost so following arrows leads from top left to bottom right.",
      spot: "Least number of changes on a grid: each move is free or costs 1.",
      picks: ["A node is a square. You may move to any of the four beside it.", "Add 0 if the move follows the square's arrow, 1 if not. Smaller is better.", "Return the stored cost of the last square."],
      extra: "You never change the grid. Moving against the arrow stands for changing it. A best route does not visit a square twice, so no arrow is changed twice. Use a deque, a line you can join at either end. Put free moves at the front and cost 1 moves at the back, and take from the front.",
    },
    "minimum-time-to-visit-a-cell-in-a-grid": {
      about: "Each second you must move to a neighbouring square, and a square can only be entered from a given time. When can you reach the last one?",
      spot: "Earliest arrival, where the cost of a step depends on when you take it.",
      picks: ["A node is a square. You may move to the four beside it.", "The new time is at least time + 1 and at least the square's opening time. If the gap from your time is even, add 1. Smaller is better.", "If both squares next to the start open later than 1, return -1. Otherwise return the time at the last square."],
      extra: "You cannot stand still, but you can step back and forth, which uses 2 seconds and returns you to the same square. So you can enter a neighbour after 1, 3, 5 and so on seconds. That needs one first move to exist.",
    },
  },
};
