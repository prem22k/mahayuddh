import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "You have a row of numbers sorted from small to big, and you want two of them that add up to a given total. This lesson shows how to find them without trying every pair.",
    blocks: [
      {
        kind: "text",
        heading: "A gift card at a book shop",
        body: `Meena has a gift card worth exactly 10 coins. A book shop has six books, lined up from cheapest to costliest: 1, 3, 4, 6, 8, 11.

She wants to use the whole card on two books. **Which two prices add up to 10?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Take the first book and try it with every other book: 1 + 3, 1 + 4, 1 + 6, and so on. No luck? Take the second book and try it with every book after it. Keep going.

This works, but six books make 15 different pairs. With 1,000 books there are about 500,000 pairs. And it ignores something useful: the prices are **in order**.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Put one finger on the cheapest book and another on the costliest. Add the two prices.

If the total is **too big**, you need to spend less. The costliest book is out: even with the cheapest book next to it, it costs too much. Move the right finger one step left.

If the total is **too small**, you need to spend more. The cheapest book is out: even with the costliest book that is left, it doesn't reach 10. Move the left finger one step right.

So every try throws away a whole book, not only one pair. Press Next and watch.`,
      },
      {
        kind: "cells",
        caption: "Two books that cost exactly 10",
        cells: ["1", "3", "4", "6", "8", "11"],
        cellLabels: ["book 1", "book 2", "book 3", "book 4", "book 5", "book 6"],
        readouts: ["Total", "What it means"],
        steps: [
          { at: { left: 0, right: 5 }, lit: [0, 5], values: ["12", "too big"], note: "1 + 11 = 12. That's over 10, so the 11 can never work. Move the right finger in." },
          { at: { left: 0, right: 4 }, lit: [0, 4], done: [5], values: ["9", "too small"], note: "1 + 8 = 9. Under 10, and 8 is the biggest left, so the 1 can never work. Move the left finger in." },
          { at: { left: 1, right: 4 }, lit: [1, 4], done: [0, 5], values: ["11", "too big"], note: "3 + 8 = 11. Too big, so drop the 8." },
          { at: { left: 1, right: 3 }, lit: [1, 3], done: [0, 4, 5], values: ["9", "too small"], note: "3 + 6 = 9. Too small, so drop the 3." },
          { at: { left: 2, right: 3 }, lit: [2, 3], done: [0, 1, 4, 5], values: ["10", "found"], note: "4 + 6 = 10. Found in 5 tries instead of up to 15." },
        ],
      },
      {
        kind: "check",
        question: "The prices are 2, 5, 7, 9 and you want exactly 14. Your first try is 2 + 9 = 11. What do you do next?",
        options: ["Throw away the 9 and try 2 + 7", "Throw away the 2 and try 5 + 9", "Stop, because no pair works"],
        answer: 1,
        why: "11 is too small, so you need a bigger price. The 2 is out. 5 + 9 = 14. Moving the 9 instead would make the total even smaller.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Array", meaning: "A row of boxes, each holding one value. The six prices are an array. Python calls it a list, and C++ calls it a vector." },
          { word: "Index", meaning: "The number of a box. Counting starts at 0, so the first box is box 0 and the sixth is box 5." },
          { word: "Variable", meaning: "A name for a value you want to remember, such as `total`. You can change it later." },
          { word: "Pointer", meaning: "A variable that remembers which box you're looking at. It's the finger from the story." },
          { word: "Loop", meaning: "A way to repeat the same steps again and again, for as long as something stays true." },
        ],
      },
      {
        kind: "code",
        heading: "The two fingers in code",
        intro: "`prices` is the sorted row and `target` is the total you want. `left` and `right` are the two fingers.",
        code: "pair-total",
        notes: [
          { part: "len(prices) - 1", text: "is the number of the last box. Six boxes are numbered 0 to 5. In C++ it is `prices.size() - 1` and in Java `prices.length - 1`." },
          { part: "while left < right", text: "means keep going while the fingers are on two different books. Once they meet, there is no pair left." },
          { part: "total == target", text: "`==` asks whether two things are equal. If they are, hand back the two prices." },
          { part: "left = left + 1", text: "moves the left finger to the next costlier book." },
          { part: "return []", text: "hands back an empty list, which says no two books fit." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The book shop is one question. Two fingers answer others too. Three steps never change, and you choose three things.",
        same: [
          "Put your fingers at their starting places.",
          "Look at what is under them.",
          "Move a finger past what you are finished with.",
        ],
        decide: ["Where you start", "What you look at", "Which finger moves"],
        rows: [
          { question: "Which two books cost exactly 10?", picks: ["cheapest and costliest", "the two prices added", "too small: left one. Too big: right one"] },
          { question: "Does a word read the same both ways, like level?", picks: ["first and last letter", "are the two letters the same?", "both, inward"] },
          { question: "Two lines of children, each shortest first, must join into one line.", picks: ["the front of each line", "who is shorter", "only the line that gave a child"] },
        ],
      },
      {
        kind: "text",
        heading: "How much faster is it?",
        body: `Each try removes one book. With 1,000 books you need at most 999 tries. The slow way may need 499,500.

The answer is the same. You stopped checking pairs that could never work.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "The numbers are in order, or you're allowed to put them in order.",
          "You're looking for two of them that fit together, such as a total.",
          "Looking at the smallest and the biggest tells you which one to give up on.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Using this on prices that are not in order. Moving a finger then proves nothing.",
          "Letting both fingers stop on the same book. That spends one book twice.",
          "Moving the wrong finger. Too small means move the left one. Too big means move the right one.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The steps that never change with two pointers, and the choices you make for each question. The real work is finding a reason to move.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **pointer** is a variable holding the position of a box. Two of them move through the row in a planned way, so you never try every pair.",
        same: [
          "Put the two pointers at their starting places.",
          "Look at the items under them.",
          "Move past whatever can't matter any more, until the pointers meet or run out.",
        ],
        decide: ["Start", "Look at", "Move"],
        rows: [
          { question: "Which two sorted numbers add up to a target?", picks: ["both ends", "their sum", "small: left up. Big: right down"] },
          { question: "Which two walls hold the most water?", picks: ["both ends", "shorter height × distance", "the shorter wall"] },
          { question: "Does a text read the same both ways?", picks: ["both ends", "are the letters equal?", "both inward, skipping punctuation"] },
          { question: "Keep one of each value, in place", picks: ["both at the front", "is this different from the last kept?", "reader always, writer after a write"] },
        ],
      },
      {
        kind: "text",
        heading: "One row in full: two ends moving inward",
        body: `You get wall heights: 1, 8, 6, 2, 5, 4, 8, 3, 7. The walls stand one step apart. Pick two walls and fill the space between them with water. **What is the most water you can hold?**

Water spills over the shorter wall. So the amount is the shorter height times the distance between the walls.

Trying every pair of 9 walls means 36 pairs. Instead, start with the two outside walls, which are as far apart as possible. Then ask which wall to give up.

Give up the shorter one. Any other partner for it is closer, so the width shrinks. The height can't grow either, because the shorter wall still caps it. Nothing it could still make will beat what you just measured.`,
      },
      {
        kind: "cells",
        caption: "Most water between two walls",
        cells: ["1", "8", "6", "2", "5", "4", "8", "3", "7"],
        readouts: ["Water now", "Best so far"],
        steps: [
          { at: { left: 0, right: 8 }, lit: [0, 8], values: ["1 × 8 = 8", "8"], note: "The 1 is shorter, so it's finished. Move left." },
          { at: { left: 1, right: 8 }, lit: [1, 8], done: [0], values: ["7 × 7 = 49", "49"], note: "Height 7, width 7. Now the 7 is shorter, so move right." },
          { at: { left: 1, right: 7 }, lit: [1, 7], done: [0, 8], values: ["3 × 6 = 18", "49"], note: "The 3 is shorter. Move right." },
          { at: { left: 1, right: 6 }, lit: [1, 6], done: [0, 7, 8], values: ["8 × 5 = 40", "49"], note: "Both walls are 8. No closer partner can lift either, so dropping either is safe. The code moves right." },
          { at: { left: 1, right: 5 }, lit: [1, 5], done: [0, 6, 7, 8], values: ["4 × 4 = 16", "49"], note: "The 4 is shorter. Move right." },
          { at: { left: 1, right: 4 }, lit: [1, 4], done: [0, 5, 6, 7, 8], values: ["5 × 3 = 15", "49"], note: "The 5 is shorter. Move right." },
          { at: { left: 1, right: 3 }, lit: [1, 3], done: [0, 4, 5, 6, 7, 8], values: ["2 × 2 = 4", "49"], note: "The 2 is shorter. Move right." },
          { at: { left: 1, right: 2 }, lit: [1, 2], done: [0, 3, 4, 5, 6, 7, 8], values: ["6 × 1 = 6", "49"], note: "Last pair. The fingers would meet next, so the answer is 49." },
        ],
      },
      {
        kind: "code",
        heading: "The tank in code",
        intro: "`height` is the array of walls. `left` and `right` are **pointers**: variables that hold the index, or position, of a wall.",
        code: "most-water",
        notes: [
          { part: "right - left", text: "is the width of the tank." },
          { part: "Record first", text: "then move. Otherwise you skip the pair you are standing on." },
          { part: "The if", text: "moves whichever side is shorter. That one line is the whole idea." },
        ],
      },
      {
        kind: "code",
        heading: "A second row: both going the same way",
        intro: "**Keep one of each value in 1, 1, 2, 2, 3, in place.** Both pointers start at the front. `read` sees 1 and it is kept. The next 1 matches the last kept value, so only `read` moves. 2 is new and is written into box 1. The second 2 is skipped. 3 is written into box 2. The front is 1, 2, 3 and the count is 3.",
        code: "remove-duplicates",
        notes: [
          { part: "nums[write - 1]", text: "is the last value you kept. In a sorted array a repeat always matches it." },
          { part: "return write", text: "says how much of the front is the answer. Whatever sits after it doesn't matter." },
        ],
      },
      {
        kind: "text",
        heading: "Why it's quick",
        body: `Each step moves a pointer forward and none goes back, so with n items there are about n steps. This is **O(n)**, said "order n": twice the items, about twice the work. Trying every pair is **O(n²)**, about four times the work for twice the items. You need only a few variables, which is called O(1) extra space.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Is the row sorted, or may I sort it? If I must report original positions, sorting loses them.",
          "Am I fitting two items together, or tidying the row? That picks both ends, or both at the front. Joining two sorted rows takes one pointer on each.",
          "What do I check at the two pointers?",
          "For each result, which item can never help again? Move past that one.",
          "If you can't say why it can never help, don't move it: use another pattern.",
        ],
      },
      {
        kind: "check",
        question: "The left wall is 3 and the right wall is 9. Which pointer moves, and why?",
        options: [
          "Right, because the 9 is taller and has been used",
          "Left, because the 3 caps the water and every closer partner gives less width",
          "Both, to save time",
        ],
        answer: 1,
        why: "The shorter wall is the limit. Moving the taller one only makes the tank narrower while the 3 still caps it. Moving both can jump over the best pair.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Writing `left <= right` for pairs. That lets one item pair with itself.",
          "Sorting when the question asks for original positions. Sorting loses them.",
          "Moving the taller wall. It can skip the best answer.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why throwing a value away is safe, what happens when the order is missing, and how to reach for three values instead of two.",
    blocks: [
      {
        kind: "text",
        heading: "The promise the method keeps",
        body: `For a sorted pair with a target, one statement stays true the whole time: **if a pair exists, both of its values are still between \`left\` and \`right\`.**

It's true at the start. Now suppose the sum at the ends is too small. The value at \`right\` is the largest still in play, so the value at \`left\` can't reach the target with anything. Removing it removes no answer. The too-big case is the mirror image.

If the two pointers meet, the region holds no pair, so there never was one. You've ruled out every pair while looking at no more than n − 1 of them.`,
      },
      {
        kind: "text",
        heading: "Where it breaks",
        body: `Find two values adding to 9 in 5, 1, 4, 2, which is not sorted.

The ends give 5 + 2 = 7, too small, so the 5 is dropped. Then 1 + 2 = 3 and 4 + 2 = 6 are also too small, and the pointers meet. The method says there is no pair, yet 5 + 4 = 9.

Dropping the 5 relied on 2 being the largest partner, and it wasn't. Sort first, or if you must report original positions, use a **hash map**: a table that looks up a value and tells you where you saw it.`,
      },
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "Some need more pointers, or a memory beside each one. The reason for moving is still that an item is finished.",
        same: [
          "Place the pointers.",
          "Look at the items under them.",
          "Move only past what is finished.",
        ],
        decide: ["Start", "Look at", "Move"],
        rows: [
          { question: "Which different triples add to zero?", picks: ["fix one, then both ends of the rest", "the sum of three", "small: left up. Big: right down"] },
          { question: "Which different groups of four add to a target?", picks: ["fix two, then both ends of the rest", "the sum of four", "the same, skipping repeats"] },
          { question: "Sort 0s, 1s and 2s in one walk", picks: ["two at the front, one at the back", "the middle pointer's value", "send it to its group"] },
          { question: "How much rain do these bars hold?", picks: ["both ends", "the lower bar and the tallest on its side", "the lower side"] },
        ],
      },
      {
        kind: "text",
        heading: "Three values: fix one",
        body: `Take −1, 0, 1, 2, −1, −4 and find every different triple with sum 0.

Sort it: −4, −1, −1, 0, 1, 2. Fix one value, and you're back to a pair question on everything to its right, with a target equal to minus the fixed value. That is n rounds of an O(n) scan, so O(n²).

Repeats need care. Skip a fixed value equal to the previous one. After a hit, move \`left\` past copies of the value you used.`,
      },
      {
        kind: "cells",
        caption: "Triples with sum zero",
        cells: ["−4", "−1", "−1", "0", "1", "2"],
        readouts: ["Sum", "Found"],
        steps: [
          { at: { fixed: 0, left: 1, right: 5 }, lit: [0, 1, 5], values: ["−3", "none"], note: "Fix −4. The sums are −3, −3, −2, −1 as left moves. None reaches 0." },
          { at: { fixed: 1, left: 2, right: 5 }, lit: [1, 2, 5], done: [0], values: ["0", "−1 −1 2"], note: "Fix the first −1. The first try is a hit." },
          { at: { fixed: 1, left: 3, right: 4 }, lit: [1, 3, 4], done: [0], values: ["0", "2 triples"], note: "Both pointers step inward and hit again: −1, 0, 1." },
          { at: { fixed: 2 }, lit: [2], done: [0, 1], values: ["skipped", "2 triples"], note: "The second −1 would find the same triples, so skip it." },
          { at: { fixed: 3, left: 4, right: 5 }, lit: [3, 4, 5], done: [0, 1, 2], values: ["3", "2 triples"], note: "Fix 0. The only sum is 3, too big. The answer is the two triples." },
        ],
      },
      {
        kind: "code",
        heading: "Fix one, pair up the rest",
        code: "three-sum",
        notes: [
          { part: "i > 0 and nums[i] == nums[i - 1]", text: "skips a first value already tried. Comparing with the next one instead would lose triples like −1, −1, 2." },
          { part: "lo and hi", text: "are the same two pointers as before, searching only after `i`, so each triple comes up once." },
          { part: "Four values", text: "means two fixed loops and then the pair scan. With large numbers, use a 64-bit sum so it doesn't overflow." },
        ],
      },
      {
        kind: "text",
        heading: "Three pointers, and filling from the back",
        body: `**Sort 2, 0, 2, 1, 1, 0 in one walk.** Keep \`low\` for where the next 0 goes, \`high\` for where the next 2 goes, and \`mid\` for the item you are looking at. Swap a 0 to \`low\` and move both. Step over a 1. Swap a 2 to \`high\` and move \`high\` back, but not \`mid\`: what arrived has not been checked. The result is 0, 0, 1, 1, 2, 2.

To merge sorted 1, 4 and 2, 3 into a row with room, fill from the back. Write 4, then 3, then 2. The 1 is already in place. Filling from the front would cover the 4 before you moved it.`,
      },
      {
        kind: "text",
        heading: "A memory beside each pointer",
        body: `**How much rain stays on bars 3, 0, 2, 0, 4?** Above one bar, water reaches the lower of two heights: the tallest bar to its left and the tallest to its right.

Start at both ends and remember the tallest seen from each. Work on the side whose current bar is lower. The other side already has something at least that high, so this side's tallest sets the level.

The 3 is the lower end, so the left side works. The bars 0, 2, 0 get 3 − 0, 3 − 2 and 3 − 0: that is 3 + 1 + 3 = 7.`,
      },
      {
        kind: "check",
        question: "Why is it safe to skip the second −1 as the fixed value?",
        options: [
          "Because a value may only be used once in a triple",
          "Because every triple starting with it was already searched from the first −1",
          "Because negative values can't start a triple",
        ],
        answer: 1,
        why: "The first −1 searched a region that includes everything the second would see. A triple may still use both −1s, as −1, −1, 2 does.",
      },
      {
        kind: "list",
        heading: "Looks like two pointers, but isn't",
        items: [
          "**Unsorted input and you need original positions.** Use a hash map.",
          "**The longest stretch of neighbours that follows a rule.** That's a sliding window.",
          "**Finding one value or a boundary in sorted data.** Binary search halves the range each step.",
          "**A pair where the ends give no reason to drop either.** Without that reason, moving a pointer is a guess.",
        ],
      },
    ],
  },
};
