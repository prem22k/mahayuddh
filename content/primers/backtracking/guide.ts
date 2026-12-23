import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Listing every arrangement or finding one that follows the rules, by building it one choice at a time and undoing choices.",
  signs: [
    "It says all, every or list each one, or asks you to fill a puzzle.",
    "An answer is built from a series of choices.",
    "The input is small, often 20 items or fewer, because the number of answers grows very fast.",
    "Some half built answers can already be thrown away.",
  ],
  same: [
    "If what you have built is a finished answer, save a copy of it, or report success.",
    "Otherwise go through the choices for the next step, skipping the ones not allowed.",
    "Make one choice, and mark whatever it uses up.",
    "Call the same function to make the choices after it.",
    "Take the choice back and remove its mark, then try the next one.",
  ],
  decide: [
    { name: "Choices", ask: "What can I pick at this step?" },
    { name: "Skip or stop", ask: "Which choices break a rule or repeat earlier work?" },
    { name: "Save when", ask: "When is what I have built a finished answer?" },
  ],
  questions: {
    subsets: {
      about: "You get different numbers. List every group you can pick from them, including the empty one.",
      spot: "Every possible selection, and order inside a selection does not matter.",
      picks: ["Any number at a later position than the last one picked.", "Earlier positions are never offered, so no group appears twice.", "Every time, including the empty start."],
      extra: "Pass a `start` position to each call. After picking position `i`, the next call starts at `i + 1`.",
    },
    combinations: {
      about: "List every way to choose k of the numbers 1 to n.",
      spot: "All selections of a fixed size.",
      picks: ["Any number larger than the last one picked.", "Smaller numbers are never offered. You may also stop when too few numbers are left to reach k.", "The path holds exactly k numbers. Then return."],
    },
    "letter-combinations-of-a-phone-number": {
      about: "Each digit 2 to 9 stands for a few letters, as on an old phone. List every word the given digits could spell.",
      spot: "Every way of picking one letter for each digit.",
      picks: ["The letters on the key of the digit at the current position.", "Nothing is skipped.", "One letter has been picked for every digit."],
      extra: "The call keeps track of which digit it is on, and moves to the next digit each time. Store the digit to letters table first. If there are no digits, return an empty list, not a list with an empty word.",
    },
    permutations: {
      about: "List every order of a set of different numbers.",
      spot: "All orderings, so [1, 2] and [2, 1] both count.",
      picks: ["Any number, from the start of the list.", "Skip a number already in the path.", "The path holds all the numbers."],
      extra: "Keep a true or false mark for each position. Set it when you choose, and clear it when you take the choice back.",
    },
    "subsets-ii": {
      about: "Like listing every group of numbers, but the input has repeated values and no group may be listed twice.",
      spot: "All selections, with equal values in the input.",
      picks: ["Any value at a later position than the last one picked.", "After sorting, skip a value equal to the one before it in this same loop.", "Every time."],
      extra: "Sort first. The skip test is `i > start and nums[i] == nums[i - 1]`. Using `i > 0` instead would also stop you taking two equal values one after the other.",
    },
    "combination-sum": {
      about: "Different positive numbers and a target. List every selection adding up to the target, using any number as often as you like.",
      spot: "Every selection that meets a total.",
      picks: ["The current number again, or any later one.", "After sorting, stop the loop when a number is bigger than what is still needed.", "What is still needed is 0."],
      extra: "To allow reuse, the next call starts at `i`, not `i + 1`.",
    },
    "combination-sum-ii": {
      about: "Numbers, some repeated, and a target. Use each position at most once and list every different selection that adds up to the target.",
      spot: "Every selection meeting a total, from input with repeats.",
      picks: ["Any later position.", "After sorting, skip a value equal to the one before it in this loop, and stop when a value is too big.", "What is still needed is 0."],
      extra: "The next call starts at `i + 1`, so each position is used once. The repeat test is `i > start and nums[i] == nums[i - 1]`, which still allows equal values deeper down.",
    },
    "permutations-ii": {
      about: "List every different order of numbers that contain repeats.",
      spot: "All orderings, with equal values.",
      picks: ["Any position not yet used.", "After sorting, skip a value equal to the one before it while that earlier one is unused.", "The path holds all the numbers."],
      extra: "This forces equal values to be used from left to right. Two copies of 1 then can never swap places and make the same order twice. Keep the used marks as well.",
    },
    "generate-parentheses": {
      about: "List every correctly matched text made of n opening and n closing brackets.",
      spot: "Every valid string, built one character at a time.",
      picks: ["An opening or a closing bracket.", "Open only while fewer than n are open so far. Close only while more have been opened than closed.", "The text has length 2n."],
      extra: "Pass the two counts, opened and closed, to each call. With these two rules every finished text is correct, so nothing needs checking at the end.",
    },
    "palindrome-partitioning": {
      about: "List every way to cut a word into pieces that each read the same forwards and backwards.",
      spot: "Every way to split a string under a rule.",
      picks: ["Where the next piece ends, from one letter up to the rest of the word.", "Skip a piece that does not read the same backwards.", "The next piece would start past the end of the word."],
      extra: "The choice is a cut point. Each call gets the position where the next piece starts, takes the letters up to the chosen end, and calls itself from that end.",
    },
    "word-search": {
      about: "Can a word be traced in a letter grid, moving up, down, left or right, without using a square twice?",
      spot: "A path built one step at a time, where a bad start must be given up.",
      picks: ["The four neighbouring squares. Every square may be the first.", "Stop if off the grid, already used, or the wrong letter.", "The last letter of the word has matched. Return true at once."],
      extra: "Tell each call which letter of the word it needs next. Mark a square by writing a symbol such as `#` over it, and put the letter back afterwards. The function returns true or false, and stops trying as soon as one direction returns true.",
    },
    "n-queens": {
      about: "Place n queens on an n by n board so no two share a row, column or diagonal. List every such board.",
      spot: "All ways to place pieces under rules.",
      picks: ["A column for the queen in the current row.", "Skip a column or diagonal that already has a queen.", "Every row has a queen. Draw the board and save it."],
      extra: "One queen per row handles rows. Keep three sets: used columns, used row − column values, and used row + column values. Squares on one diagonal share one of those two numbers, so each check is instant.",
    },
    "sudoku-solver": {
      about: "Fill the empty squares so each row, column and 3 by 3 box holds the digits 1 to 9 once. Change the board itself.",
      spot: "A puzzle filled one square at a time, where a wrong digit shows up later.",
      picks: ["Digits 1 to 9 for the next empty square.", "Skip a digit already in that row, column or box.", "No empty square is left. Return true and do not undo."],
      extra: "The function returns true or false. When the call below returns true, return true at once, so the filled digits stay. Only clear a square after failure. Box number is `r // 3 * 3 + c // 3`, using whole number division.",
    },
    "word-search-ii": {
      about: "Given a letter grid and many words, list which words can be traced without reusing a square.",
      spot: "The grid search again, for many words that share beginnings.",
      picks: ["The four neighbouring squares. Every square may be the first.", "Stop if off the grid, used, or no word continues with this letter.", "A word ends at this point of the tree. Save it, remove it, and keep going."],
      extra: "Put all words in a letter tree: a table from each first letter to another table of next letters, and so on. Words with the same start share tables. Where a word ends, store the word there. Each call holds a square and a table, and moves to the table under the square's letter. One walk then serves every word. Delete a stored word once saved, so it is not listed twice.",
    },
  },
};
