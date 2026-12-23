import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "classes",
  title: "Making your own class",
  summary: "Make a thing that keeps its own values and has functions that use them.",
  blocks: [
    {
      kind: "text",
      heading: "A wallet that remembers",
      body: `A function forgets its variables when it ends. But think of a wallet. You put money in today, spend some tomorrow, and it still knows what is left.

To build that in code, you keep the values and the functions that use them together, as one thing. The description of such a thing is called a **class**. A thing made from the description is an **object**. One class can make many objects, and each keeps its own values.`,
    },
    {
      kind: "words",
      heading: "New words",
      items: [
        { word: "Field", meaning: "A variable that belongs to an object. It stays as long as the object does." },
        { word: "Method", meaning: "A function that belongs to a class. You call it on one object, with a dot: `mine.add(50)`." },
        { word: "Constructor", meaning: "The steps that run once, when an object is made. They give the fields their first values." },
      ],
    },
    {
      kind: "code",
      heading: "Two wallets",
      code: "wallet",
      output: "not enough\n120 10",
      notes: [
        { part: "class Wallet", text: "[cpp] Starts the description. The `;` after the closing bracket is needed." },
        { part: "static class Wallet", text: "[java] Starts the description. Inside your practice program it needs `static`; treat that as part of the frame." },
        { part: "class Wallet", text: "[python] Starts the description." },
        { part: "int money", text: "[cpp] The field. Lines above `public:` can be used only by the wallet's own methods." },
        { part: "private int money", text: "[java] The field. `private` means only the wallet's own methods can use it." },
        { part: "self.money", text: "[python] The field. `self` is the object the method was called on, so `self.money` is that object's money. A plain `money` would be forgotten when the method ends." },
        { part: "Wallet(int start)", text: "[cpp, java] The constructor. It has the class's name and no return type." },
        { part: "__init__", text: "[python] The constructor. There are two underscores on each side." },
        { part: "Wallet mine(100)", text: "[cpp] Makes one object and runs the constructor with `start` as 100." },
        { part: "new Wallet(100)", text: "[java] Makes one object and runs the constructor with `start` as 100." },
        { part: "Wallet(100)", text: "[python] Makes one object and runs `__init__` with `start` as 100." },
        { part: "self", text: "[python] Every method lists `self` first. You don't pass it: in `mine.add(50)`, `self` is `mine`." },
        { part: "mine.add(50)", text: "Changes `mine` only. `yours` still has 10, so it can't spend 30." },
      ],
    },
    {
      kind: "cells",
      caption: "The values stay between calls",
      cells: ["", ""],
      cellLabels: ["mine", "yours"],
      readouts: ["Call", "Gives back"],
      steps: [
        { cells: ["100", ""], lit: [0], values: ["make mine", "-"], note: "The constructor puts 100 in `mine`." },
        { cells: ["100", "10"], lit: [1], values: ["make yours", "-"], note: "A second object, with its own money." },
        { cells: ["150", "10"], lit: [0], values: ["mine.add(50)", "nothing"], note: "`add` starts from the 100 that was kept." },
        { cells: ["120", "10"], lit: [0], values: ["mine.spend(30)", "true"], note: "There is enough, so it takes 30 away." },
        { cells: ["120", "10"], lit: [1], values: ["yours.spend(30)", "false"], note: "30 is more than 10. Nothing changes." },
      ],
    },
    {
      kind: "text",
      heading: "Design questions on LeetCode",
      body: `Some questions have "Design" in the name, or ask you to "implement" a class. You write only the class. The site makes one object, then calls your methods one after another, and checks what each call gives back. The fields are how an earlier call leaves something for a later one.

One such question gives you a list of numbers once, then asks many times for the sum from position \`left\` to position \`right\`. Here is the empty shell you get.`,
    },
    {
      kind: "code",
      heading: "The empty shell",
      code: "design-shell",
      notes: [
        { part: "Fields", text: "[cpp] The shell has none. Add yours above `public:`." },
        { part: "Fields", text: "[java] The shell has none. Add yours at the top of the class." },
        { part: "Fields", text: "[python] The shell has none. Make them in `__init__`, as `self.` something." },
        { part: "NumArray(...)", text: "[cpp, java] The constructor. Fill your fields here from `nums`." },
        { part: "__init__", text: "[python] The constructor. Fill your fields here from `nums`." },
        { part: "sumRange", text: "Work out the answer from your fields and `return` it." },
        { part: "Names", text: "Keep the class and method names as given. The site calls them by those names." },
      ],
    },
    {
      kind: "recipe",
      heading: "Any design question",
      same: [
        "Read every method and what it must give back.",
        "Decide what to keep between calls. Make those fields.",
        "Set the fields up in the constructor.",
        "In each method, use the fields, and update them so they stay true.",
      ],
      decide: ["What to keep", "What each method does"],
      rows: [
        {
          question: "A counter you can press with any amount, and undo",
          picks: ["The total, and a list of the amounts pressed", "Press adds to both. Undo takes the last amount off the list and subtracts it."],
        },
        {
          question: "A list that answers sums of a stretch, many times",
          picks: ["For each position, the sum of everything before it", "The constructor builds these sums. A question subtracts one from another."],
        },
        {
          question: "A stack that can also tell its smallest item",
          picks: ["The items, and beside each, the smallest so far", "Add stores the item with the smaller of it and the old smallest. Remove drops both. Smallest reads the top."],
        },
      ],
    },
    {
      kind: "check",
      question: "`a` and `b` are two new wallets, each made with 20. You call `a.add(5)` and then `b.add(1)`. What does `a.balance()` give?",
      options: ["20", "25", "26"],
      answer: 1,
      why: "Each object keeps its own money, so only the 5 went into `a`. 26 would mean both wallets shared one field. 20 would mean the field was forgotten after the call.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[python] Writing `money` for `self.money`. The method can't find the field, or makes a new variable that is soon forgotten.",
        "[python] Leaving `self` out of a method's brackets.",
        "[cpp, java] Writing the type again in the constructor, as in `int money = start;`. That makes a new variable, and the field is never set.",
        "Setting a field up inside a method that runs many times. It starts over on every call.",
        "Changing one field and forgetting another that depends on it.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn: undo",
      task: "Write a class `Counter` that starts at 0, with `press(amount)`, `undo()` which takes back the last press, and `value()`. Press 5, 3 and 10, print the value, undo twice, and print it again.",
      hint: "Keep the total and a list of amounts. Undo removes the last amount from the list and subtracts it.",
      code: "undo-counter",
      output: "18\n5",
    },
    {
      kind: "try",
      heading: "Your turn: fill the shell",
      task: "Fill in `NumArray`. Make one from 3, 1, 4, 1, 5. Print the sum of positions 0 to 2, then of positions 1 to 4. Positions start at 0.",
      hint: "In the constructor build a list 0, 3, 4, 8, 9, 14: each entry is the total before that position. The sum from `left` to `right` is the entry at `right + 1` minus the entry at `left`.",
      code: "running-sums",
      output: "8\n11",
    },
  ],
  practice: [
    { title: "Range Sum Query - Immutable", href: "https://leetcode.com/problems/range-sum-query-immutable/", note: "The shell from this lesson." },
    { title: "Min Stack", href: "https://leetcode.com/problems/min-stack/", note: "Keep the smallest so far beside each item." },
  ],
};
