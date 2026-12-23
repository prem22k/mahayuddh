import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Finding the most or the fewest of something by making one choice at a time with a fixed rule, and never taking a choice back.",
  signs: [
    "It asks for the most, the fewest, or whether something can be done at all.",
    "You make choices one after another.",
    "Some order of the items, or the order they come in, makes the next choice look clear.",
    "A few numbers are enough to remember what you have chosen so far.",
    "A small example shows that doing the obvious thing first never hurts.",
  ],
  same: [
    "Put the items in the order that makes one choice safe, or keep the order given.",
    "Go through once. At each item, follow the rule and never undo it.",
    "Update the few numbers that describe what you have chosen.",
  ],
  decide: [
    { name: "Order", ask: "In what order do I take the items?" },
    { name: "Keep", ask: "Which few numbers must I remember?" },
    { name: "Rule", ask: "What do I do with the item in front of me?" },
  ],
  questions: {
    "assign-cookies": {
      about: "Each child wants a cookie of at least a certain size, one cookie each. Find the most children you can satisfy.",
      spot: "\"The most\" children, and two lists that can be matched smallest first.",
      picks: ["Children by the size they want, and cookies by size, both smallest first.", "How many children are served. This also says which child is next.", "If the cookie is big enough for the next child, give it to them. If not, leave it: no other child could use it."],
    },
    "lemonade-change": {
      about: "Each drink costs 5. Buyers pay with 5, 10 or 20, in a queue. You start with no money. Can you give everyone correct change?",
      spot: "A choice at each buyer (which notes to hand back) that you can't undo.",
      picks: ["The order of the queue. You may not change it.", "How many 5s and how many 10s you hold.", "For a 10, give back one 5. For a 20, give a 10 and a 5 if you can, else three 5s. If you can't, the answer is no."],
      extra: "A 5 can help with any change, but a 10 can only help with a 20. So spend the 10 first and keep the 5s.",
    },
    "maximum-units-on-a-truck": {
      about: "Boxes come in types, each with a number of boxes and units per box. The truck takes a limited number of boxes. Carry the most units.",
      spot: "\"Maximum\" with a limit, and every box takes the same room.",
      picks: ["Box types by units per box, biggest first.", "Room left on the truck, and units loaded.", "Take as many boxes of this type as there are or as fit, whichever is smaller."],
      extra: "For biggest first, you can sort smallest first and read the list from the back.",
    },
    "non-overlapping-intervals": {
      about: "Given time spans, remove as few as possible so that no two overlap. Spans that only touch are fine.",
      spot: "\"Fewest removed\" is the same as most kept, and the order of endings makes each choice clear.",
      picks: ["Spans by end, earliest first.", "The end of the last span you kept, starting below every number, and how many you kept.", "If it starts at or after that end, keep it. If not, skip it. The answer is the total minus the kept."],
    },
    "minimum-number-of-arrows-to-burst-balloons": {
      about: "Balloons cover stretches of a line. One arrow at a point bursts every balloon covering it. Find the fewest arrows.",
      spot: "Fewest points that hit every span.",
      picks: ["Balloons by right edge, smallest first.", "The place of the last arrow, and how many arrows.", "For the first balloon, and whenever one starts after the last arrow, shoot at its right edge. Otherwise it is already burst."],
      extra: "The right edge is the furthest place that still bursts this balloon, so it reaches the most later ones. A balloon starting exactly at the arrow is burst too, so a new arrow needs start strictly greater. Edges can be huge: sort with `<` or `Integer.compare`, never by subtracting.",
    },
    "jump-game": {
      about: "Each box says the farthest you may jump forward from it. Starting at the first box, can you reach the last?",
      spot: "\"Can you reach\", and one number (how far you can get) is enough.",
      picks: ["The order of the row.", "The farthest box you can reach so far.", "If you stand beyond that box, the answer is no. Otherwise stretch it to this box plus its number, if that is farther. Getting through the row means yes."],
    },
    "jump-game-ii": {
      about: "Each box says the farthest you may jump forward from it. The last box can be reached. Find the fewest jumps to get there.",
      spot: "\"Fewest jumps\", and all boxes reachable with k jumps form one unbroken stretch.",
      picks: ["The order of the row.", "The farthest reach seen, the edge of the current jumps, and the jump count.", "Update the farthest reach. When you stand on the edge, count one jump and move the edge out. Stop before the last box."],
    },
    "gas-station": {
      about: "Petrol stations sit on a circle. Each gives some fuel, and the road to the next costs some. From which station can you go all the way round?",
      spot: "One running tank decides everything, and a failed start rules out many others.",
      picks: ["The order of the road, once through.", "The tank since the current start, the start, and the total of gain minus cost.", "Add gain minus cost to both. If the tank drops below zero, make the next station the start and empty the tank. At the end, a total below zero means -1."],
      extra: "If you run dry at station i, every station between your start and i also fails: you reached each of them with zero or more fuel, and starting there would give you none extra.",
    },
    "partition-labels": {
      about: "Cut a text into as many pieces as you can so that each letter appears in one piece only. Give the piece lengths.",
      spot: "\"As many pieces as possible\", and each letter forces the piece to stretch to its last copy.",
      picks: ["The order of the text.", "Where the current piece starts, and the farthest last copy of any letter in it.", "Stretch the end to this letter's last copy. When you stand on the end, cut here, record the piece's length, and start a new piece."],
      extra: "Before the main pass, go through the text once and write each letter's place in a table, replacing the old one. What remains is its last place.",
    },
    "two-city-scheduling": {
      about: "An even number of people, each with a price to fly to city A and to city B. Send exactly half to each city at the lowest total.",
      spot: "Two options per person and a fixed number for each: a sort key is hiding.",
      picks: ["People by price to A minus price to B, smallest first.", "The total cost.", "The first half goes to A, the second half to B."],
      extra: "Send everyone to B in your head. Moving one person to A then changes the bill by A minus B. You must move half of them, so move those with the smallest change.",
    },
    "boats-to-save-people": {
      about: "Each boat holds at most two people and a weight limit. Everyone fits alone. Find the fewest boats.",
      spot: "\"Fewest boats\", and sorting shows who can share with whom.",
      picks: ["People by weight.", "A marker on the lightest and on the heaviest person still waiting, and the boat count.", "The heaviest takes a boat. If the lightest fits with them, they board too. Count the boat and move the markers inwards."],
      extra: "If the lightest cannot join the heaviest, nobody can, so the heaviest goes alone. Stop when the markers pass each other, and check they are two different people before pairing.",
    },
    candy: {
      about: "Children stand in a line with ratings. Each gets at least one sweet, and a child rated higher than a neighbour gets more than that neighbour. Use the fewest.",
      spot: "\"Fewest\" with a rule about neighbours on both sides.",
      picks: ["Left to right, then right to left.", "The number of sweets for each child, all starting at 1.", "Going right, a child rated above the left one gets one more than them. Going left, do the same with the right one, and keep the larger number. The answer is all the sweets added up."],
      extra: "Two rules at once are hard, so settle one side per pass. Taking the larger number in the second pass keeps the first side true. Equal ratings force nothing.",
    },
    "minimum-number-of-taps-to-open-to-water-a-garden": {
      about: "A garden runs from 0 to n, with a tap at every whole point. Each tap waters a set distance both ways. Open the fewest taps to water it all, or say -1.",
      spot: "Fewest spans that cover a line: the jumps question in disguise.",
      picks: ["Positions from left to right.", "For each left edge, the farthest right edge; then the farthest reach, the current edge and the tap count.", "Count jumps as in the fewest jumps question. If you reach the edge and nothing goes farther, answer -1."],
      extra: "A tap at i with range r waters from i − r to i + r. Cut both to the garden. At the left end, note that you can jump to the right end; keep the farthest one for each left end. That is already a position, so do not add i to it.",
    },
    "patching-array": {
      about: "Given sorted positive numbers, add as few numbers as possible so that every total from 1 to n can be made, using each number at most once.",
      spot: "\"Fewest to add\", and one number can describe all the totals you can make.",
      picks: ["The given numbers, smallest first.", "`reach`: every total from 1 to reach can be made. Also how many you added.", "While reach is below n: if an unused number is left and the next is at most reach + 1, add it to reach. Otherwise patch with reach + 1, which adds that much, and count it."],
      extra: "If you can make 1 to reach and get a new number x up to reach + 1, you can now make 1 to reach + x with no gap. If x is bigger, reach + 1 is missing, and adding reach + 1 itself stretches farthest. Use a 64-bit number for reach in C++ and Java.",
    },
  },
};
