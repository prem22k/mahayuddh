import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some questions ask about a group of things sitting next to each other in a row. This lesson shows a quick way to check every such group, without starting over each time.",
    blocks: [
      {
        kind: "text",
        heading: "Start with a juice shop",
        body: `Ravi runs a small juice shop. He wrote down how many glasses he sold each day this week: 2, 1, 5, 1, 3, 2.

He wants to know one thing. **Which 3 days in a row sold the most?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Add up the first three days: 2 + 1 + 5 = 8. Move one day ahead and add three days again: 1 + 5 + 1 = 7. Keep going until the week ends, and remember the biggest total.

This works. But look at what got repeated. Tuesday's 1 and Wednesday's 5 were in both groups, so we added them twice.

With 3 days, that's a tiny waste. If each group had 1,000 days, we'd add almost the same 1,000 numbers again at every step.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Picture a frame that covers exactly three days. Slide it one day to the right. Only two things change: **one new day comes in** on the right, and **one old day goes out** on the left. The days in the middle stay.

So don't add everything again. Take the total you already have, add the new day, and take away the old one. That frame is called a **window**. Sliding it along the row is where the name comes from.

Press Next and watch the total.`,
      },
      {
        kind: "window",
        caption: "Ravi's week, three days at a time",
        cells: ["2", "1", "5", "1", "3", "2"],
        cellLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        valueLabel: "Total in the window",
        bestLabel: "Biggest so far",
        steps: [
          { from: 0, to: 2, note: "Add the first three days: 2 + 1 + 5 = 8.", value: "8", best: "8" },
          { from: 1, to: 3, note: "Thursday's 1 comes in. Monday's 2 goes out. 8 + 1 − 2 = 7.", value: "7", best: "8" },
          { from: 2, to: 4, note: "Friday's 3 comes in. Tuesday's 1 goes out. 7 + 3 − 1 = 9. That's a new biggest.", value: "9", best: "9" },
          { from: 3, to: 5, note: "Saturday's 2 comes in. Wednesday's 5 goes out. 9 + 2 − 5 = 6. The answer is 9: Wednesday to Friday.", value: "6", best: "9" },
        ],
      },
      {
        kind: "check",
        question: "A window covers 4, 2 and 6, so its total is 12. The next number is 3. What is the total after sliding one step?",
        options: ["15", "11", "9"],
        answer: 1,
        why: "3 comes in and 4 goes out: 12 + 3 − 4 = 11. If you got 15, you added the 3 but forgot to take away the 4.",
      },
      {
        kind: "words",
        heading: "Four words before the code",
        items: [
          { word: "Array", meaning: "A row of boxes, each holding one value. Ravi's six numbers are an array. Python calls it a list, and C++ calls it a vector." },
          { word: "Index", meaning: "The number of a box. Counting starts at 0, so the first box is box 0 and the third is box 2." },
          { word: "Variable", meaning: "A name for a value you want to remember, like `total`. You can change the value later." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each day in our case." },
        ],
      },
      {
        kind: "code",
        heading: "The same idea in code",
        intro: "Here `sales` is Ravi's array, and `k` is how many days the window covers. In our story, `k` is 3.",
        code: "best-days",
        notes: [
          { part: "The first loop", text: "adds up the first `k` days. That's the window before it moves." },
          { part: "best = total", text: "says the first group is the best one so far. It's the only one we've seen." },
          { part: "The second loop", text: "slides the window. Each turn adds the new day and takes away the old one." },
          { part: "day - k", text: "is the box that just fell out. If the new day is box 3 and the window covers 3 days, box 0 is the one that left." },
          { part: "The last if", text: "keeps the bigger of the two totals." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The juice shop is one question. Many others are solved the same way. Three steps never change, and you choose two things.",
        same: [
          "Work out the first group.",
          "Slide one step: put in the item that arrives, and take out the one that leaves.",
          "Compare with the best group so far.",
        ],
        decide: ["What you keep", "What wins"],
        rows: [
          { question: "Which 3 days in a row sold the most?", picks: ["the total sold", "the biggest total"] },
          { question: "Which 7 days in a row were the coldest?", picks: ["the total of the temperatures", "the smallest total"] },
          { question: "Which 5 letters side by side have the most vowels?", picks: ["how many vowels are inside", "the biggest count"] },
        ],
      },
      {
        kind: "text",
        heading: "How much faster is it?",
        body: `Say Ravi has 1,000 days written down and wants the best 100 days in a row. The slow way does about 90,000 additions. The quick way does about 1,900.

The answer is the same. The computer just stops redoing work it already did.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It asks about things next to each other: days in a row, or letters side by side.",
          "It tells you the size of the group, like 3 days or 10 letters.",
          "It asks for the most, the least, or how many.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Forgetting to take away the day that left. The total then grows forever.",
          "Starting `best` at 0. If every number is below zero, 0 is a wrong answer. Start with the first window's total.",
          "Asking for a window bigger than the array. There's no such group, so check for that first.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The beginner level kept the window the same size. Most questions give you a rule instead. This level shows the steps that never change, and the three things you decide for each question.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Every sliding window question is solved with the same three steps. What differs is what you remember, what makes the window wrong, and when you record the answer.",
        same: [
          "**Grow.** Take in one new item on the right.",
          "**Shrink.** While the window is wrong, drop items from the left.",
          "**Record.** Write down the answer when the window is right.",
        ],
        decide: ["Remember", "Shrink when", "Record"],
        rows: [
          { question: "Longest piece with no letter repeated", picks: ["how many of each letter", "a letter is there twice", "after shrinking: the longer length"] },
          { question: "Longest stretch with at most k zeros", picks: ["how many zeros", "there are more than k zeros", "after shrinking: the longer length"] },
          { question: "Shortest stretch that adds up to a target", picks: ["the total", "the total has reached the target", "while shrinking: the shorter length"] },
          { question: "How many stretches have a product under k", picks: ["the product", "the product is k or more", "after shrinking: add the window's length"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `Take the first question in that table. Look at the text \`pwwkew\`. **What is the longest stretch with no letter repeated?**

Nobody told us how long the window should be. So we let it find out. Take in one new letter on the right. If that breaks the rule, drop letters from the left until the rule holds again. Then check whether this window is the longest one so far.`,
      },
      {
        kind: "window",
        caption: "Longest stretch of pwwkew with no repeats",
        cells: ["p", "w", "w", "k", "e", "w"],
        valueLabel: "Letters in the window",
        bestLabel: "Longest so far",
        steps: [
          { from: 0, to: 0, note: "Take p. Nothing repeats.", value: "1", best: "1" },
          { from: 0, to: 1, note: "Take w. Still nothing repeats.", value: "2", best: "2" },
          { from: 2, to: 2, note: "Take the second w. Now there are two, so drop p, then drop the first w.", value: "1", best: "2" },
          { from: 2, to: 3, note: "Take k. Fine.", value: "2", best: "2" },
          { from: 2, to: 4, note: "Take e. Fine, and this is the longest yet.", value: "3", best: "3" },
          { from: 3, to: 5, note: "Take w. There are two again, so drop the older one. The answer stays 3.", value: "3", best: "3" },
        ],
      },
      {
        kind: "code",
        heading: "The three moves in code",
        intro: "We need to know how many of each letter is inside the window, so we keep a small table called `count`. It maps a letter to a number.",
        code: "longest-substring",
        notes: [
          { part: "count", text: "is the memory of the window. Update it when a letter comes in, and again when one goes out." },
          { part: "while, not if", text: "because one drop may not be enough. In `abba`, when the second b arrives you must drop a and then the first b." },
          { part: "right - left + 1", text: "is how many letters are in the window. From box 2 to box 4 there are three boxes, and 4 − 2 + 1 = 3." },
        ],
      },
      {
        kind: "check",
        question: "The window holds a, b, c and the next letter is b. No letter may repeat. What's left after you fix the window?",
        options: ["b, c, b", "c, b", "just b"],
        answer: 1,
        why: "Drop a and you have b, c, b, which still has two b's. Drop that first b too and you have c, b. Now the rule holds, so stop.",
      },
      {
        kind: "text",
        heading: "A loop inside a loop, but still quick",
        body: `Two loops usually means slow. Here it doesn't, and you can see why by counting moves. Each letter comes in once. Each letter goes out at most once. For 1,000 letters, that's at most 2,000 moves in total.

People write this as **O(n)**, said "order n". It means that if the text gets twice as long, the work gets about twice as long.

Checking every start with every end is **O(n²)**, "order n squared". There, twice the text means about four times the work.`,
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: `**What is the shortest stretch of 2, 3, 1, 2, 4, 3 that adds up to at least 7?** Same three steps, new choices.

Remember the total. The window is good once the total is 7 or more, so now you shrink **because it is good**, to see if a shorter one is good too. That means you record inside the shrinking step.

Take 2, 3, 1, 2 and the total is 8: length 4. Drop the 2, and 6 is too small, so grow again. Later 4, 3 gives 7 with length 2, and that is the answer.

This works because all the numbers are above zero. Dropping one always makes the total smaller.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Say what it asks in the words \"longest\", \"shortest\" or \"how many stretches where...\". If you can't, it may be another pattern.",
          "Finish this sentence: \"the window is wrong when...\". That is your shrinking rule.",
          "Ask what you must remember to check that rule at once, without looking through the window again.",
          "Longest or how many: record after shrinking. Shortest: record while shrinking.",
          "For how many, add `right - left + 1`. If the window is fine, every shorter one ending at `right` is fine too, and there are that many.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Recording the answer before the window is fixed. Shrink first, then record.",
          "Moving `left` without updating `count`. The table then remembers letters that already left.",
          "Leaving keys with a count of 0 in the table when you use its size to count different values. Delete them.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "When a window is safe to use, when it quietly gives a wrong answer, and two ideas that open up most of the hard questions.",
    blocks: [
      {
        kind: "text",
        heading: "When it's safe to drop from the left",
        body: `When you drop an item, you never look at it again. That's only safe if a broken window **stays broken** however far you extend it to the right.

Repeated letters work that way. Once w is in there twice, adding more letters can't fix it. Totals of positive numbers work that way too: once you're over the limit, adding more only takes you further over.

The word for this is **monotonic**. It means "only moves in one direction".`,
      },
      {
        kind: "text",
        heading: "How negative numbers break it",
        body: `Find the longest stretch of 4, −2, 1 with a total of at most 3.

The window takes 4, sees it's over 3, and drops it for good. It ends with −2, 1, which has length 2. But all three together make 4 − 2 + 1 = 3, so the right answer is 3.

The −2 would have rescued the 4, but the window had already let it go. When numbers can be negative, use prefix sums instead.`,
      },
      {
        kind: "recipe",
        heading: "Hard questions, same three choices",
        intro: "The hardest questions still use grow, shrink and record. The work is in choosing what to remember.",
        same: ["Grow on the right.", "Shrink from the left while the window is wrong, or while it is good if you want the shortest.", "Record when it is right."],
        decide: ["Remember", "Shrink when", "Record"],
        rows: [
          { question: "How many stretches have exactly k different numbers", picks: ["how many of each number", "more than k different, then again with k − 1", "add the window's length, then subtract the two counts"] },
          { question: "Shortest piece that holds every needed letter", picks: ["what is still missing", "nothing is missing", "while shrinking: the shorter piece"] },
          { question: "The biggest number in every window of k", picks: ["a waiting line of numbers that can still win", "the front of the line has left the window", "the front of the line, once the window holds k"] },
        ],
      },
      {
        kind: "code",
        heading: "Counting windows with exactly k",
        intro: `**How many stretches of 1, 2, 1, 2, 3 have exactly 2 different numbers?** "Exactly" is awkward for a window. "At most" is easy: if the window from \`left\` to \`right\` is fine, every shorter one ending at \`right\` is fine too. That's \`right - left + 1\` stretches at once.

So count the stretches with at most 2 different numbers, which is 12. Take away the ones with at most 1, which is 5. What remains has exactly 2: 12 − 5 = 7.`,
        code: "exactly-k",
        notes: [
          { part: "The helper", text: "is the normal grow-and-shrink window. It adds to a count instead of keeping the longest." },
          { part: "Two passes", text: "still take O(n) time, because running a quick scan twice is still quick." },
        ],
      },
      {
        kind: "text",
        heading: "The biggest value in every window",
        body: `Now the window has a fixed size and you want the biggest number inside it at each step. A total is easy to update when something leaves. The biggest isn't: if it leaves, who's next?

Keep a short **waiting line** of numbers that could still become the biggest. When a new number arrives, remove every smaller number from the back of the line. They can never win, because the new one is bigger and will stay in the window longer. The front of the line is always the biggest.`,
      },
      {
        kind: "window",
        caption: "Biggest of every three numbers",
        cells: ["1", "3", "−1", "−3", "5", "3"],
        valueLabel: "Waiting line",
        bestLabel: "Biggest in this window",
        steps: [
          { from: 0, to: 2, note: "3 arrives and removes 1. Then −1 joins behind 3, in case 3 leaves first.", value: "3, −1", best: "3" },
          { from: 1, to: 3, note: "−3 joins the back of the line. 3 is still in the window.", value: "3, −1, −3", best: "3" },
          { from: 2, to: 4, note: "5 arrives. The old 3 has slid out, and 5 beats everyone else, so the line empties.", value: "5", best: "5" },
          { from: 3, to: 5, note: "3 joins behind 5. It gets its turn if 5 leaves.", value: "5, 3", best: "5" },
        ],
      },
      {
        kind: "code",
        heading: "The waiting line in code",
        intro: "The line needs to drop numbers from both ends. A structure that can do that is called a **deque**, said \"deck\".",
        code: "window-max",
        notes: [
          { part: "Boxes, not values", text: "go in the line. You need the box number to tell when something has slid out." },
          { part: "Still O(n)", text: "because each number joins the line once and leaves it at most once." },
          { part: "Memory", text: "is O(k): the line never holds more than one window's worth of numbers." },
        ],
      },
      {
        kind: "check",
        question: "Which of these can't be solved by growing and shrinking a window?",
        options: [
          "Longest stretch with at most 2 different letters",
          "Biggest total of any 5 neighbours",
          "How many stretches add up to exactly 7, with negative numbers allowed",
        ],
        answer: 2,
        why: "With negative numbers, a total that's too big can come back down later, so dropping from the left can lose answers. Use prefix sums with a table of totals you've already seen.",
      },
      {
        kind: "list",
        heading: "Looks like a window, but isn't",
        items: [
          "**The items don't have to be neighbours.** Picking letters with gaps between them is usually dynamic programming or greedy.",
          "**You need a pair from a sorted array.** The two numbers can be far apart. Use two pointers, one from each end.",
          "**A total with negative numbers.** Use prefix sums.",
        ],
      },
    ],
  },
};
