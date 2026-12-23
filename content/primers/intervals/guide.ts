import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Questions about things with a start and an end: which ones share time, what is left free, and how many are running at once.",
  signs: [
    "The input is pairs of start and end: meetings, bookings, trips, buildings.",
    "It talks about overlap, clashes, free time, covering, or how many at once.",
    "The order the items were given in does not change the answer.",
    "Comparing every pair would work but takes too long.",
  ],
  same: [
    "Put the starts and ends in an order, so that far away items stop mattering.",
    "Walk through them once, comparing each only with what you kept.",
    "Update what you kept, and record the answer.",
  ],
  decide: [
    { name: "Order by", ask: "What do I sort, and how are ties settled?" },
    { name: "Keep", ask: "What must I remember from the items already seen?" },
    { name: "Answer", ask: "What do I record, and when?" },
  ],
  questions: {
    "determine-if-two-events-have-conflict": {
      about: "Do two events in one day share any time? A shared end point counts.",
      spot: "Two intervals and the word conflict.",
      picks: ["Nothing to sort with only two.", "The later of the two starts and the earlier of the two ends.", "They conflict when the later start is not after the earlier end."],
      extra: "The times are text like `14:00`, with two digits for hours and minutes. Text in that shape compares in the same order as the clock, so no conversion is needed.",
    },
    "teemo-attacking": {
      about: "Each attack poisons for a fixed number of seconds from its start, and a new attack restarts the clock. How many seconds is the target poisoned?",
      spot: "Stretches of equal length that may overlap, with starts already in order.",
      picks: ["Already sorted by start time.", "The moment the poison seen so far runs out.", "For each attack, add only the part after that moment, then move the moment to this attack's end. The moment starts at 0."],
      extra: "With a start t and a length d, the poison runs from t up to, not including, t + d. So the new seconds are t + d minus the larger of t and the old end.",
    },
    "maximum-population-year": {
      about: "Each person has a birth year and a death year, and is not counted in the death year. Which year had the most people alive? Take the earliest if tied.",
      spot: "Lifetimes are intervals, and it asks for the most at once.",
      picks: ["One +1 event at each birth and one −1 event at each death, sorted by year, −1 before +1.", "How many are alive now, the best count, and its year.", "After each event, if the count beats the best, save the count and the year."],
      extra: "This is the sweep line: turn each interval into two events and keep a running total. Only save a new year when the count is strictly higher, so a tie keeps the earlier year.",
    },
    "merge-intervals": {
      about: "Join all intervals that overlap or touch, and list the results.",
      spot: "\"Merge the overlapping ones\" is the pattern's main question.",
      picks: ["Sort by start.", "The list of joined blocks. Only the last one can still grow.", "If the start is at most the last block's end, stretch that end to the larger one. Otherwise add a new block."],
    },
    "insert-interval": {
      about: "A sorted list has no overlaps. Add one new interval and join whatever it touches.",
      spot: "Same joining, but the order is already given and only one interval is new.",
      picks: ["Already sorted, so do not sort.", "The new interval, which grows as it swallows others.", "Copy those ending before it starts. Absorb those starting by its end, widening both its sides. Add it, then copy the rest."],
    },
    "count-days-without-meetings": {
      about: "Work days are numbered 1 to some total, and meetings cover ranges of days. How many days have no meeting?",
      spot: "Free time between intervals.",
      picks: ["Sort by start.", "The last day covered so far, starting at 0.", "A meeting starting after that day leaves `start − covered − 1` free days. After the walk, add the days left after the last covered one."],
      extra: "Both ends are meeting days. Move the covered day to the larger of itself and this meeting's end. You never need to build the merged list.",
    },
    "remove-covered-intervals": {
      about: "Throw away every interval that lies fully inside another one. How many remain?",
      spot: "One interval containing another depends on starts and ends together.",
      picks: ["Sort by start, and for equal starts put the longer one first.", "The furthest end seen so far.", "An interval whose end goes further than that is kept and counted. Otherwise it is covered."],
      extra: "After this sort, everything earlier starts no later. So the only thing left to check is whether something earlier ends at least as late. The tie rule makes the big one come before the small one.",
    },
    "interval-list-intersections": {
      about: "Two sorted lists, each without overlaps. List every stretch of time found in both.",
      spot: "Shared time between two schedules that are already in order.",
      picks: ["Both already sorted. Keep a finger on each list.", "Only the two fingers' places.", "If the later start is not after the earlier end, record that stretch. Then move the finger whose interval ends first. Stop when either list runs out."],
      extra: "The interval that ends first can't share time with anything later in the other list, so it is safe to leave it.",
    },
    "divide-intervals-into-minimum-number-of-groups": {
      about: "Split the intervals into as few groups as possible, with no overlap inside a group. Touching ends overlap.",
      spot: "The fewest groups equals the most intervals alive at one moment.",
      picks: ["A +1 event at each start and a −1 event at end + 1, sorted by time, −1 before +1.", "How many are alive now.", "Record the highest the count ever reaches."],
      extra: "Intervals alive at the same moment must all be in different groups, and that many groups is always enough, because a group can be reused once its interval has ended.",
    },
    "car-pooling": {
      about: "A car goes one way. Each trip has passengers, a pick up point and a drop off point. Do the seats ever run out?",
      spot: "Intervals along a road, each carrying an amount.",
      picks: ["A +passengers event at pick up and a −passengers event at drop off, sorted by place, drop offs first.", "How many are in the car now.", "If the count ever passes the capacity, the answer is no. Otherwise yes."],
      extra: "The events carry the group size in place of 1. People leaving at a point free their seats before others get in, and sorting the negative number first does that.",
    },
    "my-calendar-i": {
      about: "Bookings arrive one by one. Accept one only if it shares no time with those accepted. The end itself is not part of a booking.",
      spot: "Overlap checks while the list keeps growing.",
      picks: ["Keep the accepted bookings sorted by start.", "The accepted list.", "Find where the new one would go. Check only the booking before and the one after. Two bookings clash when the later start is before the earlier end. If neither clashes, insert it and say yes."],
      extra: "Accepted bookings never overlap, so only the two neighbours can clash. Here [10,20) and [20,30) are fine. Binary search finds the place: look at the middle, keep the half that can hold it, repeat.",
    },
    "number-of-flowers-in-full-bloom": {
      about: "Each flower blooms from a start day to an end day, both included. For each visitor's day, how many flowers are open?",
      spot: "Many single moments, each asking how many intervals cover it.",
      picks: ["Sort all the starts in one list and all the ends in another.", "The two sorted lists.", "For a day, take the number of starts up to that day minus the number of ends before it."],
      extra: "Every flower that has started and not yet finished is open. Binary search counts entries in a sorted list: look at the middle, keep the half where the boundary is, repeat.",
    },
    "minimum-interval-to-include-each-query": {
      about: "For each asked number, give the length of the shortest interval containing it, or −1.",
      spot: "Each point needs the best among the intervals covering it.",
      picks: ["Sort intervals by start, and the queries by value, each with its original position so answers go back in the asked order.", "A min-heap of intervals already started, as length and end, shortest on top.", "For each query, push those that have started, pop tops that ended before it, then read the top, or −1 if the heap is empty."],
      extra: "A heap is a collection that always shows its smallest item. An ended interval can stay buried, since it only matters on reaching the top, and queries only move right. Length counts both ends: end − start + 1.",
    },
    "the-skyline-problem": {
      about: "Buildings are given as left edge, right edge and height. List, left to right, each x where the outline's height changes, with the new height. The last point has height 0.",
      spot: "Intervals that carry a height, and the answer changes only at edges.",
      picks: ["Every left and right edge position, sorted, each used once.", "A heap with the tallest building on top, each stored with its right edge, plus the ground: height 0, never ending.", "At each x, push the buildings starting there. Then pop the top while its right edge is `x` or less. If the top height differs from the last point's, add `(x, height)`."],
      extra: "Finish all pushes and pops at one x before comparing, so each x gives at most one point. Before the first point the height is 0. Ended buildings lower down can wait until they reach the top. Buildings come sorted by left edge, so a counter finds the next to push. Python's `heapq` shows the smallest, so push `(−height, right)`."
    },
  },
};
