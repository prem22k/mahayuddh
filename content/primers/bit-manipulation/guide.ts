import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Working on the 0s and 1s inside numbers: cancelling pairs, counting 1s, adding without plus, or holding a small set in one number.",
  signs: [
    "Every value appears the same number of times except one or two.",
    "It talks about bits, binary, powers of two, or forbids the usual operators.",
    "It asks for a tiny, fixed amount of extra memory.",
    "A list of about 20 items or fewer, and you must try every choice of them.",
    "Only yes or no facts about a few things matter, such as which letters are used.",
  ],
  same: [
    "Decide what each bit stands for.",
    "Start the number you keep, often at 0.",
    "Change or test it with bit operators, one item or one bit at a time.",
    "Read the answer from the bits.",
  ],
  decide: [
    { name: "A bit means", ask: "What does one 0 or 1 stand for here?" },
    { name: "Step", ask: "Which bit operation do I apply to each item, and to what?" },
    { name: "Answer", ask: "How do I read the result from the bits?" },
  ],
  questions: {
    "single-number": {
      about: "Every number in the list appears twice except one. Find that one.",
      spot: "Pairs, one left over, and very little memory.",
      picks: ["The odd or even count of 1s in that place.", "XOR every number into one total, starting at 0.", "The total is the lonely number."],
    },
    "number-of-1-bits": {
      about: "Count the 1s in a number's binary form.",
      spot: "The question is about the bits themselves.",
      picks: ["One 1 to be counted.", "Replace n with `n & (n - 1)`, which removes the lowest 1, until n is 0.", "The number of turns."],
    },
    "power-of-two": {
      about: "Is the number 1, 2, 4, 8 and so on?",
      spot: "A power of two has exactly one 1 in binary.",
      picks: ["A part of the number's value.", "Remove the lowest 1 once with `n & (n - 1)`.", "Yes if n is above 0 and nothing is left."],
      extra: "Check n above 0 first: 0 also leaves nothing, and negative numbers are never powers of two.",
    },
    "missing-number": {
      about: "The list holds n different numbers from 0 to n. One of that range is absent. Find it.",
      spot: "You know the full set that should be there, so everything else has a partner.",
      picks: ["The odd or even count of 1s in that place.", "XOR every value, every place number 0 to n − 1, and n itself.", "What is left is the missing number."],
      extra: "Each number that is present appears twice, once as a value and once in the full range, so it cancels.",
    },
    "counting-bits": {
      about: "For every number from 0 to n, give how many 1s it has.",
      spot: "Many bit counts, where a bigger number contains a smaller one.",
      picks: ["One 1 to be counted.", "The count of i is the count of `i >> 1`, plus `i & 1`.", "Return the whole list of counts."],
      extra: "Shifting right drops the last bit. The shorter number is smaller, so you have counted it already. Start with 0 having no 1s.",
    },
    "reverse-bits": {
      about: "Take a 32-bit number and write its bits in the opposite order.",
      spot: "Each bit moves to a new place.",
      picks: ["Itself: one bit to move.", "32 times: shift the result left, add the lowest bit of n with `n & 1`, then shift n right.", "The result."],
      extra: "Do all 32 turns even when n is already 0, or the bits land in the wrong places. In Java use `>>>` to shift n.",
    },
    "single-number-iii": {
      about: "Every number appears twice except two, which appear once. Find both.",
      spot: "Pairs again, but two left over.",
      picks: ["The odd or even count of 1s in that place.", "XOR everything. Take its lowest 1 with `x & -x`. XOR again only the numbers that have that bit.", "That gives one; XOR it with the first total to get the other."],
      extra: "The first total is the two answers XORed, so a 1 marks a place where they differ. Splitting on it puts them in different groups, and both copies of a pair in the same group.",
    },
    "single-number-ii": {
      about: "Every number appears three times except one, which appears once. Find it.",
      spot: "Threes, so XOR alone won't cancel them.",
      picks: ["A count of the numbers with a 1 there, kept after dividing by 3.", "For each of the 32 places, count the 1s across the list and take the remainder.", "Put a 1 wherever the remainder is not 0."],
      extra: "In Python, if place 31 ends up 1, subtract `1 << 32` to get the negative number back.",
    },
    "count-number-of-maximum-bitwise-or-subsets": {
      about: "Among all non-empty picks from a short list, count those whose OR is as large as any pick can give.",
      spot: "A tiny list and \"subsets\".",
      picks: ["Bit i of the mask says item i is picked.", "For each mask from 1 up, OR together the picked items.", "Count the masks whose OR equals the OR of the whole list."],
      extra: "OR never turns a 1 off, so taking everything gives the largest value.",
    },
    "maximum-length-of-a-concatenated-string-with-unique-characters": {
      about: "Pick some words and join them so that no letter repeats. Find the longest length possible.",
      spot: "Only which letters are used matters: 26 yes or no facts, and few words.",
      picks: ["Whether one letter of the alphabet is used.", "Turn each word into a mask, giving `a` bit 0, `b` bit 1 and so on; drop words that repeat a letter. Join a word to every earlier mask it shares no bit with (`a & b` is 0).", "The most 1s in any mask."],
      extra: "Keep a list of masks you can build, starting with 0. To join two, use OR. No repeats means the count of 1s is the length. A letter c gets bit `c - 'a'`, or `ord(c) - ord('a')` in Python.",
    },
    "sum-of-two-integers": {
      about: "Add two whole numbers, negative ones too, without using plus or minus.",
      spot: "The usual operator is forbidden.",
      picks: ["A part of the number's value.", "XOR gives the sum without carries. AND shifted left gives the carries. Work out both from the old pair, then repeat with them until there is no carry.", "The XOR part is the sum."],
      extra: "In Python, cut both to 32 bits with `& 0xFFFFFFFF` at every step. At the end, if bit 31 is 1, subtract `1 << 32`. In C++, shift the carry as an unsigned number.",
    },
    "find-the-longest-substring-containing-vowels-in-even-counts": {
      about: "Find the longest piece of text in which each of a, e, i, o, u appears an even number of times.",
      spot: "Only odd or even matters, for five things.",
      picks: ["Whether one vowel has been seen an odd number of times so far.", "Read letters left to right, flipping that vowel's bit with XOR. Note the first place each mask appears.", "When a mask was seen before, the text between is all even. Keep the longest."],
      extra: "A piece is all even exactly when the mask right before it equals the mask at its end. The mask 0 counts as seen at place −1, before the first letter.",
    },
    "maximum-xor-of-two-numbers-in-an-array": {
      about: "Pick two numbers from the list whose XOR is as large as possible.",
      spot: "A largest XOR, and higher bits are worth more than all lower ones together.",
      picks: ["A part of the value, decided from the top down.", "For each place p, from 30 down to 0: put `x >> p` for every number in a set, and try `(best << 1) | 1`.", "If two parts XOR to the try, it becomes best; otherwise best is `best << 1`. After place 0, best is the answer."],
      extra: "`x >> p` is the top part of x: the lower bits are dropped. Two parts a and b give the try t exactly when t ^ a equals b. So for each part a, look up t ^ a in the set.",
    },
    "shortest-path-visiting-all-nodes": {
      about: "In a small connected graph of dots and lines, find the shortest walk that touches every dot. You may start anywhere and repeat dots.",
      spot: "About a dozen dots, and you must remember which were visited.",
      picks: ["Whether one dot has been visited.", "Search in rounds (breadth first) over pairs of dot and mask, starting from every dot at once. Moving to v gives `mask | (1 << v)`.", "The round in which a mask first has every bit on."],
      extra: "Breadth first means: try all walks of length 0, then 1, then 2, using a queue: a list you add to at the back and take from the front. Remember each (dot, mask) pair seen and never queue it twice.",
    },
  },
};
