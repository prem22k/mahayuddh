import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "subqueries",
  title: "A query inside a query",
  summary: "Use the answer to one question inside another: one value, a list, or a yes or no.",
  blocks: [
    {
      kind: "text",
      heading: "Two questions in one",
      body: `Which items cost more than the average? You can't answer that in one look. First you find the average price. Then you compare each item with it.

You could run \`SELECT AVG(price) FROM items\`, read the number, and type it into a second query. The number would go stale the day a price changes. Instead, write the first query inside the second, in brackets. That inner query is called a **subquery**.`,
    },
    {
      kind: "sql",
      heading: "A single value",
      intro: "The part in brackets gives one number, about 35.8. Change `>` to `<`.",
      query: "SELECT name, price\nFROM items\nWHERE price > (SELECT AVG(price) FROM items);",
      notes: [
        { part: "The brackets", text: "are worked out first here, and their answer is used like a number you typed." },
        { part: "Why not WHERE price > AVG(price)", text: "`WHERE` looks at one row at a time, so it has no average to use." },
      ],
    },
    {
      kind: "sql",
      heading: "A list, with IN",
      intro: "A subquery with one column can give many values. Use `IN` for those. This finds who has had a meal. Change `'meal'` to `'drink'`.",
      query: "SELECT name\nFROM students\nWHERE id IN (\n  SELECT student_id\n  FROM orders\n  WHERE item_id IN (SELECT id FROM items WHERE kind = 'meal')\n);",
      notes: [
        { part: "Read it inside out", text: "the meal ids are 4 and 5. The orders for those belong to students 2, 4, 7 and 1. Then the outer query turns ids into names." },
        { part: "No repeats", text: "each student is tested once, so nobody appears twice, even with several meal orders. A join would repeat them." },
      ],
    },
    {
      kind: "text",
      heading: "Is there any? EXISTS",
      body: `\`EXISTS\` asks a yes or no question: does the inner query find at least one row? It doesn't care what is in the row, so people write \`SELECT 1\`, which only asks for the number 1.

This inner query mentions \`s.id\` from the outer one. So think of it as running again for each student: "is there an order with **this** student's id?"`,
    },
    {
      kind: "cells",
      caption: "Does any order match?",
      cells: ["Asha", "Ravi", "Meera", "Kabir", "Zoya"],
      cellLabels: ["id 1", "id 2", "id 3", "id 4", "id 5"],
      readouts: ["Orders found", "NOT EXISTS"],
      steps: [
        { lit: [0], values: ["1, 3, 11", "false"], note: "Asha has orders, so EXISTS is true and NOT EXISTS is false. Asha is left out." },
        { lit: [1], values: ["2, 7", "false"], note: "Ravi has orders too." },
        { lit: [2], values: ["5", "false"], note: "One order is enough for Meera." },
        { lit: [3], values: ["4, 9", "false"], note: "Kabir has orders." },
        { lit: [4], values: ["none", "true"], note: "Nothing matches id 5. NOT EXISTS is true, so Zoya is kept. The other three students are tested the same way." },
      ],
    },
    {
      kind: "sql",
      heading: "Students with no orders",
      intro: "Run it, then remove `NOT`.",
      query: "SELECT s.name\nFROM students AS s\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM orders AS o\n  WHERE o.student_id = s.id\n);",
    },
    {
      kind: "check",
      question: "What does WHERE price = (SELECT MAX(price) FROM items) keep?",
      options: ["Only the highest price as a number", "Every item whose price equals the highest price", "Exactly one item, even if two tie"],
      answer: 1,
      why: "The subquery gives one number. `WHERE` then tests every row against it, so two items tied at the top would both be kept.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Using `=` with a subquery that returns several rows. Most databases stop with an error. SQLite quietly uses the first row. Use `IN`.",
        "`NOT IN` with a list that holds a `NULL`. The answer is then empty, because SQL can't be sure a value differs from an unknown one. Use `NOT EXISTS`, or filter out the `NULL`s inside.",
        "Forgetting the line that ties an `EXISTS` to the outer row. It's then true for everyone or for no one.",
      ],
    },
    {
      kind: "recipe",
      heading: "The pattern",
      intro: "When you need one answer before you can ask your question, do this.",
      same: [
        "Write the inner question as its own query and run it.",
        "Put it in brackets inside the outer query.",
        "Choose the word that fits what the inner query gives back.",
      ],
      decide: ["Inner query gives", "Outer test"],
      rows: [
        { question: "Which items cost more than average?", picks: ["one number", "`price >` it"] },
        { question: "Which students have had a meal?", picks: ["a list of ids", "`id IN` it"] },
        { question: "Which items has nobody ordered?", picks: ["any order for this item", "`NOT EXISTS` it"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Show the **name** and **price** of the most expensive item. Use a subquery.",
      hint: "`MAX(price)` in brackets gives the number to compare with.",
      answer: "SELECT name, price\nFROM items\nWHERE price = (SELECT MAX(price) FROM items);",
    },
    {
      kind: "sqltask",
      heading: "Never ordered",
      task: "Show the **name** of every item that nobody has ordered. One column.",
      hint: "Use `NOT EXISTS`, or `NOT IN` with the `item_id` column of `orders`, which is never empty.",
      answer: "SELECT name\nFROM items\nWHERE id NOT IN (SELECT item_id FROM orders);",
    },
  ],
  practice: [
    { title: "Second Highest Salary", href: "https://leetcode.com/problems/second-highest-salary/", note: "Practises a MAX inside another query." },
    { title: "Department Highest Salary", href: "https://leetcode.com/problems/department-highest-salary/", note: "Practises a subquery that depends on the outer row, plus a join." },
  ],
};
