import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "sorting-rows",
  title: "Putting rows in order",
  summary: "Sort an answer, keep the first few rows, and remove repeats.",
  blocks: [
    {
      kind: "text",
      heading: "A menu people can read",
      body: `A student with little money wants the menu with the cheapest item first. A table has no promised order, so if order matters, you have to ask for it.

**ORDER BY** names the column to sort on. It goes after FROM, and after WHERE if there is one. Small numbers come first, and text goes from A to Z. Add **DESC** (short for descending, meaning going down) to turn that around.`,
    },
    {
      kind: "sql",
      heading: "Cheapest first",
      intro: "Run it. Then add `DESC` after `price` to put the most expensive first.",
      query: "SELECT name, price\nFROM items\nORDER BY price;",
      notes: [
        { part: "ORDER BY price", text: "sorts the rows of the answer. The stored table doesn't change." },
        { part: "ASC", text: "means going up. It's what you get if you write nothing." },
      ],
    },
    {
      kind: "sql",
      heading: "When two rows tie",
      intro: "Several students share a year. Give a second column to decide the order inside each year.",
      query: "SELECT name, year\nFROM students\nORDER BY year DESC, name;",
      notes: [
        { part: "year DESC", text: "puts the highest year first." },
        { part: "name", text: "only matters when the years are equal. DESC belongs to the one column before it, so names still go A to Z." },
        { part: "No second column", text: "means tied rows can come out in any order." },
      ],
    },
    {
      kind: "sql",
      heading: "Only the first few",
      intro: "**LIMIT** cuts the answer off after a number of rows. Sorted first, this gives the three most expensive items. Try `LIMIT 1`.",
      query: "SELECT name, price\nFROM items\nORDER BY price DESC\nLIMIT 3;",
      notes: [
        { part: "LIMIT 3", text: "goes at the very end. SQLite, MySQL and PostgreSQL have it. Some other databases use a different word." },
      ],
    },
    {
      kind: "sql",
      heading: "Each value once",
      intro: "Which cities do students come from? **DISTINCT** removes repeated rows from the answer. Delete the word and run it again to see the repeats.",
      query: "SELECT DISTINCT city\nFROM students;",
      notes: [
        { part: "DISTINCT", text: "comes right after SELECT." },
        { part: "NULL", text: "is the empty spot where Meera's city should be. It's listed once, like a value." },
        { part: "With two columns", text: "a row is a repeat only if both columns match another row." },
      ],
    },
    {
      kind: "check",
      question: "You want the name of the cheapest item. Which ending does it?",
      options: ["ORDER BY price DESC LIMIT 1", "LIMIT 1", "ORDER BY price LIMIT 1"],
      answer: 2,
      why: "Sorting from small to large puts the cheapest on top, and LIMIT 1 keeps that row. DESC would give the most expensive. LIMIT alone keeps whichever row happens to come first.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Writing LIMIT before ORDER BY. The order is SELECT, FROM, WHERE, ORDER BY, LIMIT.",
        "Using LIMIT without ORDER BY and calling the result the top rows.",
        "Writing `ORDER BY year, name DESC` to reverse both. That reverses only the names. Put DESC after each column you want reversed.",
        "Thinking DISTINCT applies to one column when you select two. It applies to the whole row.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps every time",
      intro: "Questions with words like cheapest, latest or each once follow these steps.",
      same: ["Choose the rows and columns as before.", "Sort with `ORDER BY`.", "Cut with `LIMIT`, or remove repeats with `DISTINCT`, if the question asks."],
      decide: ["Sort by", "Which way", "How many to keep"],
      rows: [
        { question: "The two dearest things on the menu", picks: ["`price`", "biggest first", "2"] },
        { question: "The class list from A to Z", picks: ["`name`", "A to Z", "all"] },
        { question: "The most recent order", picks: ["`ordered_on`", "latest first", "1"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Two cheapest",
      task: "Show the **name** and **price**, in that order, of the two cheapest items, cheapest first.",
      hint: "Sort by price, then keep two rows.",
      answer: "SELECT name, price\nFROM items\nORDER BY price\nLIMIT 2;",
      ordered: true,
    },
    {
      kind: "sqltask",
      heading: "The class list",
      task: "Show the **name** and **year**, in that order, of every student. Put the highest year first. Inside a year, sort names from A to Z.",
      hint: "Two columns after ORDER BY, and DESC after only one of them.",
      answer: "SELECT name, year\nFROM students\nORDER BY year DESC, name;",
      ordered: true,
    },
  ],
};
