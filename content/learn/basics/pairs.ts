import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "pairs",
  title: "Keeping values together",
  summary: "Hold two or three values as one thing, give two answers back from a function, and sort a list of them.",
  blocks: [
    {
      kind: "text",
      heading: "A line on the menu",
      body: `Each line on a canteen menu has a name and a price: tea 20, samosa 12. They belong together. If you kept the names in one list and the prices in another, sorting the prices would leave the names behind, and tea would end up with the price of a samosa.

So you keep each line as one thing with two parts. You met this in the sorting lesson. Here is the whole tool.

[cpp] Two values make a \`pair\`, and three or more make a \`tuple\`. Both are part of the STL.

[java] There is no general pair to reach for. You declare a small \`record\` that names its parts, or use an \`int[]\` of length 2 when both parts are whole numbers.

[python] The tool is the \`tuple\`: values in round brackets, such as \`("tea", 20)\`.`,
    },
    {
      kind: "words",
      heading: "What you can do",
      items: [
        { word: "Make two", meaning: "[cpp] `pair<string, int> item = {\"tea\", 20};` Needs `#include <utility>`." },
        { word: "Make two", meaning: "[java] First `record Item(String name, int price) {}`, then `Item item = new Item(\"tea\", 20);`" },
        { word: "Make two", meaning: "[python] `item = (\"tea\", 20)`" },
        { word: "Read the parts", meaning: "[cpp] `item.first` and `item.second`" },
        { word: "Read the parts", meaning: "[java] `item.name()` and `item.price()`" },
        { word: "Read the parts", meaning: "[python] `item[0]` and `item[1]`" },
        { word: "Unpack", meaning: "[cpp] `auto [name, price] = item;` makes two variables at once. `auto` means C++ works out their types." },
        { word: "Unpack", meaning: "[python] `name, price = item` makes two variables at once." },
        { word: "Change a part", meaning: "[cpp] `item.second = 25;`" },
        { word: "Change a part", meaning: "[java] A record can't be changed. Make a new one: `item = new Item(item.name(), 25);`" },
        { word: "Change a part", meaning: "[python] A tuple can't be changed. Make a new one: `item = (item[0], 25)`" },
        { word: "Three values", meaning: "[cpp] `tuple<string, int, int> t = {\"Asha\", 72, 9};` then `get<0>(t)`, `get<1>(t)`, `get<2>(t)`. Needs `#include <tuple>`." },
        { word: "Three values", meaning: "[java] Give the record a third part: `record Student(String name, int mark, int roll) {}`" },
        { word: "Three values", meaning: "[python] `t = (\"Asha\", 72, 9)` then `t[0]`, `t[1]`, `t[2]`" },
        { word: "Two numbers", meaning: "[java] `int[] spot = {2, 5};` then `spot[0]` and `spot[1]`" },
      ],
    },
    {
      kind: "code",
      heading: "Two answers from one function",
      intro: "A function returns one thing. Make that thing hold two values, and you get both the smallest and the biggest back.",
      code: "smallest-and-biggest",
      output: "12 45",
      notes: [
        { part: "pair<int, int>", text: "[cpp] The two types between `<` and `>` are the types of the two parts. `return {small, big};` builds the pair." },
        { part: "record Ends", text: "[java] Names the two parts, so the line that reads `result.big()` explains itself." },
        { part: "return (small, big)", text: "[python] Builds a tuple. `small, big = ...` unpacks it straight away." },
        { part: "One-line if", text: "[cpp, java] When an `if` controls a single instruction, the `{ }` may be left out." },
        { part: "One-line if", text: "[python] A single instruction may sit on the same line, after the colon." },
      ],
    },
    {
      kind: "cells",
      caption: "Sorting a menu by price: names on top, prices below",
      cols: 4,
      cells: ["tea", "samosa", "juice", "bun", "20", "12", "40", "15"],
      readouts: ["What happens"],
      steps: [
        { values: ["as added"], note: "Four items. Each column is one pair." },
        { lit: [4, 5, 6, 7], values: ["compare"], note: "The sort looks only at the prices, because your rule says so." },
        { lit: [1, 5], values: ["12 first"], note: "12 is the smallest price, so the samosa belongs first." },
        { cells: ["samosa", "bun", "tea", "juice", "12", "15", "20", "40"], done: [0, 1, 2, 3, 4, 5, 6, 7], values: ["sorted"], note: "Each name has moved together with its own price. The real sort gets here by its own route." },
      ],
    },
    {
      kind: "code",
      heading: "Sort by the second value",
      code: "sort-by-price",
      output: "samosa 12\nbun 15\ntea 20\njuice 40",
      notes: [
        { part: "cheaper", text: "[cpp] Answers: must `a` come before `b`? Without it, pairs sort by the first part, then the second." },
        { part: "byPrice", text: "[java] `Integer.compare` gives below 0, 0 or above 0, which is what `sort` wants." },
        { part: "price_of", text: "[python] Tells the sort what to order by. Without it, tuples sort by the first part, then the second." },
        { part: "Cost", text: "Sorting a list of pairs is still O(n log n)." },
      ],
    },
    {
      kind: "code",
      heading: "Ties that go the other way",
      intro: "Cards have a width and a height. Order them by width, smallest first. When two widths are equal, put the **taller** one first. The first part goes up and the tie goes down.",
      code: "opposite-ties",
      output: "2 3\n5 4\n6 7\n6 4",
      notes: [
        { part: "before", text: "[cpp] Different widths: `<` puts the smaller first. Same width: `>` puts the bigger height first. Each part has its own sign." },
        { part: "compare", text: "[java] `Integer.compare(a, b)` puts small first. Swapping to `(b, a)`, as for the height, puts big first." },
        { part: "-height", text: "[python] The sort goes small to big. A minus sign turns the order round for that one part, so `reverse=True` isn't needed. It works for numbers, not for text." },
      ],
    },
    {
      kind: "text",
      heading: "Where else pairs turn up",
      body: `A seat in a hall is a row and a column. A move on a chess board is two such places. A score sheet is a name and a number. Whenever two values only make sense together, keep them together.

In practice questions, a common move is to remember each value **with its position** before sorting. After the sort the values have moved, but each still carries the position it came from, so you can report it.`,
    },
    {
      kind: "check",
      question: "Pairs are sorted by the number, smallest first: (Zoya, 3), (Arun, 9), (Bela, 5). What is the order of names?",
      options: ["Arun, Bela, Zoya", "Zoya, Bela, Arun", "Zoya, Arun, Bela"],
      answer: 1,
      why: "The rule looks at the numbers 3, 5 and 9, so Zoya, Bela, Arun. The first option is what you get by sorting on the name.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "[cpp] Writing `item[0]` for a pair. Use `.first`.",
        "[java] Comparing two records with `==`. Use `.equals()`.",
        "[java] Comparing two `int[]` with `==` or `.equals()`. Both ask whether they are the same array. Compare the numbers one by one.",
        "[python] Trying `item[1] = 25` on a tuple. It stops with an error.",
        "Mixing up which part is which. Write the order down once and keep to it.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Asha scored 34 runs, Ravi 71 and Meena 58. Keep each name with its runs, find the highest scorer, and print the name and runs.",
      hint: "Keep the best player so far, not only the best number. Then the name comes along.",
      code: "top-scorer",
      output: "Ravi 71",
    },
    {
      kind: "try",
      heading: "Your turn: two directions",
      task: "Students are (year, mark): (9, 60), (8, 75), (9, 88), (8, 91). Print them by year, smallest first, and within a year by mark, highest first. One student on each line.",
      hint: "Compare years first. Only when they are equal, compare marks the other way round.",
      code: "class-and-mark",
      output: "8 91\n8 75\n9 88\n9 60",
    },
  ],
};
