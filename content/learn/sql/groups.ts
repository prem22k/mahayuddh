import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "groups",
  title: "One answer for each group",
  summary: "Use GROUP BY to count or add up separately for each value in a column.",
  blocks: [
    {
      kind: "text",
      heading: "How many in each year?",
      body: `The canteen is planning a welcome lunch and wants to know how many students are in each year. You could run COUNT three times with three different WHERE tests. With fifty groups, that gets silly.

**GROUP BY year** does it in one go. It puts rows with the same year into the same pile. Then COUNT runs once on each pile, and **each pile becomes one row** of the answer.`,
    },
    {
      kind: "cells",
      caption: "Piles by year",
      cells: ["Asha 1", "Ravi 2", "Meera 1", "Kabir 3", "Zoya 2", "Arjun 3", "Divya 2", "Imran 1", "", "", "", ""],
      cols: 3,
      readouts: ["Rows now"],
      steps: [
        { values: ["8 students"], note: "Start with all 8 rows. The number beside each name is the year." },
        { cells: ["year 1", "year 2", "year 3", "Asha", "", "", "", "", "", "", "", ""], lit: [3], values: ["1 placed"], note: "Make a pile for each year. Asha goes in the year 1 pile." },
        { cells: ["year 1", "year 2", "year 3", "Asha", "Ravi", "Kabir", "Meera", "", "", "", "", ""], lit: [4, 5, 6], values: ["4 placed"], note: "Ravi starts year 2, Meera joins year 1, Kabir starts year 3." },
        { cells: ["year 1", "year 2", "year 3", "Asha", "Ravi", "Kabir", "Meera", "Zoya", "Arjun", "Imran", "Divya", ""], lit: [7, 8, 9, 10], values: ["8 placed"], note: "The rest go on their piles. Every student is in exactly one." },
        { cells: ["year 1", "year 2", "year 3", "3", "3", "2", "", "", "", "", "", ""], done: [0, 1, 2, 3, 4, 5], values: ["3 rows"], note: "Count each pile. Each pile is now one row: its year and its count." },
      ],
    },
    {
      kind: "sql",
      heading: "The same thing in SQL",
      intro: "Run it. Then change both `year`s to `city`. Meera's NULL gets a pile of its own.",
      query: "SELECT year, COUNT(*) AS students\nFROM students\nGROUP BY year;",
      notes: [
        { part: "GROUP BY year", text: "comes after FROM and WHERE." },
        { part: "year", text: "is safe to show, because everyone in a pile has the same one." },
        { part: "Order", text: "of the piles isn't promised. Add ORDER BY at the end if you care." },
      ],
    },
    {
      kind: "text",
      heading: "Why you can't show the name",
      body: `Look at the year 1 pile: Asha, Meera and Imran. It has to become **one** row. If you ask for \`name\`, which of the three goes in that row? There is no right answer.

So after grouping, you may show two kinds of thing: a column you grouped by, or a result worked out from the whole pile, such as \`COUNT\`, \`SUM\` or \`MAX\`.

PostgreSQL, and MySQL with its usual settings, refuse the query. SQLite, which runs here, doesn't complain. It picks a name from the pile, which looks like an answer and isn't one.`,
    },
    {
      kind: "sql",
      heading: "Totals per student",
      intro: "Each pile is one student's orders. Try adding `WHERE ordered_on = '2026-08-04'` before GROUP BY: rows are removed first, then piled.",
      query: "SELECT student_id, COUNT(*) AS orders_made, SUM(quantity) AS things\nFROM orders\nGROUP BY student_id\nORDER BY student_id;",
      notes: [
        { part: "No row for student 5", text: "Zoya has no orders, so there is nothing to put in a pile." },
        { part: "Two columns", text: "`GROUP BY student_id, ordered_on` makes a pile for each student on each day." },
      ],
    },
    {
      kind: "check",
      question: "students has 8 rows, with years 1, 2 and 3. How many rows does SELECT year, COUNT(*) FROM students GROUP BY year return?",
      options: ["8", "1", "3"],
      answer: 2,
      why: "There is one row for each pile, and there are three years. 8 would be one row per student, and 1 is what COUNT gives without GROUP BY.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Selecting a column that is neither grouped nor inside COUNT, SUM, AVG, MIN or MAX.",
        "Grouping by something different in every row, like `id`. Every pile then has one row, and nothing is summed up.",
        "Writing GROUP BY before WHERE, or after ORDER BY.",
      ],
    },
    {"kind": "recipe", "heading": "The pattern", "same": ["Name what each row of the answer stands for.", "Group by that column.", "Count or add inside each group."], "decide": ["Group by", "Work out"], "rows": [{"question": "How many students live in each city?", "picks": ["city", "COUNT(*)"]}, {"question": "How many things has each student bought?", "picks": ["student_id", "SUM(quantity)"]}, {"question": "What is the dearest price of each kind of item?", "picks": ["kind", "MAX(price)"]}], "intro": "The words after \"each\" or \"per\" usually name the group."},
    {
      kind: "sqltask",
      heading: "The menu by kind",
      task: "For each `kind` in `items`, show the **kind**, then how many items it has, then its highest price.",
      hint: "Group by kind. Use COUNT and MAX.",
      answer: "SELECT kind, COUNT(*), MAX(price)\nFROM items\nGROUP BY kind;",
    },
    {
      kind: "sqltask",
      heading: "Best sellers",
      task: "For each item that has been ordered, show its **item_id** and then the total quantity ordered. Put the biggest total first.",
      hint: "Group the orders by item_id. You can ORDER BY `SUM(quantity)`.",
      answer: "SELECT item_id, SUM(quantity)\nFROM orders\nGROUP BY item_id\nORDER BY SUM(quantity) DESC;",
      ordered: true,
    },
  ],
  practice: [
    { title: "Find Followers Count", href: "https://leetcode.com/problems/find-followers-count/", note: "Count the rows in each group, then sort." },
  ],
};
