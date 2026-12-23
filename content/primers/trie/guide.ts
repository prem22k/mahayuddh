import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Asking about many words letter by letter, especially about how they begin, by storing shared beginnings once.",
  signs: [
    "There is a list of words and many questions about it.",
    "It asks about beginnings: prefixes, roots, or suggestions while typing.",
    "You read one letter at a time and want to stop when no word can match.",
    "A search must look for many words at once.",
    "It asks for the largest XOR, where numbers can be read as strings of 0s and 1s.",
  ],
  same: [
    "Build a tree from the words: from the top node, step down one letter at a time, making a node when it is missing.",
    "Note what you need on the nodes you pass or the node where a word ends.",
    "To answer, walk down the same way and stop when the next step does not exist.",
  ],
  decide: [
    { name: "Store", ask: "What goes into the tree, and in which direction?" },
    { name: "Note", ask: "What do I write on a node?" },
    { name: "Walk", ask: "How do I move to get the answer, and when do I stop?" },
  ],
  questions: {
    "implement-trie-prefix-tree": {
      about: "Build something that can add a word, say whether a word was added, and say whether any added word starts a certain way.",
      spot: "It asks about words and about beginnings.",
      picks: ["Each word as given.", "An end mark on the last node of each word.", "Follow the letters, stopping at a missing one. A stored word needs the end mark; a beginning only needs the path."],
    },
    "longest-common-prefix": {
      about: "Find the longest beginning that all the words share.",
      spot: "A question about a shared beginning.",
      picks: ["Every word.", "An end mark on each word's last node.", "From the top, keep going while the node has exactly one child and no end mark. The letters passed are the answer."],
      extra: "Two children mean the words split here. An end mark means one word has run out. An empty word in the list makes the answer empty, and the mark on the top node covers it.",
    },
    "longest-word-in-dictionary": {
      about: "Find the longest word that can be built one letter at a time, with every shorter step also in the list. On a tie, take the first in the alphabet.",
      spot: "Every beginning of the answer must itself be a word.",
      picks: ["Every word.", "An end mark on each word's last node.", "Search from the top, only stepping into marked nodes. Try letters a to z, and replace the best only with a longer one."],
      extra: "Carry the letters so far with you. Going a to z means the first word of a given length you meet is the first in the alphabet. To try every child and go deeper from each is called a depth-first search.",
    },
    "replace-words": {
      about: "Replace each word of a sentence by the shortest root from a list that it starts with.",
      spot: "\"Starts with\", for many words against one list.",
      picks: ["The roots.", "An end mark on each root's last node.", "For each sentence word, walk down. At the first mark, cut the word there. If a letter is missing, keep the whole word."],
    },
    "design-add-and-search-words-data-structure": {
      about: "Add words, then search with patterns where a dot stands for any one letter.",
      spot: "Matching against many words letter by letter, with a wildcard.",
      picks: ["Every added word.", "An end mark on each word's last node.", "A normal letter follows its one child. A dot tries every child. Succeed if any path uses up the pattern and ends on a mark."],
      extra: "Write the walk as a function of node and position that calls itself for the next letter. It returns as soon as one branch works, and says no only after all fail.",
    },
    "map-sum-pairs": {
      about: "Store words with numbers, where storing a word again replaces its number. Ask for the sum of the numbers of all words with a given beginning.",
      spot: "A question about all words under a beginning.",
      picks: ["Each word.", "On every node, including the top, the total of the numbers of the words passing through it.", "Walk down the beginning and read the total. A missing letter means 0."],
      extra: "Keep a separate map from word to its number. When a word is stored again, add the new number minus the old one along its path, so it is not counted twice.",
    },
    "search-suggestions-system": {
      about: "As each letter of a search is typed, list up to three products, first in the alphabet, that start with what was typed.",
      spot: "Suggestions while typing.",
      picks: ["Every product name.", "The word itself on its last node.", "Go down one letter per keystroke. From there search letters a to z, collecting words, and stop at three. Once a letter is missing, every later list is empty."],
      extra: "To collect, write a function for one node. It saves the node's word if there is one, then calls itself on each child from a to z, and stops once you have three. Saving first puts a shorter word ahead of a longer one.",
    },
    "maximum-xor-of-two-numbers-in-an-array": {
      about: "Pick two numbers from a list whose XOR, which puts a 1 where their bits differ, is as large as possible.",
      spot: "A largest XOR: you want the other number to differ from this one, biggest places first.",
      picks: ["Each number as a string of its bits, biggest place first, all the same length.", "Nothing. The path is the number.", "For each number, take the opposite bit when that child exists, else the same one. Each opposite step adds that place's worth. Keep the best."],
      extra: "A bit is a 0 or 1. Get the bit at place i with `(x >> i) & 1`: shift right i places, keep the last bit. Place i is worth `1 << i`. Use places 30 down to 0. A higher place is worth more than all lower ones together.",
    },
    "word-search-ii": {
      about: "Given a grid of letters and a word list, find which words can be traced through side by side cells, using each cell once per word.",
      spot: "Many words searched in one grid at once.",
      picks: ["The whole word list.", "The word itself on its last node.", "From every cell, move to neighbours and down the tree together. Stop when the tree has no such letter. Record a word, clear it, and carry on."],
      extra: "Mark a cell as used while it is on your path and unmark it on the way back. Do not stop at a found word, as a longer one may continue. The advanced lesson works through the grid walk on a small grid.",
    },
    "sum-of-prefix-scores-of-strings": {
      about: "A beginning's score is how many words start with it. For each word, add up the scores of all its beginnings.",
      spot: "Counting words that share each beginning.",
      picks: ["Every word, repeats included.", "On every node, how many words passed through it.", "Walk each word again and add the counts on the way. Do not count the top node."],
    },
    "stream-of-characters": {
      about: "Letters arrive one at a time. After each, say whether the letters so far end with any word from a list.",
      spot: "Many words matched against text that keeps growing.",
      picks: ["Every word backwards.", "An end mark where a backwards word finishes.", "Keep the letters received. Walk from the newest back to older ones. Say yes at the first mark, no at a missing letter or when the letters run out."],
      extra: "A word that ends now is fixed at its last letter, not its first. Reading backwards gives one start point. Only the last few letters matter, as many as the longest word.",
    },
  },
};
