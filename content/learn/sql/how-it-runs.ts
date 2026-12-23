import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "how-it-runs",
  title: "How a query really runs",
  summary: "Know the order the parts of a query run in, and what an index is for.",
  blocks: [
    {
      kind: "text",
      heading: "Written one way, run another",
      body: `You write SELECT first, but the database can't pick columns until it knows which table and which rows. It works as if it goes in this order:

FROM (and joins), WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.

Each step gets only what the step before it left. It may take shortcuts inside, but the answer is the same as if it had followed this order.`,
    },
    {
      kind: "cells",
      caption: "The 12 orders, step by step",
      cols: 4,
      cells: ["FROM", "WHERE", "GROUP", "HAVING", "SELECT", "ORDER", "LIMIT"],
      readouts: ["Rows now"],
      steps: [
        { lit: [0], values: ["12"], note: "Start with every order." },
        { lit: [1], done: [0], values: ["9"], note: "WHERE drops the 3 orders from 3 August." },
        { lit: [2], done: [0, 1], values: ["7"], note: "GROUP BY makes one row for each student." },
        { lit: [3], done: [0, 1, 2], values: ["4"], note: "HAVING drops students with fewer than 2 things." },
        { lit: [4], done: [0, 1, 2, 3], values: ["4"], note: "SELECT works out the columns and their new names, such as `total`." },
        { lit: [5], done: [0, 1, 2, 3, 4], values: ["4"], note: "ORDER BY sorts. It can use `total`, because SELECT has run." },
        { lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["3"], note: "LIMIT keeps the first 3." },
      ],
    },
    {
      kind: "sql",
      heading: "All seven steps",
      intro: "Run it. Then delete the LIMIT line and a fourth student appears. Delete the HAVING line too, and the students with only 1 thing show up.",
      query: "SELECT student_id, SUM(quantity) AS total\nFROM orders\nWHERE ordered_on >= '2026-08-04'\nGROUP BY student_id\nHAVING SUM(quantity) >= 2\nORDER BY total DESC, student_id\nLIMIT 3;",
    },
    {
      kind: "list",
      heading: "Errors this explains",
      items: [
        "`WHERE COUNT(*) > 1` fails: WHERE runs before there are any groups. Use HAVING.",
        "`WHERE RANK() OVER (...) = 1` fails: window functions are worked out at the SELECT step. Use WITH, then filter.",
        "`SELECT quantity * 2 AS twice FROM orders WHERE twice > 2` fails in MySQL and PostgreSQL: the name `twice` doesn't exist yet. SQLite lets it through, so don't rely on this page.",
      ],
    },
    {
      kind: "text",
      heading: "Indexes",
      body: `To find "samosa" in a cookery book, you can turn every page, or look in the index at the back, which is in A to Z order and gives the page number.

A database **index** is the same thing for a column: a sorted copy of its values, each pointing to its row. It helps find rows without reading them all. It takes space, and every INSERT, UPDATE and DELETE may have to keep it up to date, so index the columns you often search or join on. A primary key already has one.`,
    },
    {
      kind: "sql",
      heading: "Ask the database its plan",
      intro: "Read the `detail` column. `SEARCH ... USING INDEX` means it jumps to the rows. Delete the CREATE INDEX line and it says `SCAN`, meaning it reads every row. MySQL and PostgreSQL use EXPLAIN and word it differently.",
      query: "CREATE INDEX orders_by_date ON orders (ordered_on);\nEXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE ordered_on = '2026-08-05';",
    },
    {
      kind: "check",
      question: "Which step runs before GROUP BY?",
      options: ["HAVING", "WHERE", "SELECT"],
      answer: 1,
      why: "WHERE picks single rows first, and only those rows are grouped. HAVING tests the groups afterwards.",
    },
    {
      kind: "recipe",
      heading: "The steps for placing each part",
      intro: "Read a question and put each piece of it where it runs.",
      same: ["Start with the tables (FROM and JOIN).", "Test single rows with WHERE.", "Group, then test the groups with HAVING.", "Pick the columns, sort, and cut with LIMIT."],
      decide: ["WHERE", "GROUP BY", "HAVING", "ORDER BY and LIMIT"],
      rows: [
        { question: "Students with 2 or more orders since 4 August", picks: ["date from 4 August", "by student", "count at least 2", "none"] },
        { question: "The two most sold items by quantity", picks: ["none", "by item", "none", "total high to low, keep 2"] },
        { question: "Cities with at least 2 students", picks: ["city is known", "by city", "count at least 2", "none"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Count only orders with a quantity of 1. For each **student_id** with at least 2 such orders, show the id and the number of them as `orders_count`, highest count first, then by student_id.",
      hint: "The test on quantity is about single rows. The test on the count is about groups.",
      answer: "SELECT student_id, COUNT(*) AS orders_count\nFROM orders\nWHERE quantity = 1\nGROUP BY student_id\nHAVING COUNT(*) >= 2\nORDER BY orders_count DESC, student_id;",
      ordered: true,
    },
  ],
  practice: [
    { title: "Classes With at Least 5 Students", href: "https://leetcode.com/problems/classes-with-at-least-5-students/", note: "Choosing HAVING, not WHERE, for a test on a count." },
    { title: "Find Followers Count", href: "https://leetcode.com/problems/find-followers-count/", note: "Grouping, counting and then sorting." },
  ],
};
