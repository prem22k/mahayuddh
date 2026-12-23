import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Getting the sum of any stretch of neighbours from one subtraction, and counting or finding stretches with a wanted sum.",
  signs: [
    "It asks about the sum of stretches of neighbouring numbers.",
    "There are many range questions about numbers that don't change.",
    "It asks how many stretches, or the longest one, with a sum or a balance.",
    "Numbers may be negative, so a sliding window can't tell when to shrink.",
    "Each position needs something from everything before it and after it.",
  ],
  same: [
    "Walk along the numbers and keep a running total.",
    "Get a stretch by taking an earlier total away from a later one.",
    "When searching for stretches, note the starting total of 0 first, and look up earlier totals before adding the current one.",
  ],
  decide: [
    { name: "Running value", ask: "What do I build up as I walk along?" },
    { name: "Remember", ask: "What do I keep about the earlier values?" },
    { name: "Answer", ask: "How do the current and earlier values give the answer?" },
  ],
  questions: {
    "running-sum-of-1d-array": {
      about: "For each position, give the total of all numbers up to and including it.",
      spot: "It asks for the running totals themselves.",
      picks: ["The total so far.", "Only the total so far.", "Write it down at each position."],
    },
    "range-sum-query-immutable": {
      about: "The numbers are fixed. Answer many questions, each asking for the total from one position to another, including both.",
      spot: "Many range sums on numbers that never change.",
      picks: ["The total so far.", "Every total, in a list that starts with 0.", "The total up to the right end, take away the total before the left end."],
      extra: "You write a class: stored data plus the functions that use it. The function that runs when it is created builds the totals once and saves them inside. Each later question only reads them.",
    },
    "find-pivot-index": {
      about: "Find the first position where the numbers on its left add to the same as the numbers on its right. An empty side adds to 0. If there is no such position, give -1.",
      spot: "Both sides are totals of stretches.",
      picks: ["The total of everything to the left of the current position.", "The grand total of the whole list, worked out first.", "The right side is grand total minus left minus this number. If it equals left, give this position. If none does, give -1."],
      extra: "Check before adding the current number to the left total, because the number at the position belongs to neither side.",
    },
    "subarray-sum-equals-k": {
      about: "Count the stretches that add up to exactly k. Numbers may be negative.",
      spot: "How many stretches with a given sum.",
      picks: ["The total so far.", "How many times each total has appeared, starting with 0 seen once.", "Add the number of earlier totals equal to total minus k."],
    },
    "contiguous-array": {
      about: "In a list of 0s and 1s, find the length of the longest stretch with as many 0s as 1s, or 0 if there is none.",
      spot: "Longest stretch with a balance, which can be turned into a sum.",
      picks: ["The total so far, counting each 0 as -1.", "The first position of each total, with total 0 at position -1.", "If this total was seen before, the stretch since then sums to 0. Keep the longest."],
      extra: "With 0 counted as -1, equal numbers of 0s and 1s add to zero. So you want two equal totals as far apart as possible.",
    },
    "subarray-sums-divisible-by-k": {
      about: "Count the stretches whose sum can be divided by k with nothing left over.",
      spot: "How many stretches, with a rule about their sum.",
      picks: ["The remainder of the total after dividing by k.", "How many times each remainder has appeared, starting with 0 seen once.", "Add the number of earlier totals with the same remainder."],
      extra: "Two totals with the same remainder differ by a multiple of k. In C++ and Java the remainder of a negative number can be negative, so add k and take the remainder again.",
    },
    "continuous-subarray-sum": {
      about: "Is there a stretch of two or more numbers whose sum is a multiple of k? A sum of 0 counts.",
      spot: "A stretch whose sum divides by k, with a smallest length.",
      picks: ["The remainder of the total after dividing by k.", "The first position of each remainder, with remainder 0 at position -1.", "If this remainder was first seen 2 or more positions back, the answer is yes."],
      extra: "Keep the first position and never replace it: it gives the longest stretch, so it has the best chance of reaching length 2.",
    },
    "product-of-array-except-self": {
      about: "For each position, give the product of all the other numbers, without dividing.",
      spot: "Each answer combines everything on the left with everything on the right.",
      picks: ["A product in place of a total, once from the left and once from the right.", "One running product in each direction.", "Write the left product into each answer, then walk backwards and multiply in the right product."],
      extra: "Start each running product at 1, and write or multiply before taking in the current number, so the number itself is left out.",
    },
    "range-sum-query-2d-immutable": {
      about: "A grid of numbers is fixed. Answer many questions, each giving two opposite corners and asking for the total inside that rectangle, edges included.",
      spot: "Many range sums, now on a grid.",
      picks: ["The total of the rectangle from the top left corner to each square.", "All of those totals, with an extra row and column of 0s at the top and left.", "Take the total to the bottom right corner. Subtract the total ending in the row above the rectangle, and the one ending in the column left of it. Add back the one ending at both."],
      extra: "As a class, build once on creation and save the totals. To build each total: this square, plus the total above, plus the total to the left, minus the total diagonally above and left, which was counted twice.",
    },
    "car-pooling": {
      about: "Groups of riders each get on at one stop and get off at a later one. Does the car ever hold more than it has seats for?",
      spot: "Each group adds the same amount to a whole stretch of stops.",
      picks: ["The number of riders in the car, stop by stop.", "Only the changes: plus the group where it gets on, minus the group where it gets off.", "Take the running total of the changes. If it is ever above the seats, the answer is no."],
      extra: "This is prefix sums backwards. You write one change at each end of a stretch, and the running total fills in the middle. Riders getting off free their seats at that same stop.",
    },
    "number-of-submatrices-that-sum-to-target": {
      about: "Count the rectangles in a grid whose numbers add up to the target.",
      spot: "How many stretches with a given sum, in two directions.",
      picks: ["For a chosen top and bottom row, the sum of each column between them, then the running total across.", "A fresh count of earlier totals for each pair of rows, starting with 0 seen once.", "Add the number of earlier totals equal to total minus target."],
      extra: "Pick a top row, then move the bottom row down one at a time, adding that row into the column sums. Each band is now a single row, and you count stretches in it as usual.",
    },
    "maximum-sum-of-3-non-overlapping-subarrays": {
      about: "Choose three stretches of length k that don't overlap, with the largest combined total. Give where each starts, taking the earliest positions on a tie.",
      spot: "Every stretch total is one subtraction of running totals.",
      picks: ["The total of each stretch of length k, from the running totals.", "For every start, the best start at or before it, and the best start at or after it.", "Try each middle start with the best start at least k before it and the best start at least k after it."],
      extra: "Build the left list by walking forwards and replacing the best only when a total is larger. Build the right list walking backwards and replacing when it is larger or equal. Both rules keep the earliest start. Replace your final answer only when the sum is larger.",
    },
  },
};
