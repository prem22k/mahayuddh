import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "running-totals",
  title: "Running totals, and the row before",
  summary: "Add up as you go down the rows, and compare a row with its neighbour.",
  blocks: [
    {
      kind: "text",
      heading: "How many so far?",
      body: `At closing time the cook doesn't only ask how many plates and cups went out. They ask how the number grew, order by order.

Plain SUM gives one row. Put OVER after it and it becomes a window function, like the ranking ones: every row stays, and each gets the total of the rows up to and including itself. This is a **running total**.`,
    },
    {
      kind: "cells",
      caption: "Adding as you go",
      cells: ["2", "1", "1", "1", "1", "3"],
      cellLabels: ["order 1", "order 2", "order 3", "order 4", "order 5", "order 6"],
      readouts: ["Total so far"],
      steps: [
        { lit: [0], values: ["2"], note: "The first order has 2." },
        { lit: [1], done: [0], values: ["3"], note: "Add 1." },
        { lit: [2], done: [0, 1], values: ["4"], note: "Add 1." },
        { lit: [3], done: [0, 1, 2], values: ["5"], note: "Add 1." },
        { lit: [4], done: [0, 1, 2, 3], values: ["6"], note: "Add 1." },
        { lit: [5], done: [0, 1, 2, 3, 4], values: ["9"], note: "Add 3. Every row keeps the total as it stood at that moment." },
      ],
    },
    {
      kind: "sql",
      heading: "SUM with OVER",
      intro: "The last total is 20. Run it, then change `ORDER BY id` inside OVER to `ORDER BY ordered_on`. Rows from the same day now all show the total as it stood at the end of that day, because tied rows are added together.",
      query: "SELECT id, ordered_on, quantity,\n  SUM(quantity) OVER (ORDER BY id) AS so_far\nFROM orders\nORDER BY id;",
      notes: [
        { part: "ORDER BY inside OVER", text: "says what \"so far\" means. Without it, every row gets the grand total." },
        { part: "A tie-breaker", text: "such as `ORDER BY ordered_on, id` gives one step per row." },
        { part: "PARTITION BY student_id", text: "before the ORDER BY would keep a separate running total for each student." },
      ],
    },
    {
      kind: "sql",
      heading: "Looking at the row before",
      intro: "`LAG(total)` fetches `total` from the previous row. `LEAD(total)` fetches it from the next one. Change LAG to LEAD in both places and see which row gets NULL.",
      query: "WITH days AS (\n  SELECT ordered_on, SUM(quantity) AS total\n  FROM orders\n  GROUP BY ordered_on\n)\nSELECT ordered_on, total,\n  LAG(total) OVER (ORDER BY ordered_on) AS day_before,\n  total - LAG(total) OVER (ORDER BY ordered_on) AS difference\nFROM days\nORDER BY ordered_on;",
      notes: [
        { part: "The first row", text: "has no row before it, so LAG gives NULL, and a sum with NULL is NULL too." },
        { part: "Previous row", text: "is not always the previous day. If the canteen were shut one day, LAG would take the last day that has orders." },
      ],
    },
    {
      kind: "check",
      question: "Rows hold 5, 10, 20 in that order. What does a running total show on the second row?",
      options: ["35", "15", "10"],
      answer: 1,
      why: "It adds the rows up to and including this one: 5 + 10. The answer 35 is the total of all rows, which you get with no ORDER BY inside OVER.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Forgetting ORDER BY inside OVER. There is then no \"so far\".",
        "Ordering by a column with repeats, like a date, and expecting one step per row.",
        "Using LAG or SUM OVER inside WHERE. Compute it in a WITH step, then filter.",
      ],
    },
    {
      "kind": "recipe",
      "heading": "The pattern behind it",
      "intro": "Like counting coins into a jar, you keep a total as each row arrives. You decide two things.",
      "same": [
        "Put the rows in order.",
        "For each row, look back at the rows before it."
      ],
      "decide": [
        "Order by",
        "Look at"
      ],
      "rows": [
        {
          "question": "How many items so far, order by order?",
          "picks": [
            "order id",
            "all rows so far"
          ]
        },
        {
          "question": "How much has each student had so far?",
          "picks": [
            "order id, inside each student",
            "that student's rows so far"
          ]
        },
        {
          "question": "Was today busier than the last day with orders?",
          "picks": [
            "date, after adding up each day",
            "only the previous row"
          ]
        }
      ]
    },
    {
      kind: "sqltask",
      heading: "Your turn: money so far",
      task: "For every order show its **id**, its cost (quantity times price), and the running total of cost in id order. List by id.",
      hint: "Join `orders` to `items`. The thing inside SUM can be `quantity * price`.",
      answer: "SELECT orders.id, quantity * price AS cost,\n  SUM(quantity * price) OVER (ORDER BY orders.id) AS so_far\nFROM orders\nJOIN items ON items.id = orders.item_id\nORDER BY orders.id;",
      ordered: true,
    },
    {
      kind: "sqltask",
      heading: "Your turn: the next price up",
      task: "Show each item's **name**, **price** and the next higher price on the menu. List from cheapest to dearest. The dearest item shows NULL.",
      hint: "The next row in price order is what LEAD fetches.",
      answer: "SELECT name, price, LEAD(price) OVER (ORDER BY price) AS next_price\nFROM items\nORDER BY price;",
      ordered: true,
    },
  ],
  practice: [
    { title: "Consecutive Numbers", href: "https://leetcode.com/problems/consecutive-numbers/", note: "Comparing a row with its neighbours using LAG and LEAD." },
  ],
};
