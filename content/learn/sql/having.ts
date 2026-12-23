import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "having",
  title: "Keeping only some groups",
  summary: "Use HAVING to filter groups, and know when you need WHERE instead.",
  blocks: [
    {
      kind: "text",
      heading: "Who are the regulars?",
      body: `The canteen wants to reward students who have ordered at least twice. You can group the orders by student and count each pile. But how do you drop the small piles?

WHERE can't do it. WHERE tests single rows **before** they are piled, and at that moment nothing has been counted. **HAVING** is a second test that runs **after** the piles are made, once for each pile.`,
    },
    {
      kind: "cells",
      caption: "At least 2 orders",
      cells: ["3", "2", "1", "2"],
      cellLabels: ["Asha", "Ravi", "Meera", "Kabir"],
      readouts: ["COUNT(*) >= 2", "Piles kept"],
      steps: [
        { values: ["not yet", "none"], note: "The orders are already piled by student. Each box is the size of one pile. Four of the piles are shown." },
        { lit: [0], values: ["true", "1"], note: "Asha has 3 orders. Keep the pile." },
        { lit: [1], done: [0], values: ["true", "2"], note: "Ravi has 2, which is enough." },
        { lit: [2], done: [0, 1], values: ["false", "2"], note: "Meera has 1. The whole pile is dropped." },
        { lit: [3], done: [0, 1], values: ["true", "3"], note: "Kabir has 2. Keep it." },
      ],
    },
    {
      kind: "sql",
      heading: "HAVING tests each pile",
      intro: "Run it, then change `2` to `3`. The `student_id` numbers match the `id` column of students: 1 is Asha.",
      query: "SELECT student_id, COUNT(*) AS orders_made\nFROM orders\nGROUP BY student_id\nHAVING COUNT(*) >= 2;",
      notes: [
        { part: "HAVING", text: "comes right after GROUP BY." },
        { part: "COUNT(*) >= 2", text: "is worked out for each pile. SUM, AVG, MIN and MAX work here too." },
        { part: "The new name", text: "`HAVING orders_made >= 2` works here and in MySQL, not in PostgreSQL. Repeat the COUNT." },
      ],
    },
    {
      kind: "sql",
      heading: "WHERE and HAVING together",
      intro: "Regulars, counting only orders from 4 August on. Delete the WHERE line and compare the two answers.",
      query: "SELECT student_id, COUNT(*) AS orders_made\nFROM orders\nWHERE ordered_on >= '2026-08-04'\nGROUP BY student_id\nHAVING COUNT(*) >= 2\nORDER BY student_id;",
      notes: [
        { part: "First, WHERE", text: "throws out orders from before the 4th." },
        { part: "Then GROUP BY", text: "piles up what is left." },
        { part: "Then HAVING", text: "throws out piles with fewer than 2." },
        { part: "Last, ORDER BY", text: "sorts the rows that survived." },
      ],
    },
    {
      kind: "check",
      question: "You want each city that has more than 1 student. Which line does the filtering?",
      options: ["WHERE COUNT(*) > 1", "HAVING COUNT(*) > 1", "WHERE city > 1"],
      answer: 1,
      why: "The size of a group is only known after grouping, so it belongs in HAVING. WHERE COUNT(*) is an error, and `city > 1` compares the city itself, not how many students live there.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Putting COUNT or SUM in WHERE. That is an error.",
        "Using HAVING for a test on single rows, like the date. Put it in WHERE, so rows you don't want never get into a pile.",
        "Writing HAVING before GROUP BY. The order is WHERE, GROUP BY, HAVING, ORDER BY.",
      ],
    },
    {"kind": "recipe", "heading": "The pattern", "same": ["Group the rows.", "Work out a number for each group.", "Keep the groups that pass the test, with HAVING."], "decide": ["Group by", "Test"], "rows": [{"question": "Which students ordered at least twice?", "picks": ["student_id", "COUNT(*) >= 2"]}, {"question": "Which items sold 4 things or more?", "picks": ["item_id", "SUM(quantity) >= 4"]}, {"question": "Which kinds have a price above 30 on average?", "picks": ["kind", "AVG(price) > 30"]}]},
    {
      kind: "sqltask",
      heading: "Busy cities",
      task: "Show each **city** with more than 1 student, then the number of students there.",
      hint: "Group students by city, then test the count with HAVING.",
      answer: "SELECT city, COUNT(*)\nFROM students\nGROUP BY city\nHAVING COUNT(*) > 1;",
    },
    {
      kind: "sqltask",
      heading: "Popular since the 4th",
      task: "Use only orders where `ordered_on` is `'2026-08-04'` or later. For each item, show its **item_id** and then the total quantity. Keep only items whose total is 3 or more.",
      hint: "The date test goes in WHERE. The total test goes in HAVING.",
      answer: "SELECT item_id, SUM(quantity)\nFROM orders\nWHERE ordered_on >= '2026-08-04'\nGROUP BY item_id\nHAVING SUM(quantity) >= 3;",
    },
  ],
  practice: [
    { title: "Classes With at Least 5 Students", href: "https://leetcode.com/problems/classes-with-at-least-5-students/", note: "Group, then keep the big groups." },
    { title: "Duplicate Emails", href: "https://leetcode.com/problems/duplicate-emails/", note: "A group with more than one row is a repeat." },
  ],
};
