import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro: "Some questions ask for every possible choice, with none missed and none listed twice. This lesson shows an orderly way to do that, using pizza toppings.",
    blocks: [
      {
        kind: "text",
        heading: "The pizza menu",
        body: `A small pizza shop has three toppings: corn, onion and paneer. A pizza can have any of them, all of them, or none. Each topping goes on at most once.

The owner wants a menu. **What is every different pizza the shop can make?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Think of pizzas as they come to mind and write them down. Corn. Paneer and onion. Onion. Onion and paneer.

You have now written the same pizza twice, because the order you say the toppings in does not change the pizza. And when you run out of ideas, you can't be sure nothing is missing.`,
      },
      {
        kind: "text",
        heading: "The orderly way",
        body: `Use one plate. Write down what is on it. Then add a topping, and write that down too. Add another. When you can't add more, **take the last one off** and try a different one in its place.

One more rule stops repeats: after putting a topping on, only add toppings that come **later** in the list. So onion can follow corn, but corn can never follow onion.

This way of trying, stepping back and trying again is called **backtracking**. Press Next to watch the plate.`,
      },
      {
        kind: "graph",
        caption: "Every pizza from corn (C), onion (O) and paneer (P)",
        nodes: [
          { id: "n", label: "plain", x: 50, y: 0 },
          { id: "n0", label: "C", x: 18, y: 22 },
          { id: "n1", label: "O", x: 58, y: 22 },
          { id: "n2", label: "P", x: 86, y: 22 },
          { id: "n01", label: "CO", x: 10, y: 44 },
          { id: "n02", label: "CP", x: 32, y: 44 },
          { id: "n12", label: "OP", x: 58, y: 44 },
          { id: "n012", label: "COP", x: 10, y: 66 },
        ],
        edges: [["n", "n0"], ["n", "n1"], ["n", "n2"], ["n0", "n01"], ["n0", "n02"], ["n1", "n12"], ["n01", "n012"]],
        readouts: ["On the pizza", "Pizzas listed"],
        steps: [
          {
            lit: ["n"],
            done: [],
            path: [],
            values: ["plain", "1"],
            note: "Write down the plate as it is: a plain pizza. Then try adding toppings.",
          },
          { lit: ["n0"], done: ["n"], path: ["n-n0"], values: ["corn", "2"], note: "Add corn. Write it down." },
          {
            lit: ["n01"],
            done: ["n", "n0"],
            path: ["n-n0", "n0-n01"],
            values: ["corn, onion", "3"],
            note: "Add onion. Write it down.",
          },
          {
            lit: ["n012"],
            done: ["n", "n0", "n01"],
            path: ["n-n0", "n0-n01", "n01-n012"],
            values: ["corn, onion, paneer", "4"],
            note: "Add paneer. Write it down.",
          },
          {
            lit: ["n02"],
            done: ["n", "n0", "n01", "n012"],
            path: ["n-n0", "n0-n02"],
            values: ["corn, paneer", "5"],
            note: "Take off paneer and then onion. Add paneer. Write it down.",
          },
          {
            lit: ["n1"],
            done: ["n", "n0", "n01", "n012", "n02"],
            path: ["n-n1"],
            values: ["onion", "6"],
            note: "Take off paneer and then corn. Add onion. Write it down.",
          },
          {
            lit: ["n12"],
            done: ["n", "n0", "n01", "n012", "n02", "n1"],
            path: ["n-n1", "n1-n12"],
            values: ["onion, paneer", "7"],
            note: "Add paneer. Write it down.",
          },
          {
            lit: ["n2"],
            done: ["n", "n0", "n01", "n012", "n02", "n1", "n12"],
            path: ["n-n2"],
            values: ["paneer", "8"],
            note: "Take off paneer and then onion. Add paneer. Write it down. Nothing is left to try, so all 8 are listed.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          { word: "List", meaning: "Items kept in order. You can add to the end and remove from the end." },
          { word: "Position", meaning: "Where an item sits in a list. Counting starts at 0, so corn is at position 0." },
          { word: "Function", meaning: "A named set of steps that you can run by writing its name." },
          {
            word: "Recursion",
            meaning: "A function that runs itself, on a smaller part of the job. When that run ends, the earlier one carries on from where it paused.",
          },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each topping still allowed." },
          {
            word: "Copy",
            meaning: "A separate list with the same items. Changing the plate later does not change the copy.",
          },
        ],
      },
      {
        kind: "code",
        heading: "The pizza menu in code",
        intro: "`plate` is what is on the pizza now. `menu` collects the finished pizzas. `start` is the first position you may still use. You begin with `start` at 0 and both lists empty.",
        code: "pizza-menu",
        notes: [
          {
            part: "Saving the plate",
            text: "[python, java] writes down a copy of the plate. If you stored the plate itself, every line of the menu would change as you kept cooking.",
          },
          { part: "Saving the plate", text: "[cpp] writes down a copy of the plate. `push_back` makes the copy for you." },
          { part: "The loop", text: "goes through the toppings from `start` to the end." },
          { part: "Adding a topping", text: "puts one topping on." },
          {
            part: "Calling itself with i + 1",
            text: "lists every pizza that can be built on this plate, using only later toppings.",
          },
          {
            part: "Taking it off",
            text: "takes the last topping off again, so the next turn starts from the same plate as this one did.",
          },
        ],
      },
      {
        kind: "text",
        heading: "Why does it stop?",
        body: "Each run that calls itself gives a bigger `start`. When `start` reaches the end of the toppings, the loop has nothing to go through, so that run finishes and the one waiting for it continues.",
      },
      {
        kind: "check",
        question: "Right after listing corn with onion and paneer, which pizza is listed next?",
        options: ["Corn with paneer", "Onion", "Corn with onion"],
        answer: 0,
        why: "Take off paneer, then onion, leaving corn. The next topping to try after onion is paneer. Onion on its own comes only after everything that starts with corn is done.",
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The pizza menu is one question. Three steps never change, and you choose three things.",
        same: [
          "Choose one thing and add it.",
          "Carry on choosing from there.",
          "Take it off again and try the next one.",
        ],
        decide: ["What you can add", "What is not allowed", "When you write it down"],
        rows: [
          { question: "Every pizza from corn, onion and paneer", picks: ["a topping", "a topping earlier in the list than the last one", "every time"] },
          { question: "Every pair of friends you could take on a trip, out of 4", picks: ["a friend", "a friend earlier in the list than the last one", "when 2 are chosen: 6 pairs"] },
          { question: "Every order 3 friends can stand in a queue", picks: ["a friend", "a friend already in the queue", "when all 3 are in: 6 orders"] },
        ],
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "It says every, all, or list each one.",
          "An answer is built from one choice after another.",
          "The number of things to choose from is small, because the number of answers grows very fast. Three toppings give 8 pizzas and ten give 1,024.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Forgetting to take the topping off. The plate only gets fuller.",
          "[python, java] Saving the plate in place of a copy of it.",
          "Letting every topping follow every other. Corn with onion and onion with corn then both appear.",
        ],
      },
    ],
  },
  intermediate: {
    intro: "The steps that stay the same, three things you choose for each question, and how to give up early on a dead end.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "You build an answer in a list called `path`. Every question uses the same moves.",
        same: [
          "**Save** a copy of `path` if it is a finished answer.",
          "**Choose** one allowed item and add it.",
          "**Explore:** the function calls itself.",
          "**Undo:** remove the item and try the next.",
        ],
        decide: ["Choices", "Skip or stop", "Save when"],
        rows: [
          { question: "Every selection adding up to a target, reuse allowed", picks: ["this number or a later one", "stop at a number bigger than what is needed", "nothing is still needed"] },
          { question: "Every subset", picks: ["a number at a later position", "earlier positions", "on every call"] },
          { question: "Every ordering", picks: ["any number", "one already marked as used", "`path` holds all of them"] },
          { question: "Every matched string of n bracket pairs", picks: ["( or )", "( when n are used; ) when none is open", "the length is 2n"] },
          { question: "Is a word hidden in a letter grid?", picks: ["a neighbouring square", "used squares and wrong letters", "the last letter matches: stop"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `You have the numbers 2, 3 and 5, and a target of 5. **List every selection that adds up to the target.** A number may be used again, and [2, 3] and [3, 2] are the same answer.

The choices form a tree. The empty \`path\` is at the top, with one branch for each number you add. A function calling itself is **recursion**, and undoing a choice to try another is **backtracking**.

Two rules keep the tree small. After choosing a number, only choose that one or later ones, so no answer appears in two orders. With the numbers sorted, once one is bigger than what is still needed, stop: the rest are bigger too. Cutting off branches like this is called **pruning**.`,
      },
      {
        kind: "graph",
        caption: "Making 5 from 2, 3 and 5",
        nodes: [
          { id: "n", label: "[ ]", x: 50, y: 0 },
          { id: "n2", label: "2", x: 24, y: 22 },
          { id: "n3", label: "3", x: 56, y: 22 },
          { id: "n5", label: "5", x: 84, y: 22 },
          { id: "n22", label: "2,2", x: 12, y: 44 },
          { id: "n23", label: "2,3", x: 40, y: 44 },
        ],
        edges: [["n", "n2"], ["n", "n3"], ["n", "n5"], ["n2", "n22"], ["n2", "n23"]],
        readouts: ["Chosen", "Still needed", "Answers"],
        steps: [
          { lit: ["n"], done: [], path: [], values: ["[]", "5", "0"], note: "Nothing chosen. 5 is still needed." },
          { lit: ["n2"], done: ["n"], path: ["n-n2"], values: ["[2]", "3", "0"], note: "Choose 2. 3 is still needed." },
          {
            lit: ["n22"],
            done: ["n", "n2"],
            path: ["n-n2", "n2-n22"],
            values: ["[2, 2]", "1", "0"],
            note: "Choose 2 again, which is allowed. 1 is still needed. Even the smallest number, 2, is too big, so this call returns at once.",
          },
          {
            lit: ["n23"],
            done: ["n", "n2", "n22"],
            path: ["n-n2", "n2-n23"],
            values: ["[2, 3]", "0", "1"],
            note: "Undo that 2 and choose 3. Nothing is needed: record [2, 3].",
          },
          {
            lit: ["n3"],
            done: ["n", "n2", "n22", "n23"],
            path: ["n-n3"],
            values: ["[3]", "2", "1"],
            note: "Undo back to empty and choose 3. 2 is still needed. The loop here starts at 3, which is too big, so it stops. 2 is not tried, because [3, 2] would repeat [2, 3].",
          },
          {
            lit: ["n5"],
            done: ["n", "n2", "n22", "n23", "n3"],
            path: ["n-n5"],
            values: ["[5]", "0", "2"],
            note: "Undo the 3 and choose 5. Nothing is needed: record [5].",
          },
        ],
      },
      {
        kind: "code",
        heading: "Choose, explore, undo",
        code: "combination-sum",
        notes: [
          { part: "remain == 0", text: "means the path adds up. Save a copy." },
          { part: "break", text: "is the pruning. It is only right because the numbers are sorted." },
          {
            part: "backtrack(i, ...)",
            text: "passes `i`, so the same number can be chosen again. Passing `i + 1` would allow each only once.",
          },
          { part: "Removing the last number", text: "undoes the choice, so `path` is as it was before." },
        ],
      },
      {
        kind: "check",
        question: "The candidates are sorted: 2, 3, 6, 7. Still needed: 4. The loop is at 6. What should happen?",
        options: ["Skip 6 and try 7", "Stop the loop", "Choose 6 and undo it"],
        answer: 1,
        why: "6 is more than 4, and everything after it is bigger still. Skipping only 6 gives the right answers but wastes time on 7.",
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: `**List every matched string of 2 bracket pairs.** The choices are \`(\` and \`)\`. Count how many of each are used.

Start empty. Only \`(\` is allowed, since nothing is open. From \`(\` try \`((\`. Both \`(\` are now used, so only \`)\` fits: \`(()\`, then \`(())\`. Save it.

Undo back to \`(\` and try \`)\`, giving \`()\`. Then \`()(\` and \`()()\`. Save that too. There are 2 answers, and no bad string was ever finished. No sorting and no start position: only the skip rule and the save rule changed.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Does it want every answer, or any one that works? If only a count or a best value, think of dynamic programming.",
          "What is one step: a number, a letter, a cut point, a square?",
          "Does order matter? If not, pass a start position. If it does, mark what is used.",
          "Which choices can be refused at once, before going deeper?",
          "When is `path` finished? For one solution, return true and stop there.",
        ],
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `The work grows with the size of the tree, which can grow **exponentially**: each extra choice can multiply it. You can't avoid this when there are that many answers. Pruning removes dead branches.

Apart from the answers, the extra memory is \`path\` and the waiting calls.`,
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "[python, java] Saving `path` itself. Every saved answer then ends up empty.",
          "Undoing the list but forgetting to clear the used mark.",
          "Using `break` on numbers that are not sorted.",
        ],
      },
    ],
  },
  advanced: {
    intro: "Why every answer appears exactly once, how repeated input values break that, and why pruning has conditions.",
    blocks: [
      {
        kind: "text",
        heading: "Why nothing is missed or repeated",
        body: `Two facts carry the method. First, each call leaves \`path\` exactly as it found it, so sibling branches start from the same state. This is why one shared list is enough, and why every choose needs its own undo.

Second, each answer can be written in only one way: with its positions increasing. The loop tries every possible next position, so that one way is reached. It only ever moves forward through the positions, so no other order can be built.`,
      },
      {
        kind: "text",
        heading: "Repeated values break it",
        body: `With input 1, 2, 2 the positions still differ, but the values don't. Choosing the second or the third item gives [1, 2] twice.

Sort, then at each call skip a value equal to the one before it: \`i > start and nums[i] == nums[i - 1]\`. Writing \`i > 0\` is too strong. It also forbids taking the second 2 directly under the first, and [2, 2] disappears.`,
      },
      {
        kind: "graph",
        caption: "Subsets of 1, 2, 2 without repeats",
        nodes: [
          { id: "n", label: "[ ]", x: 50, y: 0 },
          { id: "a", label: "1", x: 24, y: 22 },
          { id: "b", label: "2", x: 58, y: 22 },
          { id: "b2", label: "2", x: 86, y: 22 },
          { id: "ab", label: "1,2", x: 14, y: 44 },
          { id: "ab2", label: "1,2", x: 38, y: 44 },
          { id: "bb", label: "2,2", x: 58, y: 44 },
          { id: "abb", label: "1,2,2", x: 14, y: 66 },
        ],
        edges: [["n", "a"], ["n", "b"], ["n", "b2"], ["a", "ab"], ["a", "ab2"], ["b", "bb"], ["ab", "abb"]],
        readouts: ["Recorded"],
        steps: [
          { lit: ["n"], done: [], tags: {  }, values: ["1"], note: "Sorted input 1, 2, 2. Record the empty set." },
          { lit: ["a"], done: ["n"], tags: {  }, values: ["2"], note: "Choose 1 and record." },
          { lit: ["ab"], done: ["n", "a"], tags: {  }, values: ["3"], note: "Choose the first 2 and record." },
          {
            lit: ["abb"],
            done: ["n", "a", "ab"],
            tags: {  },
            values: ["4"],
            note: "Choose the second 2 and record. It is one level deeper than the first 2, so it is allowed.",
          },
          {
            lit: ["ab2"],
            done: ["n", "a", "ab", "abb"],
            tags: { ab2: "skipped" },
            values: ["4"],
            note: "Back under 1. The second 2 would fill the same place the first 2 already filled. Skip it.",
          },
          {
            lit: ["b"],
            done: ["n", "a", "ab", "abb"],
            tags: { ab2: "skipped" },
            values: ["5"],
            note: "Back at the top. Choose the first 2 and record.",
          },
          {
            lit: ["bb"],
            done: ["n", "a", "ab", "abb", "b"],
            tags: { ab2: "skipped" },
            values: ["6"],
            note: "Choose the second 2 one level down, and record [2, 2].",
          },
          {
            lit: ["b2"],
            done: ["n", "a", "ab", "abb", "b", "bb"],
            tags: { ab2: "skipped", b2: "skipped" },
            values: ["6"],
            note: "At the top again, the second 2 repeats the first. Skip it. Six different subsets.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Subsets with repeats",
        code: "subsets-dup",
        notes: [
          { part: "Sorting", text: "puts equal values side by side, so one comparison finds them." },
          { part: "i > start", text: "lets the first choice at each depth through and blocks its twins." },
        ],
      },
      {
        kind: "text",
        heading: "Pruning needs a reason",
        body: `\`break\` says: nothing after this can work. Take candidates 5, 2 and target 4, unsorted. The loop meets 5, which is too big, and stops. It never tries 2, so [2, 2] is lost. Sorted as 2, 5 it is found.

The same care applies to negative numbers: a total that is too big can still come down, so you may not stop at all.`,
      },
      {
        kind: "code",
        heading: "When order counts",
        intro: "For **permutations**, meaning all orderings, [1, 2] and [2, 1] differ. A start position would forbid the second, so use a mark for what is taken.",
        code: "permutations",
        notes: [
          { part: "used[i]", text: "and `path` are changed together and undone together." },
          { part: "Cost", text: "is O(n · n!): n! orderings, each copied in n steps." },
        ],
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        intro: "Choose, explore and undo stay. What gets harder is checking quickly which choices are allowed.",
        same: ["Save or report a finished answer.", "Choose, explore, undo."],
        decide: ["Choices", "Skip or stop", "Save when"],
        rows: [
          { question: "Every different ordering when values repeat", picks: ["any unused position", "a repeat whose earlier twin is unused", "all positions used"] },
          { question: "Every way to place n queens so none attack", picks: ["a column in this row", "a used column or diagonal", "every row is filled"] },
          { question: "Fill a sudoku", picks: ["a digit for the next empty square", "digits in its row, column or box", "no square is empty: stop"] },
          { question: "Which of many words are in a letter grid?", picks: ["a neighbouring square", "letters that no word continues with", "a word ends here"] },
        ],
      },
      {
        kind: "text",
        heading: "Fast checks",
        body: `**Twins in orderings.** Sort, then skip a value equal to the one before it while that one is unused. Equal values are then always taken left to right.

**Queens.** Put one in each row. Keep sets of used columns, row − column and row + column. Squares on one diagonal share one of those numbers.

**One answer only.** In sudoku, make the function return true or false. On true, return at once without undoing, so the digits stay. On false, clear the square and try the next digit.`,
      },
      {
        kind: "text",
        heading: "Many words at once",
        body: `Searching the grid once per word repeats work. Put the words in a **letter tree**, also called a trie: cat and car share the path c, a, then split into t and r. Mark where each word ends.

Walk the grid and the tree together. If no branch of the tree has the letter in this square, stop. When you reach an end mark, save the word and remove the mark, so it is not saved twice. Keep going, because a longer word may continue.`,
      },
      {
        kind: "check",
        question: "A question asks only **how many** ways there are to make 500 from a set of coins. What should you use?",
        options: [
          "Backtracking, counting at each leaf",
          "Dynamic programming, reusing the count for each smaller amount",
          "Backtracking with more pruning",
        ],
        answer: 1,
        why: "Backtracking visits every single way, and there can be a huge number of them. The same remaining amount comes up again and again, so work out its count once and reuse it.",
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**A count or a best value** with repeated smaller problems: dynamic programming.",
          "**Finding what is connected** in a grid or graph: a plain search that marks cells and never unmarks them.",
          "**Very large inputs**: no list of all answers can fit, so the question wants something cleverer.",
        ],
      },
    ],
  },
};
