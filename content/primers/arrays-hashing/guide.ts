import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Answering \"have I seen this before, and what did I note about it?\" at once, so you don't search through the list again for every item.",
  signs: [
    "It asks whether something appears, or appears twice.",
    "It asks how many times things appear.",
    "Things that match in some way must be grouped or checked against each other.",
    "Your first idea is a loop inside a loop that searches for a partner.",
    "The order of the items matters little, or you only need their positions.",
  ],
  same: [
    "Set up an empty memory: a set, a hash map, or a row of boxes.",
    "Take the items one at a time.",
    "Ask the memory your question about this item, then note this item down.",
    "If the question is about the whole collection, fill the memory first and then read it.",
  ],
  decide: [
    { name: "Look up by", ask: "What do I need to find again later: a value, a partner, or a label I make myself?" },
    { name: "Keep", ask: "What must I note beside it: nothing, a position, a count or a list?" },
    { name: "Ask", ask: "What question do I put to the memory, and when?" },
  ],
  questions: {
    "contains-duplicate": {
      about: "Is any number in the list there more than once?",
      spot: "\"Appears twice\" is a question about what you have already seen.",
      picks: ["The number itself.", "Nothing. A set is enough.", "Before adding each number: is it already in? If so, stop with yes."],
    },
    "valid-anagram": {
      about: "Are two words made of exactly the same letters, each the same number of times?",
      spot: "It is about counting letters, and order doesn't matter.",
      picks: ["The letter.", "A count: add 1 for the first word, take 1 away for the second.", "At the very end: is every count zero?"],
      extra: "If the two words have different lengths, the answer is no straight away.",
    },
    "two-sum": {
      about: "Find the positions of two numbers that add up to the target. Exactly one such pair exists, one position can't be used twice, and either order is accepted.",
      spot: "A search for a partner. For a number `x` the only partner that works is `target - x`.",
      picks: ["The number. You search for the partner `target - x`.", "The position of the number.", "Before storing each number: is its partner already stored? If so, give both positions."],
    },
    "isomorphic-strings": {
      about: "Two words have the same length. Can each character of the first be replaced to give the second, always the same way, with no two becoming the same one? A character may stay itself.",
      spot: "Each letter must stay matched with one partner all the way along.",
      picks: ["The letter of the first word in one map, and the letter of the second word in another.", "The partner letter on the other side.", "At each position: does either letter already have a different partner? If so, no."],
      extra: "One map is not enough. With `ab` and `cc`, each of `a` and `b` has a single partner, but both chose `c`. The second map, going backwards, catches that.",
    },
    "group-anagrams": {
      about: "Put together the words that use the same letters, each the same number of times. Every word goes in one group, and any order is accepted.",
      spot: "Grouping things that count as the same.",
      picks: ["A label made from the word: its letters in sorted order.", "A list of the words with that label.", "For each word: which list does its label belong to? Add the word there. The lists are the answer."],
      extra: "The label must be equal for words that belong together and different otherwise. Sorting the letters does that: `tea` and `eat` both give `aet`.",
    },
    "top-k-frequent-elements": {
      about: "Give the k values that appear most often, in any order. There is never a tie for the last place.",
      spot: "\"Most often\" means you have to count first.",
      picks: ["The number.", "How many times it appears.", "After counting everything: which k numbers have the largest counts?"],
      extra: "A count can't be larger than the length n. So make a row of empty lists, numbered 0 to n. Add each different number to the list whose position is its count, because several numbers may share a count. Read the lists from position n down until you have k numbers.",
    },
    "valid-sudoku": {
      about: "Check that the filled squares of a sudoku grid never repeat a digit in a row, a column or a 3 by 3 block.",
      spot: "Repeats again, checked in three kinds of group at once.",
      picks: ["The digit together with its group, written as one label such as `row 0 has 5`. Make one for its row, column and block.", "Nothing. A set is enough.", "For each filled square: is it already in any of its three groups? If so, the grid is bad."],
      extra: "Count rows and columns from 0. Divide a square's row and column by 3 and drop the remainder: the two results together name its block. Rows 3, 4 and 5 all give 1. Skip empty squares, shown as dots.",
    },
    "longest-consecutive-sequence": {
      about: "Find the length of the longest run of whole numbers that follow each other, such as 1, 2, 3, taken from a jumbled list. Repeats count once, and an empty list gives 0.",
      spot: "You keep asking \"is the next number here?\", which a set answers at once.",
      picks: ["The number.", "Nothing. Put them all in a set first.", "For each number in the set (not the list, which may repeat) with no `x - 1` there: how far can I walk `x + 1`, `x + 2` and so on? Keep the longest."],
      extra: "Walking only from the first number of a run means each number is walked over once. Without that check, one long run is walked again from every member, which is far too slow.",
    },
    "find-all-duplicates-in-an-array": {
      about: "The list has n numbers, all from 1 to n, and each appears once or twice. Give those that appear twice, using no extra storage.",
      spot: "Every value has a matching position in the list, so the list can be the memory.",
      picks: ["The value `v`, which points at box `v - 1`.", "A minus sign on that box, meaning \"v has been seen\".", "At each number: is its box already negative? If so, this value is a repeat."],
      extra: "Flipping the sign keeps the old number readable. Always drop the sign first when you read a box, because it may have been flipped earlier.",
    },
    "insert-delete-getrandom-o1": {
      about: "Build a collection with add, remove and random pick, each equally quick at any size. Add and remove say yes or no: did anything change? Every stored value is equally likely to be picked.",
      spot: "\"Is it there, and where?\" is a map lookup. Picking at random needs values in a row with no gaps.",
      picks: ["The value.", "Its position in a row of values.", "Before adding or removing: is it in the map?"],
      extra: "The map and row are saved inside the class, between calls. To remove without leaving a gap, copy the last value into the hole, update that value's position in the map, cut off the end, and last delete the removed value from the map. This order also works when the removed value is the last one. A random pick is a random position in the row.",
    },
    "first-missing-positive": {
      about: "Find the smallest whole number above zero that is not in the list, using no extra storage.",
      spot: "You ask whether 1, 2, 3 and so on are present, and the answer is at most n + 1 for n numbers.",
      picks: ["The value `v`, whose home is box `v - 1`.", "The number itself, moved into its home.", "After moving: which is the first box that doesn't hold its own number?"],
      extra: "At each box, keep swapping its number into that number's home while the number is from 1 to n and the home doesn't already hold it. Save the number in a variable first, so the home's position stays fixed while you swap. Each swap puts one number home for good. If every box is right, the answer is n + 1.",
    },
    "max-points-on-a-line": {
      about: "Given different points on a grid, find the most that lie on one straight line. A single point gives 1.",
      spot: "Points on the same line through one point share a tilt, so you group and count by tilt.",
      picks: ["The tilt from a chosen point to another: the step across and the step up, reduced.", "How many points have that tilt.", "For each chosen point, with a fresh map: what is the largest count? Add 1 for the point itself."],
      extra: "Divide both steps by their greatest common divisor (the advanced lesson shows how to find it). Flip both signs if needed, so the step across is positive, or zero with a positive step up. Join the two into one label such as `2,3`. Equal tilts now look equal, with no decimals.",
    },
  },
};
