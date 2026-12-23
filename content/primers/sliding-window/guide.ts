import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Finding the best or the number of stretches of neighbours in a row, without checking each stretch from the beginning.",
  signs: [
    "It asks about items next to each other: a subarray, a substring, or days in a row.",
    "It wants the longest, the shortest, the largest, or how many.",
    "There is a size to keep, or a rule every stretch must follow.",
    "Once a stretch breaks the rule, making it longer can't repair it.",
  ],
  same: [
    "Take in one new item on the right, and update what you remember.",
    "While the window is wrong, drop items from the left, and update what you remember.",
    "Record the answer at the moment the window is right.",
  ],
  decide: [
    { name: "Remember", ask: "What must I know about the items inside, so I never look through them again?" },
    { name: "Shrink when", ask: "What makes the window wrong?" },
    { name: "Record", ask: "When is the window right, and what do I write down?" },
  ],
  questions: {
    "maximum-average-subarray-i": {
      about: "Find the k numbers in a row with the highest average.",
      spot: "\"k numbers in a row\" is a window whose size never changes.",
      picks: ["The total of the numbers inside.", "It holds more than k numbers.", "Each time it holds exactly k, keep the larger total."],
      extra: "Every window has the same size, so the highest total also has the highest average. Divide by k once, at the end.",
    },
    "contains-duplicate-ii": {
      about: "Is there a number that appears twice, at most k places apart?",
      spot: "\"At most k places apart\" means both copies fit inside one short window.",
      picks: ["The set of numbers inside.", "It holds more than k numbers, before the new one comes in.", "If the new number is already inside, the answer is yes. Stop."],
      extra: "A set is a collection that tells you at once whether a value is in it. Add each number that comes in and remove each one that goes out. If you reach the end, the answer is no.",
    },
    "maximum-number-of-vowels-in-a-substring-of-given-length": {
      about: "Among all pieces of k letters, find the most vowels in one piece.",
      spot: "A piece of a fixed length, and a count to make as large as possible.",
      picks: ["How many vowels are inside.", "It holds more than k letters.", "Each time it holds exactly k, keep the larger count."],
    },
    "longest-substring-without-repeating-characters": {
      about: "Find the longest piece of text in which no letter repeats.",
      spot: "Longest piece, with a rule. A repeat doesn't go away when you add more letters.",
      picks: ["How many of each letter is inside.", "The letter you took in is there twice.", "After shrinking, keep the longer length."],
    },
    "minimum-size-subarray-sum": {
      about: "Find the shortest stretch of positive numbers that adds up to the target or more. Give its length, or 0 if there is none.",
      spot: "Shortest stretch, and every number is above zero, so the total only grows as you add.",
      picks: ["The total inside.", "The total has reached the target. Here you shrink because the window is good, to see if a shorter one is good too.", "Inside the shrinking step, before dropping: keep the shorter length."],
      extra: "For the shortest, recording moves inside the shrinking step. For the longest, it comes after it.",
    },
    "max-consecutive-ones-iii": {
      about: "You may turn at most k zeros into ones. Find the longest run of ones you can get.",
      spot: "Read it as: the longest stretch with at most k zeros in it.",
      picks: ["How many zeros are inside.", "There are more than k zeros.", "After shrinking, keep the longer length."],
      extra: "You never change any number. Counting the zeros you would have to change is enough.",
    },
    "longest-repeating-character-replacement": {
      about: "You may change at most k letters. Find the longest piece you can make all one letter.",
      spot: "Longest piece, with a limit on how many changes it needs.",
      picks: ["How many of each letter is inside, and the largest of those counts.", "Length minus the largest count is more than k.", "After shrinking, keep the longer length."],
      extra: "Keep the most common letter and change all the others. So the changes needed are the length minus the count of the most common letter.",
    },
    "permutation-in-string": {
      about: "Does the long text contain some shuffle of the short text, as one piece?",
      spot: "A shuffle has the same letters and the same length, so the window's size is fixed.",
      picks: ["How many of each letter is inside.", "It holds more letters than the short text.", "When the counts equal the short text's counts, the answer is yes."],
      extra: "Two texts are shuffles of each other exactly when every letter appears the same number of times in both. The order never matters. When a count drops to 0, delete the letter from the table, or two equal tables can look different.",
    },
    "subarray-product-less-than-k": {
      about: "Count the stretches of positive numbers whose product is less than k.",
      spot: "How many stretches, and multiplying by whole numbers from 1 up never makes a product smaller.",
      picks: ["The product of the numbers inside.", "The product is k or more.", "After shrinking, add `right - left + 1`."],
      extra: "If the window from left to right is fine, every shorter one that also ends at right is fine. There are `right - left + 1` of them. When k is 0 or 1, no product is small enough, so answer 0 first.",
    },
    "count-number-of-nice-subarrays": {
      about: "Count the stretches that hold exactly k odd numbers.",
      spot: "How many stretches, with \"exactly k\" of something.",
      picks: ["How many odd numbers are inside.", "There are more than the limit.", "After shrinking, add `right - left + 1`."],
      extra: "\"Exactly k\" has no single moment when the window turns wrong. So count the stretches with at most k, and take away those with at most k − 1.",
    },
    "minimum-window-substring": {
      about: "Return the shortest piece of a text that holds every letter of a second text, repeats included. Capitals differ from small letters. Return empty text if there is none.",
      spot: "Shortest piece, and it must contain a list of things.",
      picks: ["How many of each letter is still needed, and how many letters are missing in total.", "Nothing is missing. Shrink to see if a shorter piece still has everything.", "Inside the shrinking step, before dropping: keep the shorter piece."],
      extra: "Start `need` with the second text's counts, and `missing` with its length. A letter coming in: if its need is above 0, lower `missing`; then lower its need. A letter going out: raise its need; if now above 0, raise `missing`. Need below 0 means you hold spares. Letters you never wanted start at 0.",
    },
    "sliding-window-maximum": {
      about: "Slide a window of k numbers along the row and write down the largest number in it each time.",
      spot: "A window of fixed size, but the largest number is hard to replace once it leaves.",
      picks: ["A waiting line of numbers that could still be the largest, biggest at the front.", "The number at the front of the line has fallen out of the window.", "Each time the window holds k numbers, write down the front of the line."],
      extra: "Put positions in the line, not values, so you can tell when the front has left. Before a new position joins, remove from the back every position holding a smaller number. The new number is larger and stays longer, so they can never win.",
    },
    "subarrays-with-k-different-integers": {
      about: "Count the stretches that hold exactly k different numbers.",
      spot: "How many stretches, with \"exactly k\" different values.",
      picks: ["How many of each number is inside.", "It holds more different numbers than the limit.", "After shrinking, add `right - left + 1`."],
      extra: "Count the stretches with at most k different numbers, then take away those with at most k − 1. What is left has exactly k. Delete a number from the table when its count reaches 0, or the table's size will be wrong.",
    },
  },
};
