import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "union",
  title: "Stacking two answers",
  summary: "Put the rows of two queries into one list with UNION and UNION ALL.",
  blocks: [
    {
      kind: "text",
      heading: "Two lists, one notice",
      body: `The canteen is inviting students from Pune to a tasting. It is also inviting all third year students. You want one list of names.

A join puts tables side by side, making rows wider. **UNION** puts one result under another, making the list longer. You write two SELECTs with UNION between them.

Some students may be on both lists. UNION shows each of them once. **UNION ALL** keeps every row, repeats included.`,
    },
    {
      kind: "cells",
      caption: "Two lists become one",
      cells: ["Asha", "Kabir", "Kabir", "Arjun"],
      cellLabels: ["Pune", "Pune", "year 3", "year 3"],
      readouts: ["UNION ALL", "UNION"],
      steps: [
        { lit: [0, 1], values: ["2 names", "2 names"], note: "The first query finds the students from Pune." },
        { lit: [2], done: [0, 1], values: ["3 names", "2 names"], note: "Kabir is also in year 3. UNION ALL adds the name again. UNION already has it." },
        { lit: [3], done: [0, 1, 2], values: ["4 names", "3 names"], note: "Arjun is new, so both add the name." },
      ],
    },
    {
      kind: "sql",
      heading: "UNION",
      intro: "Run it. Then change UNION to UNION ALL and count the Kabirs.",
      query: "SELECT name FROM students WHERE city = 'Pune'\nUNION\nSELECT name FROM students WHERE year = 3\nORDER BY name;",
      notes: [
        { part: "ORDER BY", text: "is written once, at the very end. It sorts the whole stacked list." },
        { part: "Repeats", text: "means rows where every column you selected is the same. Two different students who share a name would also become one line." },
      ],
    },
    {
      kind: "sql",
      heading: "Two different tables",
      intro: "The two queries can read different tables. They must have the same number of columns, in matching order. Add `, 0 AS price` to the first SELECT only and read the error.",
      query: "SELECT name, 'never ordered' AS note\nFROM students\nWHERE id NOT IN (SELECT student_id FROM orders)\nUNION ALL\nSELECT name, 'never sold'\nFROM items\nWHERE id NOT IN (SELECT item_id FROM orders);",
      notes: [
        { part: "'never ordered'", text: "is text you type yourself. It labels where each row came from." },
        { part: "Column names", text: "come from the first query." },
        { part: "UNION ALL", text: "fits here because a row from one query can never match a row from the other. It also saves the database the work of looking for repeats." },
      ],
    },
    {
      kind: "check",
      question: "Query A returns Tea and Coffee. Query B returns Coffee and Dosa. How many rows does A UNION ALL B give?",
      options: ["3", "4", "1"],
      answer: 1,
      why: "UNION ALL keeps everything, so 2 + 2 = 4. UNION would give 3. Only Coffee is in both, but neither one keeps only the shared rows.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "A different number of columns in the two queries.",
        "Columns in a different order. Some databases won't complain, and names and cities end up mixed in one column.",
        "Using UNION when repeats matter. If you stack two lists of payments and two are equal, UNION drops one.",
        "Putting ORDER BY after the first query. It belongs after the last.",
      ],
    },
    {
      "kind": "recipe",
      "heading": "The pattern behind it",
      "intro": "It is like writing two shopping lists on one sheet. You decide two things.",
      "same": [
        "Write one query for each list.",
        "Give them the same columns.",
        "Put UNION or UNION ALL between them."
      ],
      "decide": [
        "The lists",
        "Repeats"
      ],
      "rows": [
        {
          "question": "Everyone from Pune or in year 3",
          "picks": [
            "Pune students; year 3 students",
            "remove them: UNION"
          ]
        },
        {
          "question": "All names of students and items",
          "picks": [
            "students; items",
            "keep them: UNION ALL"
          ]
        },
        {
          "question": "Orders from two chosen days, one by one",
          "picks": [
            "day one; day two",
            "keep them: UNION ALL"
          ]
        }
      ]
    },
    {
      kind: "sqltask",
      heading: "Your turn: who came in",
      task: "Show the **student_id** of everyone who ordered on 3 August 2026 or on 4 August 2026, each id once. Use UNION.",
      hint: "Two SELECTs from `orders`, one for each date.",
      answer: "SELECT student_id FROM orders WHERE ordered_on = '2026-08-03'\nUNION\nSELECT student_id FROM orders WHERE ordered_on = '2026-08-04';",
    },
    {
      kind: "sqltask",
      heading: "Your turn: one labelled list",
      task: "Make one list with two columns: a **name**, then a word. Include students from Chennai with the word 'student', and items that are meals with the word 'meal'.",
      hint: "Type the word in quotes as the second column of each SELECT.",
      answer: "SELECT name, 'student' AS type FROM students WHERE city = 'Chennai'\nUNION ALL\nSELECT name, 'meal' FROM items WHERE kind = 'meal';",
    },
  ],
  practice: [
    { title: "Big Countries", href: "https://leetcode.com/problems/big-countries/", note: "Solve it with OR, then again as two queries joined by UNION." },
  ],
};
