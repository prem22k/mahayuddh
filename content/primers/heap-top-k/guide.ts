import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Getting the smallest or largest item again and again while items keep coming and going, or keeping only the best few out of many.",
  signs: [
    "It asks for the k largest, smallest, nearest or most frequent.",
    "You repeatedly take the biggest or smallest, and often put something back.",
    "Numbers keep arriving and the answer is wanted after each one.",
    "Several sorted lists or rows must be read in order.",
  ],
  same: [
    "Push items into the heap as they become available.",
    "Pop the top item when it has to leave or be used, and push whatever comes after it.",
    "Read the answer from the top, or from what you popped.",
  ],
  decide: [
    { name: "In the heap", ask: "What goes in, and what is compared first?" },
    { name: "On top", ask: "Which item do I want to get at first, smallest or largest?" },
    { name: "Pop when", ask: "What makes me take the top out, and what goes back in?" },
    { name: "Answer", ask: "What do I hand back, and from where?" },
  ],
  questions: {
    "last-stone-weight": {
      about: "Smash the two heaviest stones together. If they differ, the difference goes back. What weight is left at the end?",
      spot: "The two largest, again and again, with new items added.",
      picks: ["All the stone weights.", "The heaviest.", "While at least two remain, pop two. Push the difference if it is not zero.", "The last stone's weight, or 0 if none is left."],
    },
    "kth-largest-element-in-a-stream": {
      about: "Numbers keep arriving. After each, give the kth largest so far.",
      spot: "A stream, and a fixed k.",
      picks: ["The k largest numbers seen.", "The smallest of those kept.", "After a push, pop if there are more than k.", "The top, after each new number."],
      extra: "The heap must live between calls, so it is stored in the object. The starting list may hold fewer than k numbers, so push each of them through the same step.",
    },
    "kth-largest-element-in-an-array": {
      about: "Find the kth largest number in a list, repeats counted.",
      spot: "kth largest.",
      picks: ["The k largest numbers seen.", "The smallest of those kept.", "Pop whenever there are more than k.", "The top after the last number."],
    },
    "top-k-frequent-elements": {
      about: "Give the k values that appear most often.",
      spot: "Top k, ranked by a count.",
      picks: ["Pairs of count and value, one for each different value.", "The pair with the smallest count.", "Pop whenever there are more than k pairs.", "The values still in the heap, in any order."],
      extra: "Count first with a hash map, a table that looks up a value and gives its count.",
    },
    "k-closest-points-to-origin": {
      about: "Give the k points nearest to (0, 0).",
      spot: "The k smallest by a distance.",
      picks: ["Distance with each point, for the k best so far.", "The farthest of those kept.", "Pop whenever there are more than k.", "The points still in the heap."],
      extra: "Compare x times x plus y times y. The square root would not change the order. If your heap only gives the smallest, push the distance as a negative number.",
    },
    "sort-characters-by-frequency": {
      about: "Rearrange a text so that the most frequent characters come first, equal ones together.",
      spot: "Ordering by count.",
      picks: ["Pairs of count and character.", "The largest count.", "Pop until the heap is empty. Nothing goes back.", "For each popped pair, write the character that many times."],
    },
    "top-k-frequent-words": {
      about: "Give the k most common words, most common first, ties in alphabetical order.",
      spot: "Top k by count, with a tie rule.",
      picks: ["Pairs of count and word.", "The higher count, and for equal counts the word earlier in the alphabet.", "Pop k times.", "The words in the order popped."],
      extra: "Put the negative count first and the word second in a smallest-first heap: both rules then point the same way. C++ does the same with `greater`. In Java, give the heap a two-rule comparison, shown in the intermediate lesson.",
    },
    "kth-smallest-element-in-a-sorted-matrix": {
      about: "Each row and column of a square grid is sorted. Find the kth smallest value.",
      spot: "Many sorted rows, read in order.",
      picks: ["The next unread value of each row, with its row and column.", "The smallest value.", "Pop, then push the next value in the same row, if there is one.", "The value of the kth pop."],
      extra: "A row's later values can't be smaller than its front one, so only the front of each row can be next.",
    },
    "find-k-pairs-with-smallest-sums": {
      about: "Two sorted lists. Give the k pairs, one number from each, with the smallest sums.",
      spot: "Smallest k out of far too many pairs to build.",
      picks: ["For each of the first k numbers of list one, its pair with the first number of list two, as sum and two positions.", "The smallest sum.", "Pop a pair, then push the same first number with the next number of list two.", "The first k pairs popped, or all if fewer exist."],
      extra: "Think of one sorted row for each number in the first list: its sums with the second list rise from left to right. That makes this a merge of sorted rows.",
    },
    "reorganize-string": {
      about: "Rearrange the letters so no two neighbours match. Give empty text if it can't be done.",
      spot: "Always use the most common letter that is allowed now.",
      picks: ["Pairs of remaining count and letter.", "The largest remaining count.", "Pop one, write it, and hold it back for one turn. Then push the previous held letter if it has copies left.", "The built text, or empty if a letter is still held when the heap runs out."],
      extra: "The letter used last is not in the heap, so it can't be picked twice in a row. Using the most common one first keeps any letter from piling up at the end.",
    },
    "merge-k-sorted-lists": {
      about: "Join many sorted linked lists into one sorted list.",
      spot: "Several sorted sources, and you want one order.",
      picks: ["The front node of each list, as value, list number and node.", "The smallest value.", "Pop, attach that node to the answer, and push the node after it from the same list.", "The joined list, starting after a spare node placed in front."],
      extra: "A linked list is a chain where each node holds a value and a link to the next. The list number settles equal values, so nodes are never compared. Skip empty lists at the start.",
    },
    "find-median-from-data-stream": {
      about: "Numbers arrive one at a time. At any point, give the middle value of those seen.",
      spot: "A running middle, which one heap can't reach.",
      picks: ["The smaller half in one heap, the larger half in another.", "Largest of the small half, smallest of the large half.", "Push each number into the small side and move its top to the large side. If the large side is now bigger, move its top back.", "The small side's top, or the average of both tops when the sizes match."],
      extra: "The median is the middle of the sorted numbers, or the average of the two middles. Passing each number through keeps every small one below every large one, and the sizes stay within one. In C++ and Java, divide by 2.0 to keep the half.",
    },
    "ipo": {
      about: "You may finish at most k projects. Each needs some money to start and then adds profit. What is the most money you can end with?",
      spot: "Repeatedly take the best of what is available, and more becomes available.",
      picks: ["One heap of locked projects by money needed, another of affordable profits.", "Cheapest in the first, largest profit in the second.", "Each round, move every affordable project across, then pop the largest profit and add it.", "Your money after k rounds, or when nothing is affordable."],
      extra: "The money needed is not spent, it is only a gate. Your money never goes down, so an unlocked project stays unlocked, and taking the largest profit opens the most doors.",
    },
  },
};
