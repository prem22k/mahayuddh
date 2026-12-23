import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Many questions come down to one small question asked again and again: have I seen this before? This lesson shows how to answer it at once, without looking back through everything.",
    blocks: [
      {
        kind: "text",
        heading: "The gate at a concert",
        body: `Farid checks tickets at a concert gate. Each ticket has a number. A copied ticket shows up with a number that already came in.

So far the numbers are 31, 58, 12, 77, 58, 40. **Did any number come in twice?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Write every number on a long sheet. When a new ticket arrives, read the whole sheet from the top to see if the number is there. Then add it at the bottom.

This works. But the sheet keeps growing, and you read it again for every person. With 10,000 people you could end up comparing numbers about 50 million times.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Now give Farid a wall of small labelled lockers, one for each possible ticket number. When ticket 58 arrives, Farid goes straight to locker 58. A marker inside means 58 has been here. An empty locker means it is new, so Farid drops a marker in.

No reading through a list. The number itself says where to look.

A computer has a tool that works much like this. You can ask it "is 58 in here?" and it goes almost straight to the right spot, however many numbers it holds. It is called a **set**.`,
      },
      {
        kind: "cells",
        caption: "Tickets arriving at the gate",
        cells: ["31", "58", "12", "77", "58", "40"],
        readouts: ["Remembered", "Seen before?"],
        steps: [
          { lit: [0], values: ["31", "no"], note: "31 is new. Remember it." },
          { lit: [1], done: [0], values: ["31, 58", "no"], note: "58 is new. Remember it." },
          { lit: [2], done: [0, 1], values: ["31, 58, 12", "no"], note: "12 is new. Remember it." },
          { lit: [3], done: [0, 1, 2], values: ["31, 58, 12, 77", "no"], note: "77 is new. Remember it." },
          { lit: [1, 4], done: [0, 2, 3], values: ["31, 58, 12, 77", "yes"], note: "58 is already remembered. Stop here: this ticket is a repeat. You never need to look at 40." },
        ],
      },
      {
        kind: "check",
        question: "The gate has let in 5, 9 and 2. Ticket 7 arrives. What happens?",
        options: [
          "Compare 7 with 5, then 9, then 2, one by one",
          "Ask the set for 7, find it missing, then put 7 in",
          "Put 7 in first, then ask the set for 7",
        ],
        answer: 1,
        why: "Ask first, then add. If you add 7 before asking, the set always says yes and every ticket looks copied.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Array", meaning: "A row of boxes, each holding one value. The tickets are an array. Python calls it a list, and C++ calls it a vector." },
          { word: "Set", meaning: "A bag of values with no repeats, which can tell you very quickly whether something is in it." },
          { word: "Variable", meaning: "A name for something you want to remember, such as `seen` or `ticket`." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each ticket in our case." },
          { word: "Hashing", meaning: "The trick inside a set. It turns a value into a locker number, so the computer knows where to look." },
        ],
      },
      {
        kind: "code",
        heading: "The gate in code",
        intro: "`tickets` is the array of numbers, and `seen` is the set.",
        code: "has-repeat",
        notes: [
          { part: "seen", text: "starts empty, because nobody has come in yet." },
          { part: "for ticket", text: "takes the tickets one at a time, in the order they arrived." },
          { part: "The if", text: "asks the set. If the number is there, the answer is yes and the work stops." },
          { part: "Adding", text: "happens only after asking, so a ticket never matches itself." },
          { part: "The last line", text: "runs only when every ticket was new." },
        ],
      },
      {
        kind: "text",
        heading: "What you pay",
        body: `The set takes up memory: one entry for each ticket. In return, 10,000 people need about 10,000 quick questions, not 50 million comparisons.

Spending some memory to save a lot of time is the main trade in this topic.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It asks whether something appears, or appears twice.",
          "It asks how many times each thing appears.",
          "Your first idea is to search the whole list again for every item.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Adding before asking.",
          "Using a set when you need to know how many times. A set only knows yes or no.",
          "Expecting a set to keep things in order. It doesn't.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "A set remembers that you saw something. A hash map also remembers a fact about it, such as where it was. That one addition answers a classic interview question in a single pass.",
    blocks: [
      {
        kind: "text",
        heading: "Two numbers that reach a target",
        body: `The array is 4, 6, 1, 9, 3, 5 and the target is 8. **Which two positions hold numbers that add up to 8?** Positions start at 0.

At each number \`x\`, you know exactly which partner you need: \`target - x\`. So the question is not "which pair?" but "have I already seen my partner, and where?"

A **hash map** answers that. It is a table of pairs, a key and a value, where looking up a key takes about the same short time however big the table is. Here the key is a number and the value is its position.`,
      },
      {
        kind: "cells",
        caption: "Two numbers adding to 8",
        cells: ["4", "6", "1", "9", "3", "5"],
        readouts: ["Partner needed", "Stored (number: position)"],
        steps: [
          { lit: [0], values: ["4", "4:0"], note: "Nothing is stored yet. Store 4 at position 0. It can't match itself, because you look before you store." },
          { lit: [1], done: [0], values: ["2", "4:0, 6:1"], note: "No 2 stored. Store 6." },
          { lit: [2], done: [0, 1], values: ["7", "4:0, 6:1, 1:2"], note: "No 7 stored. Store 1." },
          { lit: [3], done: [0, 1, 2], values: ["−1", "4:0, 6:1, 1:2, 9:3"], note: "No −1 stored. Store 9." },
          { lit: [4], done: [0, 1, 2, 3], values: ["5", "…, 9:3, 3:4"], note: "No 5 stored. Store 3." },
          { lit: [4, 5], done: [0, 1, 2, 3], values: ["3", "…, 9:3, 3:4"], note: "3 is stored, at position 4. The answer is positions 4 and 5." },
        ],
      },
      {
        kind: "code",
        heading: "Look up, then store",
        code: "two-sum",
        notes: [
          { part: "seen", text: "holds every number to the left of the current one, and nothing else. So any pair ending here is found." },
          { part: "need", text: "is the only partner that can work, so one lookup replaces a whole inner loop." },
          { part: "Store last", text: "so that with target 8, a single 4 is not paired with itself." },
        ],
      },
      {
        kind: "text",
        heading: "Why it's quick",
        body: `Each number is looked up once and stored once. For n numbers that is **O(n)** time, said "order n": twice the numbers, about twice the work. Checking every pair is **O(n²)**: twice the numbers, about four times the work.

The price is O(n) memory for the map. A lookup is quick on average, not guaranteed, and interviews treat it as constant.`,
      },
      {
        kind: "list",
        heading: "Change what you store",
        items: [
          "**Have I seen it?** A set.",
          "**How many times?** A map from value to count. To check that two words use the same letters, add for one word, subtract for the other, and see that everything ends at 0.",
          "**Which group is it in?** A map from a shared label to a list. For words made of the same letters, the label is the letters in sorted order: `tea` and `eat` both become `aet`.",
        ],
      },
      {
        kind: "check",
        question: "You want to group words that use the same letters the same number of times. Which label works?",
        options: ["The set of letters in the word", "The letters of the word, sorted", "The length of the word"],
        answer: 1,
        why: "A set forgets counts, so `ab` and `aab` would share a label. Length alone puts unrelated words together.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Storing the current number before looking up its partner.",
          "Reading a missing key carelessly. In C++ `map[key]` creates it with 0. In Java `get` returns null.",
          "Overwriting a position you still needed when a value repeats. Decide whether you want the first or the last one.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Designing the label is the hard part of grouping questions, and a set can give a fast answer to a question that looks like it needs sorting. Also, where hashing stops helping.",
    blocks: [
      {
        kind: "text",
        heading: "Why one pass is enough",
        body: `The statement that stays true is: **when you reach position i, the map describes exactly positions 0 to i − 1.** Any pair has a later member, and at that moment the earlier one is already stored. So no pair is missed.

Break the order and it fails. With 3, 2, 4 and target 6, storing before looking finds 3 in the map while you stand on the 3, and returns the same position twice. The right pair is 2 and 4.`,
      },
      {
        kind: "code",
        heading: "The label decides the group",
        intro: "For eat, tea, tan, ate, nat, bat the groups are eat, tea, ate, then tan, nat, then bat.",
        code: "group-anagrams",
        notes: [
          { part: "Sorted letters", text: "are equal for two words exactly when the words are anagrams. A label must match inside a group and differ across groups." },
          { part: "Cost", text: "is n words times k log k to sort each of length k. Counting 26 letters gives an O(k) label instead, for lowercase text." },
        ],
      },
      {
        kind: "text",
        heading: "The longest run without sorting",
        body: `In 100, 4, 200, 1, 3, 2, what is the longest run of consecutive whole numbers? It is 1, 2, 3, 4, so the answer is 4.

Put all numbers in a set. Start counting only at a number whose left neighbour, x − 1, is missing. That number is the start of a run. Every other number gets skipped, because the start of its run will count it.

The picture below checks the numbers from left to right. A set has no fixed order, so the code may check them in another order. The answer is the same.`,
      },
      {
        kind: "cells",
        caption: "Counting only from starts",
        cells: ["100", "4", "200", "1", "3", "2"],
        readouts: ["Run from here", "Longest"],
        steps: [
          { lit: [0], values: ["1", "1"], note: "99 is missing, so 100 is a start. 101 is missing too." },
          { lit: [1], done: [0], values: ["skip", "1"], note: "3 is present, so 4 is not a start." },
          { lit: [2], done: [0, 1], values: ["1", "1"], note: "200 is a start with a run of one." },
          { lit: [3], done: [0, 1, 2], values: ["4", "4"], note: "0 is missing. Walk 2, 3, 4: a run of four." },
          { lit: [4], done: [0, 1, 2, 3], values: ["skip", "4"], note: "2 is present, so skip." },
          { lit: [5], done: [0, 1, 2, 3, 4], values: ["skip", "4"], note: "1 is present, so skip. The answer is 4." },
        ],
      },
      {
        kind: "code",
        heading: "Runs in code",
        intro: "The walk sits inside a loop, yet the total work stays O(n) on average: each number is walked over only from its own run's start.",
        code: "longest-consecutive",
        notes: [
          { part: "The skip", text: "is what keeps it O(n). Without it, one long run is walked from every member, which is O(n²)." },
          { part: "Looping over the set", text: "also stops repeated copies of a start from walking the same run again and again." },
        ],
      },
      {
        kind: "check",
        question: "The numbers are 1 to 10,000 and you delete the x − 1 test. What happens to the longest-run code?",
        options: [
          "It returns a wrong length",
          "It stays correct but does about 50 million lookups instead of about 20,000",
          "It never finishes",
        ],
        answer: 1,
        why: "Every start still finds its own run, and the longest wins. But each of the 10,000 numbers walks to the end, so the work grows with the square of the size.",
      },
      {
        kind: "list",
        heading: "Looks like hashing, but isn't",
        items: [
          "**The next bigger value, or the closest one.** A hash table keeps no order. Sort and use binary search, or use a tree map.",
          "**A pair in a sorted array with no extra memory.** Two pointers.",
          "**Totals of neighbouring values.** Prefix sums, often with a map of earlier totals.",
          "**Values known to be 1 to n.** The array itself can be the table: mark position v − 1.",
        ],
      },
    ],
  },
};
