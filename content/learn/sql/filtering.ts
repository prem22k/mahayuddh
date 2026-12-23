import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "filtering",
  title: "Only the rows you want",
  summary: "Use WHERE to keep some rows and leave out the rest.",
  blocks: [
    {
      kind: "text",
      heading: "Too much answer",
      body: `Someone from Hyderabad has left a tiffin box at the counter. You want the names of students from Hyderabad, not all 8 students.

SELECT picks columns. To pick rows, you add a test. The database reads the table one row at a time, tries the test on that row, and keeps the row only if the test is true.`,
    },
    {
      kind: "cells",
      caption: "Is the city Hyderabad?",
      cells: ["Pune", "Hyderabad", "NULL", "Pune"],
      cellLabels: ["Asha", "Ravi", "Meera", "Kabir"],
      readouts: ["Test", "Kept so far"],
      steps: [
        { lit: [0], values: ["not true", "nobody"], note: "Asha's city is Pune. The test isn't true, so her row is left out." },
        { lit: [1], values: ["true", "Ravi"], note: "Ravi's city is Hyderabad. Keep his row.", done: [] },
        { lit: [2], done: [1], values: ["not true", "Ravi"], note: "Nobody wrote down Meera's city. The empty spot is called NULL. It can't pass the test, so she's left out." },
        { lit: [3], done: [1], values: ["not true", "Ravi"], note: "Kabir is from Pune, so he's left out. The other four students are tested the same way." },
      ],
    },
    {
      kind: "sql",
      heading: "WHERE does the testing",
      intro: "Run it, then change the city to `'Pune'`.",
      query: "SELECT name\nFROM students\nWHERE city = 'Hyderabad';",
      notes: [
        { part: "WHERE", text: "comes after FROM. Its test runs once for each row." },
        { part: "Single quotes", text: "go around text. Without them, SQL looks for a column called Hyderabad." },
        { part: "city isn't shown", text: "but you can still test it. The columns you test and the columns you show are separate choices." },
      ],
    },
    {
      kind: "sql",
      heading: "Comparing numbers",
      intro: "Numbers don't need quotes. You can use `=`, `<`, `>`, `<=` (at most), `>=` (at least) and `<>` (not equal).",
      query: "SELECT name, price\nFROM items\nWHERE price <= 20;",
    },
    {
      kind: "check",
      question: "Coffee costs 20. Which test leaves Coffee out?",
      options: ["price <= 20", "price < 20", "price >= 20"],
      answer: 1,
      why: "20 is not less than 20, so `price < 20` leaves it out. The other two have an equals sign in them, and that lets 20 itself through.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Writing WHERE before FROM. The order is always SELECT, FROM, WHERE.",
        "Different capitals in the text: `'hyderabad'` doesn't match `'Hyderabad'` here. Some databases ignore capitals and some don't, so copy the text exactly.",
        "Quotes around a number, like `price < '20'`. Quotes mean text. With a number column like price the database still compares it as a number, but don't count on that: write numbers without quotes.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps every time",
      intro: "To pick some rows, you add one step: a test. You decide three things.",
      same: ["Pick the table after `FROM`.", "Write a test after `WHERE`. It is tried on one row at a time.", "Name the columns to show after `SELECT`."],
      decide: ["Column to test", "The test", "Columns to show"],
      rows: [
        { question: "Who is in year 2?", picks: ["`year`", "equal to 2", "`name`"] },
        { question: "Which things cost under 30 rupees?", picks: ["`price`", "less than 30", "`name` and `price`"] },
        { question: "Which orders were for more than 1 thing?", picks: ["`quantity`", "more than 1", "all of them"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Show the **name** and **price** of every item that costs more than 20 rupees.",
      hint: "More than 20 doesn't include 20 itself.",
      answer: "SELECT name, price\nFROM items\nWHERE price > 20;",
    },
  ],
};
