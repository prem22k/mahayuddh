import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Finding a position in sorted data, or the smallest or largest value that works, by throwing away half of what is left at every step.",
  signs: [
    "The data is sorted, or was sorted and then moved round.",
    "It asks for the smallest or largest speed, size or limit that still works, and one guess is easy to check.",
    "Looking at the middle tells you which half can be thrown away.",
    "The numbers are very large, or the question asks for O(log n) time.",
  ],
  same: [
    "Choose a range that is sure to contain the answer.",
    "Look at the middle and ask a yes or no question whose answers run no, no, then yes, yes.",
    "On yes, keep the middle and everything left of it. On no, keep only what is right of it.",
    "Stop when one candidate is left. That is the first yes.",
  ],
  decide: [
    { name: "Search over", ask: "What are the candidates, from lowest to highest?" },
    { name: "Yes when", ask: "What question about the middle turns from no to yes once?" },
    { name: "Answer", ask: "What does the first yes give you?" },
  ],
  questions: {
    "binary-search": {
      about: "Find a number in a sorted row and give its position, or −1 if it is not there.",
      spot: "Sorted, and one number to find.",
      picks: ["Every position, and one past the end.", "The number at the middle is at least the target.", "If the first yes holds the target, that position. Otherwise −1."],
      extra: "The first yes is only the first number that is big enough. Check it is inside the row before you read it, then check it equals the target.",
    },
    "search-insert-position": {
      about: "Find where a number is, or where it would go to keep the row sorted.",
      spot: "Sorted, and a place to find.",
      picks: ["Every position, and one past the end.", "The number at the middle is at least the target.", "The position of the first yes. It is the right answer whether or not the target is there."],
    },
    "sqrtx": {
      about: "Find the square root of a whole number, dropping any fraction.",
      spot: "k × k only grows as k grows, so the answers to \"too big?\" change once.",
      picks: ["The numbers from 1 to x + 1.", "middle × middle is more than x.", "The first number that is too big, minus 1."],
      extra: "You want the last number that works, so search for the first that fails and step back one. That also gives 0 when x is 0. In C++ and Java, keep `lo`, `hi` and the middle in a 64-bit type, or `x + 1` and the product overflow.",
    },
    "find-first-and-last-position-of-element-in-sorted-array": {
      about: "In a sorted row with repeats, give the first and last position of the target, or −1 and −1.",
      spot: "Sorted, and you need both edges of one block.",
      picks: ["Every position, and one past the end. Search twice.", "First search: at least the target. Second search: bigger than the target.", "The first search gives the start. The second gives one past the end, so take 1 away."],
      extra: "If the first search lands past the end, or on a different number, the target is missing. Stop there.",
    },
    "search-a-2d-matrix": {
      about: "A grid is sorted along each row, and each row starts above where the last one ended. Is the target in it?",
      spot: "Reading row after row gives one sorted list.",
      picks: ["Every cell, numbered from 0 to rows × columns, one past the end.", "The value in the middle cell is at least the target.", "Yes if the first yes is a real cell holding the target."],
      extra: "You never build the long list. Cell number i sits in row i divided by the number of columns (drop the fraction), and in the column given by the remainder.",
    },
    "find-minimum-in-rotated-sorted-array": {
      about: "A sorted row of different numbers had some of its end moved to the front. Find the smallest.",
      spot: "Still sorted in two pieces, with one break between them.",
      picks: ["Every position. The last one can always be the answer.", "The number at the middle is no bigger than the last number.", "The number at the first yes."],
      extra: "Everything before the break is bigger than the last number, and everything after the break is not. So the answers change exactly once, at the smallest value.",
    },
    "search-in-rotated-sorted-array": {
      about: "Find a target in a sorted row of different numbers that was moved round, or give −1.",
      spot: "Sorted pieces, one target, and a faster search than reading everything is wanted.",
      picks: ["First every position, to find the break. Then only the piece that can hold the target.", "First search: no bigger than the last number. Second search: at least the target.", "The position of the second search's first yes if it holds the target, otherwise −1."],
      extra: "A target no bigger than the last number can only be in the second piece, from the break to the end. A bigger one can only be in the first piece, before the break. Each piece is plainly sorted.",
    },
    "find-peak-element": {
      about: "Find any position whose number is bigger than its neighbours. Neighbours are never equal, and outside the row counts as lower than everything.",
      spot: "It wants O(log n) on a row that is not sorted, and the slope at the middle points to a peak.",
      picks: ["Every position.", "The middle number is bigger than the one after it. The last position counts as yes.", "The position of the first yes found."],
      extra: "Here the answers may change many times, yet halving still works. On yes, going left from the middle there must be a peak, because you either keep climbing or stop at one, and the edge is lower than everything. On no, the same is true to the right. So the range always holds a peak.",
    },
    "koko-eating-bananas": {
      about: "Each hour you eat up to k bananas from one pile. Find the smallest k that clears all piles within h hours.",
      spot: "\"Smallest speed that finishes\", and faster never takes longer.",
      picks: ["Speeds from 1 to the biggest pile.", "Eating at the middle speed takes h hours or fewer.", "The first speed that says yes."],
      extra: "To check a speed, give each pile its own hours: pile divided by speed, rounded up. Add them in a 64-bit number, because the total can be very large.",
    },
    "capacity-to-ship-packages-within-d-days": {
      about: "Packages are loaded in the given order, and each day's load can't pass the ship's capacity. Find the smallest capacity that ships all within the days.",
      spot: "\"Smallest capacity\", and a bigger ship never needs more days.",
      picks: ["Capacities from the heaviest package to the total weight.", "Loading with the middle capacity needs no more than the allowed days.", "The first capacity that says yes."],
      extra: "To check a capacity, go through the packages in order and add each to today's load. When the next one would not fit, start a new day with it. The lowest capacity must be the heaviest package, or that package never ships.",
    },
    "split-array-largest-sum": {
      about: "Cut a row of numbers, none negative, into k touching parts so that the largest part total is as small as possible.",
      spot: "\"Make the largest as small as possible\" means: find the smallest limit that works.",
      picks: ["Limits from the biggest single number to the total of all.", "With no part allowed over the middle limit, k parts or fewer are enough.", "The first limit that says yes."],
      extra: "This is the ship question: numbers are packages, parts are days. Fill a part until the next number would break the limit. Fewer than k parts is fine, since cutting a part again never raises the largest total.",
    },
    "median-of-two-sorted-arrays": {
      about: "Given two sorted lists, find the middle value of all their numbers together, faster than merging them.",
      spot: "Both sorted, and O(log) time is asked for.",
      picks: ["How many numbers the shorter list, A, gives to the left half: 0 up to its length.", "A's first number not taken is at least B's last number taken. Taking all of A counts as yes.", "The first yes is the right cut. Read the median from the numbers beside the cut."],
      extra: "The left half holds (total + 1) divided by 2 numbers, fraction dropped. If A gives i, B gives the rest. The median is the largest on the left. With an even total, average it with the smallest on the right. A side with no number to read is ignored.",
    },
  },
};
