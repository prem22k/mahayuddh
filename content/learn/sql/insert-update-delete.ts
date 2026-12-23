import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "insert-update-delete",
  title: "Adding, changing and removing rows",
  summary: "Put new rows in a table, change them, and take them out, without hitting the wrong ones.",
  blocks: [
    {
      kind: "text",
      heading: "The menu changes",
      body: `The canteen starts selling lassi, raises the price of tea, and clears out old orders. SELECT only reads. These three jobs change the table itself:

**INSERT** adds rows. **UPDATE** changes values in rows that are already there. **DELETE** removes rows.

On this page every run starts from fresh tables, so break anything you like. A real database keeps the change, and you should assume there is no undo.`,
    },
    {
      kind: "sql",
      heading: "INSERT adds a row",
      intro: "Two statements (two instructions), each ending in a semicolon. The second one shows the result. Add a second new item of your own with another id.",
      query: "INSERT INTO items (id, name, kind, price)\nVALUES (7, 'Lassi', 'drink', 30);\nSELECT * FROM items;",
      notes: [
        { part: "The first brackets", text: "name the columns you're filling." },
        { part: "VALUES", text: "gives one value for each, in the same order." },
        { part: "id 7", text: "is new. Using an id that exists is an error here." },
      ],
    },
    {
      kind: "sql",
      heading: "UPDATE changes rows",
      intro: "Now delete `WHERE name = 'Tea'`, but keep the semicolon, and run it. Every item costs 12.",
      query: "UPDATE items\nSET price = 12\nWHERE name = 'Tea';\nSELECT * FROM items;",
      notes: [
        { part: "SET", text: "says which column gets which new value." },
        { part: "WHERE", text: "picks the rows. **UPDATE without WHERE changes every row.**" },
      ],
    },
    {
      kind: "sql",
      heading: "DELETE removes rows",
      intro: "The orders from 3 August disappear. **DELETE without WHERE removes every row.** Try it, keeping the semicolon.",
      query: "DELETE FROM orders\nWHERE ordered_on = '2026-08-03';\nSELECT * FROM orders;",
    },
    {
      kind: "list",
      heading: "Look before you change",
      items: [
        "First write `SELECT * FROM orders WHERE ordered_on = '2026-08-03'` and run it. Those are the rows that will be hit.",
        "If they're the right ones, replace `SELECT *` with `DELETE` and keep the WHERE exactly as it was.",
        "For UPDATE, do the same SELECT first, then write the UPDATE with that WHERE.",
        "DELETE removes whole rows. To empty one value, use `UPDATE ... SET city = NULL`.",
      ],
    },
    {
      kind: "check",
      question: "You run UPDATE students SET city = 'Pune'; on the 8 students. What happens?",
      options: ["Nothing, because no row was chosen", "All 8 students now have the city Pune", "Only students with no city get Pune"],
      answer: 1,
      why: "No WHERE means no test to fail, so every row is changed, and the old cities are gone.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Highlighting only part of a query and running it, so the WHERE is left behind.",
        "Forgetting that AND and OR still matter. A test that is too wide changes more rows than you meant.",
        "Writing `WHERE city = NULL`. It matches nothing, so nothing changes. Use `IS NULL`.",
        "Leaving the column names out of INSERT. The values then depend on the order of the columns in the table.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps for any change",
      intro: "Three very different jobs, one routine.",
      same: ["Say in words which rows are touched.", "For rows that already exist, SELECT them first with the same WHERE.", "Write the change.", "SELECT again to see what happened."],
      decide: ["Command", "Which rows", "What changes"],
      rows: [
        { question: "Put lassi on the menu", picks: ["INSERT", "a new row", "id, name, kind and price"] },
        { question: "Tea now costs 12", picks: ["UPDATE", "the row named Tea", "the price"] },
        { question: "Clear the orders of 3 August", picks: ["DELETE", "orders with that date", "whole rows go"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn: snack prices",
      task: "Raise the price of every item of kind 'snack' by 5 rupees. Leave other items alone.",
      hint: "The new price can use the old one: `price = price + ...`.",
      answer: "UPDATE items SET price = price + 5 WHERE kind = 'snack';",
      look: "SELECT id, name, price FROM items ORDER BY id;",
    },
    {
      kind: "sqltask",
      heading: "Your turn: cancel orders",
      task: "Remove every order made by the student with id 1.",
      hint: "Which column of `orders` holds the student's id?",
      answer: "DELETE FROM orders WHERE student_id = 1;",
      look: "SELECT * FROM orders ORDER BY id;",
    },
  ],
  practice: [
    {
      title: "Delete Duplicate Emails",
      href: "https://leetcode.com/problems/delete-duplicate-emails/",
      note: "DELETE with a subquery; MySQL needs that subquery wrapped in one more `SELECT ... FROM (...) AS t`, where the query in brackets is read like a table.",
    },
  ],
};
