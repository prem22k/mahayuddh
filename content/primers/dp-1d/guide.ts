import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Finding the most, the fewest, the number of ways, or a yes or no, when the answer for a longer input is built from answers for shorter ones.",
  signs: [
    "It asks for a largest, a smallest, a count of ways, or whether something is possible.",
    "You make one choice after another, and a choice limits what comes next.",
    "Solving it by trying everything meets the same smaller question again and again.",
    "Taking the biggest or nearest thing first fails on a small example.",
  ],
  same: [
    "Say in words what one box holds.",
    "Fill the boxes that need no rule.",
    "Fill the rest from small to big: try every last choice, and combine the smaller boxes it leaves.",
    "Read the answer from the right box.",
  ],
  decide: [
    { name: "Box means", ask: "What question does box i answer?" },
    { name: "Last choice", ask: "What could have happened last, and which smaller box does each option leave?" },
    { name: "Start", ask: "Which boxes can I fill without the rule?" },
    { name: "Answer", ask: "Which box, or boxes, hold what was asked?" },
  ],
  questions: {
    "climbing-stairs": {
      about: "You climb n stairs, one or two at a time. In how many different ways can you reach the top?",
      spot: "A number of ways, built one move after another.",
      picks: ["The number of ways to reach stair i.", "The last move was one stair or two. Add the boxes for stair i − 1 and stair i − 2.", "Stair 0 has 1 way, standing still, and stair 1 has 1.", "The box for stair n."],
    },
    "min-cost-climbing-stairs": {
      about: "Each stair charges a fee when you step off it, by one or two stairs. You may start on either of the first two. Find the cheapest way past the last stair.",
      spot: "A smallest total, with the same two moves at every step.",
      picks: ["The cheapest cost to arrive at position i. The top is one position past the last stair.", "You came from i − 1 or i − 2. Add that stair's fee to its box and keep the smaller.", "Positions 0 and 1 cost 0, because you may start there.", "The box for position n, the top."],
    },
    "house-robber": {
      about: "Take money from houses in a row, never from two neighbours. What is the most you can get?",
      spot: "A largest total, where taking one item blocks the one beside it.",
      picks: ["The most from the first i houses.", "Skip house i and keep box i − 1, or take it and add its money to box i − 2. Keep the larger.", "Box 0 is 0. Box 1 is the first house.", "The last box."],
    },
    "house-robber-ii": {
      about: "The same houses, but they stand in a circle, so the first and last are neighbours too.",
      spot: "The house question with one more pair of neighbours.",
      picks: ["The most from the first i houses of a straight row.", "Skip the house, or take it and add the box two back.", "An empty row gives 0.", "The larger of two rows: all houses but the last, and all houses but the first."],
      extra: "No answer can use both the first and the last house, so every answer fits in one of the two straight rows. A street with one house has no neighbour: handle it first.",
    },
    "delete-and-earn": {
      about: "Take a number to score its value, which deletes every number one smaller and one larger. Find the highest score.",
      spot: "Taking one value blocks the values beside it.",
      picks: ["The most points using values up to i.", "Skip value i and keep box i − 1, or take it and add all its points to box i − 2.", "Box 0 is 0. Box 1 is the total of all the 1s.", "The box for the largest value."],
      extra: "Once you take one copy of a value, the other copies cost nothing more, so take them all. Make a row where place v holds v times how often v appears, with 0 for missing values. That row is the house question.",
    },
    "decode-ways": {
      about: "Letters are coded as 1 to 26. In how many ways can a string of digits be read back as letters?",
      spot: "A number of ways to cut a text into short pieces.",
      picks: ["The number of ways to read the first i digits.", "The last letter used one digit or two. Add box i − 1 if the last digit is not 0. Add box i − 2 if the last two digits form 10 to 26.", "Box 0 is 1: there is one way to read nothing.", "The last box. It may be 0."],
      extra: "A 0 can never stand alone, and a pair starting with 0, such as 06, is not a letter. A choice that is not allowed adds nothing.",
    },
    "coin-change": {
      about: "Given coin values, each usable any number of times, find the fewest coins that make an amount, or say it cannot be done.",
      spot: "A fewest count, and taking the biggest coin first can fail.",
      picks: ["The fewest coins that make amount i.", "Which coin was last? For each coin no bigger than i, look at box i − coin, add 1, and keep the smallest.", "Box 0 is 0. Every other box starts at amount + 1, meaning not possible yet.", "The box for the amount. If it still holds amount + 1, answer −1."],
    },
    "word-break": {
      about: "Can a text be cut, with nothing left over, into words from a given list? A word may be used again.",
      spot: "A yes or no about cutting a text, where an early cut limits later ones.",
      picks: ["True if the first i letters can be cut into words.", "Which word ends at letter i? Box i is true if the letters end with that word and the box just before the word is true.", "Box 0 is true: empty text needs no words. The rest are false.", "The last box."],
    },
    "maximum-product-subarray": {
      about: "Find the largest product of a run of neighbouring numbers. Numbers may be negative or zero.",
      spot: "A largest value over runs that end somewhere, built one item at a time.",
      picks: ["Two things: the largest and the smallest product of a run ending at item i.", "Start fresh at item i, or multiply it onto the largest or smallest before. Take the biggest and the smallest of those three.", "Both are the first number.", "The largest of the large values over all items."],
      extra: "A negative number turns the smallest product into the largest, so you must keep both. Work out both new values from the old pair before replacing either one.",
    },
    "longest-increasing-subsequence": {
      about: "Pick numbers in their original order, skipping any you like, so each is larger than the last. How many can you pick?",
      spot: "A longest chain with gaps allowed, where the next pick depends on the last one.",
      picks: ["The longest rising run that ends exactly at item i.", "Which earlier, smaller item came just before? Take the largest such box and add 1.", "Every box is 1: an item alone is a run.", "The largest box anywhere, not only the last."],
    },
    "best-time-to-buy-and-sell-stock-with-cooldown": {
      about: "Buy and sell one share as often as you like, holding one at most. After selling you must wait a day. Find the best profit.",
      spot: "A best total over days, where today's allowed actions depend on what you did before.",
      picks: ["For each day, three values: the best money if you end it holding a share, having sold today, or free to buy.", "Holding: held already, or bought from free. Sold: held, then sold. Free: free already, or sold yesterday. Where there are two options, keep the larger.", "Day one: holding is minus the price, free is 0, sold is impossible, so give it a huge negative value.", "The larger of sold and free on the last day."],
      extra: "Money goes down by the price when you buy and up when you sell. Work out all three new values from yesterday's three before replacing any. You only need yesterday, so three variables are enough.",
    },
    "maximum-profit-in-job-scheduling": {
      about: "Each job has a start, an end and a pay. Choose jobs that do not overlap for the highest total pay.",
      spot: "A largest total from take or skip, where taking one job rules out others.",
      picks: ["The best pay from the first i jobs, after sorting by end time.", "Skip job i and keep box i − 1, or take its pay plus the box counting every job that has ended by its start.", "Box 0, no jobs, is 0.", "The last box."],
      extra: "Keep each job's end, start and pay together while sorting. For the box to add, count the end times at or before this start. Checking them one by one is too slow, so halve the sorted end times, as the advanced lesson shows. Here, move `low` up when the middle end time is smaller than or equal to the start.",
    },
    "russian-doll-envelopes": {
      about: "An envelope fits in another only if both its width and height are smaller. You cannot turn it. How many can nest, one inside the next?",
      spot: "The longest chain where each item must be larger than the one before.",
      picks: ["The smallest last height of a chain of each length, after sorting.", "For each height, find the first entry that is not smaller and replace it, or add the height at the end.", "The list starts empty.", "The length of the list."],
      extra: "Sort by width, smallest first, and for equal widths by height, largest first. Then only heights matter, and two of equal width can never both be picked. Comparing all pairs is too slow. The advanced lesson shows how to find the place by halving, and fills this list.",
    },
  },
};
