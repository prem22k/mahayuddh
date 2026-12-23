import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "counting",
  title: "Counting and adding up",
  summary: "Turn many rows into one number with COUNT, SUM, AVG, MIN and MAX.",
  blocks: [
    {
      kind: "text",
      heading: "The owner's question",
      body: `At closing time the owner doesn't want a list of orders. They want one number: how many things were sold?

So far, each row you read gave at most one row back. The tools here read many rows and give back a single answer. \`COUNT\` counts, \`SUM\` adds up, \`AVG\` gives the average (the total shared equally), \`MIN\` finds the smallest and \`MAX\` the largest.`,
    },
    {
      kind: "cells",
      caption: "Adding up quantity",
      cells: ["2", "1", "1", "1"],
      cellLabels: ["order 1", "order 2", "order 3", "order 4"],
      readouts: ["COUNT", "SUM"],
      steps: [
        { lit: [0], values: ["1", "2"], note: "The first order is for 2 things. One row counted, total 2." },
        { lit: [1], done: [0], values: ["2", "3"], note: "One more row, one more thing." },
        { lit: [2], done: [0, 1], values: ["3", "4"], note: "COUNT grows by 1 each time. SUM grows by the number in the box." },
        { lit: [3], done: [0, 1, 2], values: ["4", "5"], note: "These four orders are 4 rows but 5 things." },
      ],
    },
    {
      kind: "sql",
      heading: "Rows and things",
      intro: "Run it on all the orders. Then add `WHERE student_id = 1` on a new line after FROM orders, to count only Asha's.",
      query: "SELECT COUNT(*) AS orders_made, SUM(quantity) AS things_sold\nFROM orders;",
      notes: [
        { part: "COUNT(*)", text: "counts rows." },
        { part: "SUM(quantity)", text: "adds the numbers in one column." },
        { part: "WHERE", text: "runs first, so only the rows it keeps are counted." },
      ],
    },
    {
      kind: "sql",
      heading: "About the menu",
      intro: "Each one gives a single value, so the answer is one row. Add `WHERE kind = 'meal'` and watch all three change.",
      query: "SELECT MIN(price), MAX(price), AVG(price)\nFROM items;",
    },
    {
      kind: "sql",
      heading: "Three ways to count",
      intro: "The three numbers differ. Meera's NULL city and the shared cities are why.",
      query: "SELECT COUNT(*), COUNT(city), COUNT(DISTINCT city)\nFROM students;",
      notes: [
        { part: "COUNT(*)", text: "counts every row." },
        { part: "COUNT(city)", text: "counts rows where city isn't NULL." },
        { part: "COUNT(DISTINCT city)", text: "counts different cities." },
        { part: "Other tools", text: "SUM, AVG, MIN and MAX skip NULLs too. If no rows are left, COUNT gives 0 and the others give NULL." },
      ],
    },
    {
      kind: "check",
      question: "A column holds 10, NULL and 20. What does AVG of it give?",
      options: ["10", "15", "NULL"],
      answer: 1,
      why: "AVG skips the NULL: 30 shared between 2 values is 15. Getting 10 means counting the empty spot as a third value.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Using COUNT to add up. `COUNT(quantity)` counts rows that have a quantity. You want `SUM(quantity)`.",
        "Putting these in WHERE, like `WHERE price = MAX(price)`. WHERE looks at one row at a time, so it can't know the largest.",
        "Writing `SELECT name, MAX(price)` to find the costliest item. Many databases reject it. Use `ORDER BY price DESC LIMIT 1`.",
      ],
    },
    {"kind": "recipe", "heading": "The pattern", "same": ["Keep the rows the question is about.", "Pick the tool that answers it.", "Get back one row."], "decide": ["Which rows?", "Which tool?"], "rows": [{"question": "How many drinks are on the menu?", "picks": ["items where kind is drink", "COUNT(*)"]}, {"question": "How many things has Asha bought?", "picks": ["orders where student_id is 1", "SUM(quantity)"]}, {"question": "What is the dearest snack price?", "picks": ["items where kind is snack", "MAX(price)"]}], "intro": "Each time you want one number from many rows, do the same three things."},
    {
      kind: "sqltask",
      heading: "Under 30 rupees",
      task: "For items that cost less than 30 rupees, show how many there are and then their average price.",
      hint: "`COUNT(*)` and `AVG(price)`, with a WHERE.",
      answer: "SELECT COUNT(*), AVG(price)\nFROM items\nWHERE price < 30;",
    },
    {
      kind: "sqltask",
      heading: "What has sold",
      task: "Show one number: how many **different** items appear in the `orders` table. Its `item_id` column says which item was ordered.",
      hint: "Count different values, not rows.",
      answer: "SELECT COUNT(DISTINCT item_id)\nFROM orders;",
    },
  ],
};
