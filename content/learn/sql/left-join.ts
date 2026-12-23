import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "left-join",
  title: "LEFT JOIN: keeping the rows with no match",
  summary: "Keep every row of one table, and find the ones with nothing to match.",
  blocks: [
    {
      kind: "text",
      heading: "The missing student",
      body: `The canteen wants to send a free tea coupon to students who have never ordered. Zoya is one. But a plain \`JOIN\` drops Zoya, because no order has student_id 5. The very person you're looking for disappears.

A **LEFT JOIN** keeps every row of the first table, the one written after \`FROM\`. It looks up each row as before. If it finds nothing, it keeps the row anyway and fills the other table's columns with \`NULL\`.`,
    },
    {
      kind: "cells",
      caption: "Looking for each student's orders",
      cols: 2,
      cells: ["Kabir", "?", "Zoya", "?", "Arjun", "?", "Divya", "?"],
      readouts: ["Student id", "Orders found"],
      steps: [
        { values: ["?", "?"], note: "Four of the students. This time you start from students and search orders for each one." },
        { cells: ["Kabir", "4, 9", "Zoya", "?", "Arjun", "?", "Divya", "?"], lit: [0, 1], values: ["4", "2"], note: "Orders 4 and 9 have student_id 4. Kabir comes out twice, once with each order." },
        { cells: ["Kabir", "4, 9", "Zoya", "NULL", "Arjun", "?", "Divya", "?"], lit: [2, 3], values: ["5", "none"], note: "No order has student_id 5. LEFT JOIN still keeps Zoya, with NULL where the order would be." },
        { cells: ["Kabir", "4, 9", "Zoya", "NULL", "Arjun", "6, 12", "Divya", "?"], lit: [4, 5], values: ["6", "2"], note: "Arjun has orders 6 and 12." },
        { cells: ["Kabir", "4, 9", "Zoya", "NULL", "Arjun", "6, 12", "Divya", "10"], lit: [6, 7], values: ["7", "1"], note: "Divya has order 10." },
      ],
    },
    {
      kind: "sql",
      heading: "Keep every student",
      intro: "Run it and find Zoya. Then delete the word `LEFT` and run it again.",
      query: "SELECT s.name, o.id AS order_id\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nORDER BY s.id, o.id;",
    },
    {
      kind: "sql",
      heading: "Only the ones with no match",
      intro: "Keep only the rows where the order side came up empty. This finds items nobody has bought.",
      query: "SELECT i.name\nFROM items AS i\nLEFT JOIN orders AS o ON o.item_id = i.id\nWHERE o.id IS NULL;",
      notes: [
        { part: "o.id IS NULL", text: "is true only for rows that found no order. Test a column that is never empty in a real order, such as its `id`." },
        { part: "IS NULL", text: "is needed here. `= NULL` is never true." },
      ],
    },
    {
      kind: "sql",
      heading: "Counting, with zeros",
      intro: "How many orders has each student made? Change `COUNT(o.id)` to `COUNT(*)` and look at Zoya.",
      query: "SELECT s.name, COUNT(o.id) AS times\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nGROUP BY s.id, s.name\nORDER BY s.id;",
      notes: [
        { part: "COUNT(o.id)", text: "counts only values that aren't NULL, so Zoya gets 0. `COUNT(*)` counts her empty row and says 1." },
      ],
    },
    {
      kind: "text",
      heading: "WHERE can undo it",
      body: `Say you want every student, plus their orders from 7 August. If you write \`WHERE o.ordered_on = '2026-08-07'\`, students with no such order have \`NULL\` there, fail the test and vanish.

Put that test in the \`ON\` rule instead: \`ON o.student_id = s.id AND o.ordered_on = '2026-08-07'\`. Now it only decides which orders count as a match, and every student stays.

You may also meet \`RIGHT JOIN\`, which keeps the second table instead. Swapping the tables and using \`LEFT JOIN\` does the same job.`,
    },
    {
      kind: "check",
      question: "students LEFT JOIN orders: there are 8 students and 12 orders, and only Zoya has no order. How many rows come out?",
      options: ["8", "12", "13"],
      answer: 2,
      why: "The 12 orders each make a row with their student, and Zoya adds one more with NULLs. A left join keeps every student, but it doesn't limit each to one row.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Putting the tables the wrong way round. The table whose rows you must keep goes after `FROM`.",
        "Testing the second table in `WHERE`, which quietly turns a left join back into a plain join.",
        "Using `COUNT(*)` after a left join and reporting 1 for someone with nothing.",
      ],
    },
    {
      kind: "recipe",
      heading: "The pattern",
      intro: "When a question says every, even, or never, follow the same steps.",
      same: [
        "Write the table whose rows must all stay after `FROM`.",
        "`LEFT JOIN` the other table, and say in `ON` how the rows match.",
        "Look at what an empty match shows: `NULL`.",
      ],
      decide: ["Keep all of", "With the empty rows"],
      rows: [
        { question: "Which students have never ordered?", picks: ["students", "keep only those, with `o.id IS NULL`"] },
        { question: "How many times was each item ordered, even zero?", picks: ["items", "count `o.id`, so they give 0"] },
        { question: "Show each student with their orders, if any.", picks: ["students", "leave them in, showing `NULL`"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Show the **name** of every student who has never ordered. One column.",
      hint: "Start from `students`, left join `orders`, and keep the rows where the order's id is empty.",
      answer: "SELECT s.name\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nWHERE o.id IS NULL;",
    },
    {
      kind: "sqltask",
      heading: "Count every item",
      task: "For every item, show its **name** and then how many orders include it, counting orders and not quantity. Brownie must show 0. Any row order is fine.",
      hint: "Start from `items`. Count the order's `id`, and group by the item.",
      answer: "SELECT i.name, COUNT(o.id)\nFROM items AS i\nLEFT JOIN orders AS o ON o.item_id = i.id\nGROUP BY i.id, i.name;",
    },
  ],
  practice: [
    { title: "Combine Two Tables", href: "https://leetcode.com/problems/combine-two-tables/", note: "Practises keeping every person, with or without an address." },
    { title: "Customers Who Never Order", href: "https://leetcode.com/problems/customers-who-never-order/", note: "Practises finding rows with no match." },
    { title: "Customer Who Visited but Did Not Make Any Transactions", href: "https://leetcode.com/problems/customer-who-visited-but-did-not-make-any-transactions/", note: "Practises finding rows with no match, then counting them." },
  ],
};
