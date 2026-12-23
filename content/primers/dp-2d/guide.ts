import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Finding the most, the fewest, the number of ways, or a yes or no, when a smaller question is named by two numbers.",
  signs: [
    "Two words or lists are compared, matched or merged.",
    "A grid asks for routes, costs or shapes.",
    "Each item is taken or left while a total must stay at, or reach, some value.",
    "One number, like a position, is not enough to describe where you are.",
  ],
  same: [
    "Say what the row, the column and the box mean.",
    "Fill the edge boxes that need no rule.",
    "Fill in an order where every box you read is ready, trying every last choice.",
    "Read the answer from the right box.",
  ],
  decide: [
    { name: "Box means", ask: "What do the two numbers stand for, and what does the box hold?" },
    { name: "Last choice", ask: "What could have happened last, and which smaller box does each option leave?" },
    { name: "Edges", ask: "Which boxes can I fill without the rule?" },
    { name: "Answer", ask: "Which box, or boxes, hold what was asked?" },
  ],
  questions: {
    "unique-paths": {
      about: "A robot starts at the top left of a grid and moves only right or down. How many routes reach the bottom right?",
      spot: "A number of ways across a grid with one way moves.",
      picks: ["The number of routes that reach cell (r, c).", "The last step came from above or from the left. Add those two boxes.", "Every cell in the top row and left column has 1 route.", "The bottom right box."],
    },
    "unique-paths-ii": {
      about: "The same walk, but some cells hold obstacles. How many routes are left?",
      spot: "Counting routes on a grid where some cells are closed.",
      picks: ["The number of routes that reach cell (r, c).", "An obstacle gets 0. Any other cell adds the box above and the box to the left.", "The start is 1 if open. Along the edges the 1 carries on only until the first obstacle.", "The bottom right box."],
    },
    "minimum-path-sum": {
      about: "Each cell of a grid holds a cost. Moving only right or down, find the cheapest route from top left to bottom right.",
      spot: "A smallest total across a grid with one way moves.",
      picks: ["The cheapest cost to reach cell (r, c), including it.", "Take the smaller of above and left, then add this cell's cost.", "The first row and first column are running totals.", "The bottom right box."],
    },
    "longest-common-subsequence": {
      about: "Find the length of the longest run of letters that appears in both words in the same order, gaps allowed.",
      spot: "Two words compared letter by letter.",
      picks: ["The answer for the first i letters of one word and the first j of the other.", "If the last letters match, diagonal plus 1. If not, the larger of above and left.", "Row 0 and column 0 are 0: an empty word shares nothing.", "The bottom right box."],
    },
    "edit-distance": {
      about: "Find the fewest single letter inserts, deletes and replacements that turn one word into another.",
      spot: "A fewest count about two words.",
      picks: ["The fewest edits to turn the first i letters into the first j.", "Matching last letters copy the diagonal. Otherwise add 1 to the smallest of above (delete), left (insert) and diagonal (replace).", "Column 0 holds i deletes. Row 0 holds j inserts.", "The bottom right box."],
    },
    "partition-equal-subset-sum": {
      about: "Can the numbers be split into two groups with the same total?",
      spot: "Each number goes in or stays out, and a total must be reached.",
      picks: ["Row i, column s: can some of the first i numbers add up to s?", "Leave number i and copy the box above, or, if it is no bigger than s, take it and look above at s minus it. One yes is enough.", "Total 0 is yes. Every other box in row 0 is no.", "The box for all numbers and half the total."],
      extra: "If one group adds to half, the rest adds to the other half. An odd total can never split, so answer no at once.",
    },
    "target-sum": {
      about: "Put a plus or minus before every number. In how many ways does the result equal the target?",
      spot: "Two choices for each item, and a count of ways to hit a total.",
      picks: ["Row i, column s: how many groups taken from the first i numbers add to s.", "Leave number i, or, if it is no bigger than s, take it and use the box above at s minus it. Add them.", "Row 0: 1 way to make 0, none for other totals.", "The box for all numbers and the needed plus total."],
      extra: "Call the plus numbers P and the minus numbers M. P − M is the target and P + M is the total, so P is (total + target) / 2. Count groups with that sum. If it is not a whole number, or the target's size exceeds the total, answer 0. A 0 doubles the count, as the rule does by itself.",
    },
    "coin-change-ii": {
      about: "Count the different sets of coins that make an amount. Each coin value may be used any number of times.",
      spot: "A count of ways to make a total from reusable items, where order does not matter.",
      picks: ["Row i, column s: the ways to make s with the first i coin values.", "Use no coin i: the box above. Or, if the coin is no bigger than s, use at least one: the box in this same row at s minus the coin. Add them.", "Amount 0 has 1 way. With no coins, other amounts have 0.", "The box for all coins and the full amount."],
      extra: "Reading the same row is what lets a coin be used again. Adding one coin value at a time means 1 then 2 is never counted again as 2 then 1.",
    },
    "longest-palindromic-subsequence": {
      about: "Pick letters in order, gaps allowed, so the picked text reads the same forwards and backwards. What is the longest?",
      spot: "One word, but a smaller question needs both a left end and a right end.",
      picks: ["The answer inside the piece from letter i to letter j.", "If the end letters match, take the piece inside them and add 2. If not, drop one end and keep the larger.", "A single letter is 1. A piece with nothing in it is 0.", "The box from the first letter to the last."],
      extra: "A box reads shorter pieces, so row by row from the top fails. Fill i from the last letter back to the first, and for each i, move j rightwards.",
    },
    "maximal-square": {
      about: "In a grid of 0s and 1s, written as text characters, find the area of the largest square made only of 1s.",
      spot: "A best shape in a grid, where a big square is made of smaller ones.",
      picks: ["The side of the largest square of 1s whose bottom right corner is this cell.", "A 0 cell gets 0. A 1 cell gets 1 plus the smallest of above, left and diagonal.", "Add an extra row and column of 0s around the top and left.", "The largest box anywhere, multiplied by itself."],
      extra: "A square of side k ending here needs squares of side k − 1 ending above, to the left and diagonally. The weakest of the three limits it.",
    },
    "interleaving-string": {
      about: "Can a third word be made by merging two words, keeping each word's letters in their own order?",
      spot: "Two words used up together, with a yes or no.",
      picks: ["Can the first i letters of one and the first j of the other form the first i + j of the third?", "The last letter came from word one (look above) or word two (look left). It must match letter i + j of the third, and that box must be yes.", "Two empty words give yes. Each edge stays yes while the letters keep matching.", "The bottom right box."],
      extra: "First check the lengths: the third must be exactly as long as the other two together.",
    },
    "distinct-subsequences": {
      about: "In how many ways can you delete letters from one word to leave exactly a target word?",
      spot: "A count of ways about two words.",
      picks: ["The ways to find the first j target letters inside the first i letters.", "Skip letter i: the box above. If it equals target letter j, also use it: add the diagonal box.", "An empty target has 1 way. A non empty target in an empty word has 0.", "The bottom right box."],
      extra: "The two choices pick different positions, so adding them counts nothing twice.",
    },
    "longest-increasing-path-in-a-matrix": {
      about: "Walk up, down, left or right in a grid, each step to a strictly larger number. What is the longest walk?",
      spot: "A longest path in a grid, with one saved answer per cell.",
      picks: ["The longest walk that starts at this cell.", "Step to any larger neighbour. Take the largest of their answers and add 1.", "A cell with no larger neighbour is 1.", "The largest answer over all cells."],
      extra: "No row by row order is safe. Use a function that asks itself about larger neighbours and saves each cell's answer the first time. Values only rise, so it can never come back round, and each cell is worked out once.",
    },
    "regular-expression-matching": {
      about: "A pattern has letters, dots for any letter, and stars meaning zero or more of the symbol before. Does it match the whole text?",
      spot: "A yes or no about matching two strings position by position.",
      picks: ["Do the first i letters match the first j pattern symbols?", "A letter or dot: it must match letter i, then look diagonally. A star: drop the pair (two left), or if the symbol before it matches letter i, look above.", "Empty matches empty. With no text, a star copies the box two to its left. A non empty text never matches an empty pattern.", "The bottom right box."],
      extra: "Column j covers j pattern symbols, so the last is `p[j − 1]`, and the one before a star is `p[j − 2]`. A symbol matches a letter if it is that letter or a dot. A star and the symbol before it act as one unit. Staying in the same column after using a letter lets the unit take more. Either yes is enough. The advanced lesson fills a table.",
    },
  },
};
