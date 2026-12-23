import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "more-joins",
  title: "Three tables, and a table joined to itself",
  summary: "Chain two joins together, and pair up rows from the same table.",
  blocks: [
    {
      kind: "text",
      heading: "Two lookups for one order",
      body: `A bill should say "Ravi, Samosa, 4". An order row has neither word, only \`student_id\` and \`item_id\`. So you look twice: once in \`students\` and once in \`items\`.

In SQL that's a second \`JOIN\` with its own \`ON\`. The first join makes wider rows, and the second join adds to those.`,
    },
    {
      kind: "cells",
      caption: "Order 7, two lookups",
      cells: ["7", "2", "3", "4"],
      cellLabels: ["order", "student", "item", "quantity"],
      readouts: ["Looking in", "Found"],
      steps: [
        { values: ["orders", "order 7"], note: "Order 7 as it's stored: student 2, item 3, quantity 4." },
        { cells: ["7", "Ravi", "3", "4"], lit: [1], values: ["students", "Ravi"], note: "Look up student 2. That's Ravi." },
        { cells: ["7", "Ravi", "Samosa", "4"], lit: [2], done: [1], values: ["items", "Samosa"], note: "Look up item 3. That's Samosa. The row now reads like a bill." },
      ],
    },
    {
      kind: "sql",
      heading: "Three tables in one query",
      intro: "Run it, then add `WHERE s.name = 'Ravi'` above the ORDER BY line.",
      query: "SELECT o.id, s.name AS student, i.name AS item, o.quantity\nFROM orders AS o\nJOIN students AS s ON s.id = o.student_id\nJOIN items AS i ON i.id = o.item_id\nORDER BY o.id;",
    },
    {
      kind: "text",
      heading: "A table next to itself",
      body: `Who could share an auto home? You want pairs of students from the same city. Both halves of a pair are in \`students\`.

So use the table twice, with two short names, say \`a\` and \`b\`. Think of two copies of the same page. For each row of \`a\`, you search \`b\` for a row with the same city.

The city rule alone goes wrong twice. Ravi matches Ravi, because a student shares a city with themselves. And Ravi with Arjun comes out again later as Arjun with Ravi. Adding \`a.id < b.id\` keeps only the pair where the smaller id is on the left.`,
    },
    {
      kind: "cells",
      caption: "Hyderabad pairs by id",
      cols: 3,
      cells: ["2,2", "2,6", "2,8", "6,2", "6,6", "6,8", "8,2", "8,6", "8,8"],
      readouts: ["Matches left", "Rule"],
      steps: [
        { values: ["9", "same city"], note: "Ravi is 2, Arjun is 6, Imran is 8. Each box is a,b. Matching on city alone allows all nine." },
        { lit: [0, 4, 8], values: ["9", "same city"], note: "In these three a student is paired with themselves." },
        { lit: [1, 3], values: ["9", "same city"], note: "2,6 and 6,2 are the same two people. So are 2,8 and 8,2, and 6,8 and 8,6." },
        { done: [0, 3, 4, 6, 7, 8], lit: [1, 2, 5], values: ["3", "a.id < b.id"], note: "Keep a box only if the left id is smaller. Three boxes pass, one for each real pair." },
      ],
    },
    {
      kind: "sql",
      heading: "Students who share a city",
      intro: "Run it. Then change `<` to `<>` and see each pair come out twice. Then delete that whole line and see students paired with themselves.",
      query: "SELECT a.name, b.name, a.city\nFROM students AS a\nJOIN students AS b ON b.city = a.city\n  AND a.id < b.id\nORDER BY a.id, b.id;",
      notes: [
        { part: "AS a, AS b", text: "gives one table two names, so you can say which copy you mean." },
        { part: "Meera", text: "has no city. `NULL` never equals anything, not even another `NULL`, so Meera pairs with nobody." },
      ],
    },
    {
      kind: "check",
      question: "Four students live in one town. With the city rule and a.id < b.id, how many pairs come out for that town?",
      options: ["4", "6", "12"],
      answer: 1,
      why: "The first student pairs with 3 others, the second with 2 new ones, the third with 1: that's 6. You get 12 with `<>`, which lists every pair twice.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Using one `ON` for three tables. Each `JOIN` gets its own rule.",
        "Using `<>` in a self join and getting every pair twice.",
        "Selecting `name` without saying `a.name` or `b.name`.",
      ],
    },
    {
      kind: "recipe",
      heading: "The pattern",
      intro: "Every question with more than one lookup is built the same way.",
      same: [
        "Start from one table and give it a short name.",
        "Add one `JOIN` for each other row you need, each with its own `ON`.",
        "Say which copy every column comes from.",
      ],
      decide: ["Tables used", "Rule in ON"],
      rows: [
        { question: "Who ordered what?", picks: ["orders, students, items", "each id in the order finds its row"] },
        { question: "Which students share a city?", picks: ["students twice", "same city, and `a.id < b.id`"] },
        { question: "Which items cost more than another of the same kind?", picks: ["items twice", "same kind, and `a.price > b.price`"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "For every order of a meal, show the **student's name** and then the **item's name**. Any row order is fine.",
      hint: "Join `orders` to both other tables, then test `kind` in WHERE.",
      answer: "SELECT s.name, i.name\nFROM orders AS o\nJOIN students AS s ON s.id = o.student_id\nJOIN items AS i ON i.id = o.item_id\nWHERE i.kind = 'meal';",
    },
    {
      kind: "sqltask",
      heading: "Pairs on the menu",
      task: "Show every pair of items of the same **kind**, each pair once. Columns: the name of the item with the smaller id, then the other name. Any row order is fine.",
      hint: "Use `items` twice. Match on `kind`, and keep `a.id < b.id`.",
      answer: "SELECT a.name, b.name\nFROM items AS a\nJOIN items AS b ON b.kind = a.kind AND a.id < b.id;",
    },
  ],
  practice: [
    { title: "Employees Earning More Than Their Managers", href: "https://leetcode.com/problems/employees-earning-more-than-their-managers/", note: "Practises joining a table to itself: one copy for the worker, one for the boss." },
    { title: "Managers with at Least 5 Direct Reports", href: "https://leetcode.com/problems/managers-with-at-least-5-direct-reports/", note: "Practises a self join together with GROUP BY and HAVING." },
  ],
};
