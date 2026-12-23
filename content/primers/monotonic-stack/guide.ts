import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Finding, for every item in a row, the nearest bigger or smaller one, in a single pass.",
  signs: [
    "For each item it asks for the next or previous bigger or smaller one.",
    "It asks how long until, or how far back until, something beats the current item.",
    "It asks how wide a stretch can be while one value stays the smallest or largest.",
    "Your first idea is to search left or right from every item.",
  ],
  same: [
    "Walk the row once, in a chosen direction.",
    "While the new item beats the one on top, pop it. Its answer can be settled now.",
    "Push the new item, so the stack stays in order.",
    "Give whatever is still on the stack its default answer.",
  ],
  decide: [
    { name: "Keep", ask: "What goes on the stack, and in which direction do you walk?" },
    { name: "Pop when", ask: "When does the new item beat the top?" },
    { name: "Record", ask: "What do you write down, and at which moment?" },
  ],
  questions: {
    "next-greater-element-i": {
      about: "For each number in a small list, find the first bigger number to its right in a larger list that contains it, or −1.",
      spot: "\"Next greater\" is asked directly.",
      picks: ["Values of the larger list, left to right.", "The new value is bigger than the top.", "When you pop a value, save the new one as its answer in a lookup table. Missing ones are −1."],
      extra: "All values are different, so a table from value to answer works. Fill it from the larger list, then read it for each number of the small one.",
    },
    "final-prices-with-a-special-discount-in-a-shop": {
      about: "Each item gets a discount equal to the first later price that is not higher than its own. Give the final prices.",
      spot: "The next smaller or equal price, for every item.",
      picks: ["Positions, left to right.", "The new price is lower than or equal to the price on top.", "On each pop, take the new price away from that item's price. The rest keep their full price."],
    },
    "daily-temperatures": {
      about: "For each day, how many days until a warmer one? Write 0 if none comes.",
      spot: "The next bigger value, and the distance to it.",
      picks: ["Positions of days, left to right.", "Today is warmer than the day on top.", "On each pop, today's position minus the popped position. Leftovers stay 0."],
    },
    "next-greater-element-ii": {
      about: "The row is a circle. For each number, find the next bigger one going round, or −1.",
      spot: "Next greater, with wrapping.",
      picks: ["Positions, walking the row twice.", "The new value is bigger than the value on top.", "On each pop, the new value is that position's answer. Leftovers stay −1."],
      extra: "Count from 0 up to twice the length, and read the position as the count's remainder after dividing by the length. Push only on the first round, so no position waits twice.",
    },
    "online-stock-span": {
      about: "Prices arrive one at a time. For each, say how many days in a row, ending today, had a price no higher than today's.",
      spot: "It asks how far back until something bigger, which is the previous greater value.",
      picks: ["Positions or (price, position) pairs of earlier days, oldest at the bottom.", "Today's price is higher than or equal to the price on top.", "After the popping, today's position minus the top's position. With an empty stack, count all days so far. Then push today."],
      extra: "To look backwards, you record for the new item, not for the popped one. A popped day can never block a later one, because today is at least as high and nearer. Prices come in one call at a time, so keep the stack and a day counter between calls.",
    },
    "car-fleet": {
      about: "Cars head to one target and can't pass each other. A faster car that catches another joins it. How many groups arrive?",
      spot: "Each car depends on the group just ahead of it.",
      picks: ["Arrival times of groups, walking the cars from nearest the target to farthest.", "Nothing is ever popped. A new time is pushed only if it is later than the top.", "The number of times on the stack."],
      extra: "Pair each position with its speed, then sort the pairs by position. A car's own time is distance left divided by speed. If that is no later than the group ahead, it catches up and joins, so ignore it. Otherwise it leads a new group. The stack only grows, so a counter and the last time would also do.",
    },
    "remove-k-digits": {
      about: "Delete exactly k digits from a number, keeping the order, to make it as small as possible.",
      spot: "A bigger digit just before a smaller one should go.",
      picks: ["Digits kept so far, left to right.", "The new digit is smaller than the top and you still have deletions left.", "The stack at the end, after cutting any unused deletions from the end."],
      extra: "Each pop uses one deletion. Remove leading zeros from the result, and if nothing is left, the answer is 0.",
    },
    "132-pattern": {
      about: "Are there three positions in order where the first value is smallest, the second largest and the third in between?",
      spot: "You need, for a value, a smaller one that was beaten by a bigger one.",
      picks: ["Values, walking right to left.", "The new value is bigger than the top.", "Remember the last value popped, as the middle one. If a later step meets a value below it, the answer is yes."],
      extra: "A popped value has a bigger value to its left, so those two can be the large and middle ones. Pops come out from small to large, so the last one is the biggest middle so far. Test the new value against it before popping. It starts as minus infinity.",
    },
    "sum-of-subarray-minimums": {
      about: "Add up the smallest value of every stretch of neighbours, and give the remainder after dividing by 1,000,000,007.",
      spot: "A sum over all stretches: ask how many stretches each value is the smallest of.",
      picks: ["Positions, left to right, with one extra step past the end.", "The new value is smaller than or equal to the top, or you are past the end.", "On each pop, add value × (position − left) × (i − position). Left is the new top, or −1. i is the current position."],
      extra: "The first factor counts where a stretch can start, the second where it can end. Popping equal values too means only one of two equal numbers owns a stretch that holds both.",
    },
    "largest-rectangle-in-histogram": {
      about: "Bars of width 1 stand side by side. Find the largest rectangle that fits inside them.",
      spot: "A rectangle is as tall as its lowest bar, so ask how far each bar stretches.",
      picks: ["Positions, left to right, with a bar of height 0 added at the end.", "The new bar is no taller than the top bar.", "On each pop, height × width. The width is current position − new top − 1, and with an empty stack it is the current position."],
    },
    "maximal-rectangle": {
      about: "In a grid of ones and zeros, find the largest rectangle that holds only ones.",
      spot: "Each row can be seen as the floor of a bar chart.",
      picks: ["For each row, a list of bar heights, then the bar stack over them.", "The new bar is no taller than the top bar, with a 0 bar added at the end.", "The largest area over all rows."],
      extra: "A column's height is the number of ones ending at this row. Add 1 for a one, and go back to 0 for a zero. Every all-ones rectangle has a bottom row, and there it is a rectangle inside the bars.",
    },
    "number-of-visible-people-in-a-queue": {
      about: "People stand in a line with different heights. Someone sees another to the right if everyone between is shorter than both. Count what each person sees.",
      spot: "Each person looks right until someone taller blocks the view.",
      picks: ["Heights, walking right to left.", "The current person is taller than the height on top.", "For the current person, count 1 for each pop, then 1 more if someone is still on top."],
      extra: "Each popped person is shorter and visible. They are hidden from anyone further left by the current person, so they can leave for good. The first taller person left on top is also visible, and blocks everyone behind.",
    },
  },
};
