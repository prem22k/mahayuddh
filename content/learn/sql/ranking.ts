import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "ranking",
  title: "Numbering rows: who came first",
  summary: "Give each row a place in order, in the whole table or inside its own group.",
  blocks: [
    {
      kind: "text",
      heading: "A place for every order",
      body: `The canteen wants its orders listed from biggest to smallest, with a place next to each one: 1st, 2nd, 3rd.

GROUP BY can't do this, because it squashes many rows into one. You need to **keep every row, and write a number next to each one, worked out from its neighbours**. SQL calls this a **window function**. The window is the set of rows it looks at.

There are three ways to number, and they only differ when two rows tie.`,
    },
    {
      kind: "cells",
      caption: "Six orders, by quantity",
      cells: ["4", "3", "2", "2", "2", "1"],
      readouts: ["ROW_NUMBER", "RANK", "DENSE_RANK"],
      steps: [
        { lit: [0], values: ["1", "1", "1"], note: "The biggest quantity. All three say 1." },
        { lit: [1], done: [0], values: ["2", "2", "2"], note: "No tie yet, so all three say 2." },
        { lit: [2], done: [0, 1], values: ["3", "3", "3"], note: "The first of three rows with quantity 2." },
        { lit: [3], done: [0, 1, 2], values: ["4", "3", "3"], note: "A tie. ROW_NUMBER keeps counting. The other two repeat 3." },
        { lit: [4], done: [0, 1, 2, 3], values: ["5", "3", "3"], note: "Still tied." },
        { lit: [5], done: [0, 1, 2, 3, 4], values: ["6", "6", "4"], note: "After the tie, RANK jumps to 6 because five rows are ahead. DENSE_RANK goes to 4, the next number." },
      ],
    },
    {
      kind: "sql",
      heading: "All three side by side",
      intro: "Run it and find the tied rows. Then remove `, id` from the ROW_NUMBER line: tied rows may then be numbered in any order.",
      query: "SELECT id, quantity,\n  ROW_NUMBER() OVER (ORDER BY quantity DESC, id) AS row_num,\n  RANK() OVER (ORDER BY quantity DESC) AS rank_num,\n  DENSE_RANK() OVER (ORDER BY quantity DESC) AS dense_num\nFROM orders\nORDER BY quantity DESC, id;",
      notes: [
        { part: "OVER (...)", text: "turns the function into a window function. Inside it, you say what order to number in." },
        { part: "Two ORDER BYs", text: "do different jobs. The one inside OVER decides the numbers. The one at the end decides how rows are listed." },
        { part: "row_num, rank_num", text: "are names we chose. `rank` alone is a word MySQL keeps for itself, so avoid it." },
      ],
    },
    {
      kind: "sql",
      heading: "Start again for each group",
      intro: "`PARTITION BY kind` starts the numbering at 1 again for each kind. You can't test a window function in WHERE, so name the step with WITH and test it outside. Change `place = 1` to `place <= 2`.",
      query: "WITH ranked AS (\n  SELECT name, kind, price,\n    ROW_NUMBER() OVER (PARTITION BY kind ORDER BY price DESC) AS place\n  FROM items\n)\nSELECT name, kind, price\nFROM ranked\nWHERE place = 1\nORDER BY kind;",
      notes: [
        { part: "Top N per group", text: "is the name for this shape of question: the best one, two or three inside every group. Interviews ask it often." },
        { part: "Ties", text: "matter here. ROW_NUMBER keeps only one of two equally priced items. Use RANK if both should stay." },
      ],
    },
    {
      kind: "check",
      question: "Marks are 90, 90 and 80, highest first. What does RANK give the student with 80?",
      options: ["2", "3", "1"],
      answer: 1,
      why: "Two students are ahead, so RANK says 3. The answer 2 is what DENSE_RANK gives.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Writing `WHERE ROW_NUMBER() OVER (...) = 1`. It's an error. Number the rows in a WITH step first.",
        "Using ROW_NUMBER when tied rows should both win.",
        "Leaving out DESC, so place 1 goes to the smallest.",
        "Old versions: MySQL has window functions only from version 8.",
      ],
    },
    {
      "kind": "recipe",
      "heading": "The pattern behind it",
      "intro": "Every \"best in each group\" question follows these steps. You decide three things.",
      "same": [
        "Number the rows in a WITH step.",
        "Keep the numbers you want outside it."
      ],
      "decide": [
        "Group",
        "Best first means",
        "Ties"
      ],
      "rows": [
        {
          "question": "The dearest item of each kind",
          "picks": [
            "each kind",
            "highest price",
            "both stay: RANK"
          ]
        },
        {
          "question": "One newest order for each student",
          "picks": [
            "each student",
            "latest date",
            "only one: ROW_NUMBER, with id"
          ]
        },
        {
          "question": "The two highest years among all students",
          "picks": [
            "no group",
            "highest year",
            "count different values: DENSE_RANK"
          ]
        }
      ]
    },
    {
      kind: "sqltask",
      heading: "Your turn: rank the students",
      task: "Show each student's **name**, **year** and their RANK by year, highest year first. List them by year from highest to lowest, and by name within the same year.",
      hint: "Put `year DESC` inside OVER. The ORDER BY at the end has two columns.",
      answer: "SELECT name, year, RANK() OVER (ORDER BY year DESC) AS place\nFROM students\nORDER BY year DESC, name;",
      ordered: true,
    },
    {
      kind: "sqltask",
      heading: "Your turn: cheapest of each kind",
      task: "For each kind of item, show the cheapest one: **name**, **kind**, **price**, listed by kind from A to Z.",
      hint: "Copy the shape of the top-per-group query. Which way should price be ordered now?",
      answer: "WITH ranked AS (\n  SELECT name, kind, price,\n    ROW_NUMBER() OVER (PARTITION BY kind ORDER BY price) AS place\n  FROM items\n)\nSELECT name, kind, price\nFROM ranked\nWHERE place = 1\nORDER BY kind;",
      ordered: true,
    },
  ],
  practice: [
    { title: "Rank Scores", href: "https://leetcode.com/problems/rank-scores/", note: "Choosing between RANK and DENSE_RANK." },
    { title: "Department Highest Salary", href: "https://leetcode.com/problems/department-highest-salary/", note: "The top row of each group, keeping ties." },
    { title: "Department Top Three Salaries", href: "https://leetcode.com/problems/department-top-three-salaries/", note: "Top N per group with PARTITION BY." },
  ],
};
