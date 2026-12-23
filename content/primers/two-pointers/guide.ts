import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Walking two positions through a list in a planned way, so that you never have to try every pair.",
  signs: [
    "The list is sorted, or you may sort it, and you want two or more values that fit together.",
    "You compare or swap items from the two ends.",
    "You must tidy or filter a list in place, with no second list.",
    "Two sorted lists must be combined.",
    "Looking at the two ends tells you which one can be given up.",
  ],
  same: [
    "Put the pointers at their starting places.",
    "Look at the items under them.",
    "Do the work, then move the pointer whose item is finished with.",
    "Stop when the pointers meet or one runs off its end.",
  ],
  decide: [
    { name: "Start", ask: "Where do the pointers begin?" },
    { name: "Look at", ask: "What do I compare or check at them?" },
    { name: "Move", ask: "Which pointer moves, and why is it safe?" },
  ],
  questions: {
    "reverse-string": {
      about: "Reverse a list of characters without making a second list.",
      spot: "Work from both ends, in place.",
      picks: ["One at each end.", "Nothing to compare: swap the two characters.", "Both step inward, because both boxes are now right."],
    },
    "valid-palindrome": {
      about: "Looking only at letters and digits, and ignoring capitals, does a text read the same both ways? A text with none of them counts as yes.",
      spot: "Reading both ways means comparing from the two ends.",
      picks: ["One at each end.", "Are both letters or digits, and are they equal in lower case?", "Skip a character that doesn't count, on its own side only. After a match, step both. On a mismatch the answer is no."],
    },
    "merge-sorted-array": {
      about: "Two sorted lists: the first has empty room at its end. Put all numbers of both into the first, in order. You are told how many real numbers each holds.",
      spot: "Combining two sorted lists, in place.",
      picks: ["One on the last real number of each list, and a third on the last box of the first list.", "Which of the two numbers is larger?", "Write the larger one in the last free box and step that pointer and the writing pointer back. Stop when the second list is used up."],
      extra: "Filling from the back writes only into boxes that are empty or already copied. Filling from the front would cover numbers you still need. Once the first list runs out, keep copying the second.",
    },
    "two-sum-ii-input-array-is-sorted": {
      about: "The numbers are sorted. Find the two that add up to the target and give their positions, counting from 1.",
      spot: "Sorted, and you want a pair with a total.",
      picks: ["One at each end.", "The sum of the two numbers against the target.", "Too small: move left up. Too big: move right down. That end can't be in any pair. Equal: done."],
    },
    "remove-duplicates-from-sorted-array": {
      about: "Keep one copy of each value in a sorted list, at the front, and say how many there are.",
      spot: "Filtering a sorted list in place.",
      picks: ["Both at the front: one reads, one marks where to write.", "Is the number read different from the last one kept? The first number is always kept.", "The reader always moves. The writer moves only after writing a kept number."],
    },
    "move-zeroes": {
      about: "Move all zeros to the end of a list, keeping the other numbers in their order, without a second list.",
      spot: "Filtering in place.",
      picks: ["Both at the front: one reads, one marks where the next non-zero goes.", "Is the number read something other than zero?", "Swap it into the writing place and move the writer. The reader always moves."],
      extra: "Swapping in place of copying carries the zeros along behind the writer, so you don't have to fill them in afterwards.",
    },
    "squares-of-a-sorted-array": {
      about: "A sorted list may hold negative numbers. Give the squares of all of them in sorted order.",
      spot: "The largest square comes from one of the two ends.",
      picks: ["One at each end, and a writer at the last box of a new list.", "Which end has the larger size, ignoring the minus sign?", "Write that square, step that pointer inward and the writer back. Go on until every box is filled, including when both pointers are on the same number."],
    },
    "3sum": {
      about: "Find every different group of three numbers that adds up to zero.",
      spot: "A group with a target total, and sorting is allowed.",
      picks: ["Sort. Fix each number in turn and put the two pointers at the ends of what comes after it.", "The sum of all three against zero.", "Too small: left up. Too big: right down. Equal: note it, then move both."],
      extra: "To avoid repeats, skip a fixed number equal to the one before it. After a match, keep moving left past copies of the value just used.",
    },
    "container-with-most-water": {
      about: "Pick two walls from a row so that the water between them is as much as possible.",
      spot: "A pair, where the shorter end tells you what to give up.",
      picks: ["One at each end.", "The water: the shorter height times the distance. Keep the largest.", "Move the shorter wall inward. Any closer partner gives less width and no more height. On a tie, either one."],
    },
    "sort-colors": {
      about: "Sort a list holding only 0s, 1s and 2s, in place and in one walk.",
      spot: "Sorting into three groups in place.",
      picks: ["`low` and `mid` at the front, `high` at the back.", "The number at `mid`.", "0: swap with `low`, move both. 1: move `mid`. 2: swap with `high`, move `high` back, and leave `mid` where it is."],
      extra: "Everything before `low` is 0, from `low` to `mid` is 1, and after `high` is 2. After swapping with `high`, the new number at `mid` hasn't been looked at. Run while `mid <= high`, so the last box is checked too.",
    },
    "boats-to-save-people": {
      about: "Each boat takes at most two people and has a weight limit that no single person exceeds. Find the fewest boats for everyone.",
      spot: "Pairing under a limit, where order by weight helps.",
      picks: ["Sort the weights. One on the lightest, one on the heaviest.", "Do the lightest and heaviest fit in one boat together?", "Each turn uses one boat for the heaviest, so move right in. Move left up too only if the lightest fitted."],
      extra: "If the heaviest can't share with the lightest, they can't share with anyone. Go on while `left <= right`, because one person left over still needs a boat.",
    },
    "4sum": {
      about: "Find every different group of four numbers that adds up to the target.",
      spot: "The same as three numbers, with one more fixed.",
      picks: ["Sort. Fix a first and a second number with two loops, and point at the ends of what comes after.", "The sum of all four against the target.", "The same as any sorted pair search, moving both after a match."],
      extra: "Skip repeats for both fixed numbers: compare each with the one before it in its own loop, but never skip a loop's first turn. Add in a 64-bit number (`long long` in C++, `long` in Java), because four large values can overflow.",
    },
    "trapping-rain-water": {
      about: "A row of bars of different heights holds rain. Find how much water stays.",
      spot: "Water at each spot depends on the tallest bar on each side, seen from both ends.",
      picks: ["One at each end, with the tallest bar seen so far from each side.", "Which of the two current bars is lower?", "Work on the lower side: update its tallest, add tallest minus this bar, and step inward. Go on while `left <= right`."],
      extra: "Water over a bar reaches the smaller of the tallest bars on its two sides. On the lower side, the other side already has a bar at least as tall as anything seen here, so this side's tallest decides the level.",
    },
  },
};
