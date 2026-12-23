import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "tables",
  title: "Tables, and asking for one",
  summary: "Know what a table is, and get the columns you want out of it.",
  blocks: [
    {
      kind: "text",
      heading: "The canteen's notebook",
      body: `A college canteen writes everything down: who its students are, what's on the menu, and who ordered what. One page lists the students. Each line is one student, and each line has the same details in the same places.

That page is a **table**. A line in it is a **row**. A detail that every row has, like the city, is a **column**.

This is the canteen's real table. You'll use it for the whole course.`,
    },
    { kind: "table", table: "students" },
    {
      kind: "text",
      heading: "Asking a question",
      body: `**SQL** is the language for asking questions about tables. People say "sequel" or spell out the letters. Both are fine.

A question written in SQL is called a **query**. You say what you want, and the database (the program that keeps the tables) works out how to find it.`,
    },
    {
      kind: "sql",
      heading: "Your first query",
      intro: "Press Run. Then change `name` to `city` and run it again.",
      query: "SELECT name\nFROM students;",
      notes: [
        { part: "SELECT", text: "says which columns you want to see." },
        { part: "FROM", text: "says which table they're in." },
        { part: "The semicolon", text: "ends the query, like a full stop." },
        { part: "Capital letters", text: "don't matter for SQL words. `select` works too. Capitals make long queries easier to read." },
      ],
    },
    {
      kind: "sql",
      heading: "More than one column",
      intro: "Put commas between the columns. They come out in the order you write them, not the order in the table.",
      query: "SELECT city, name\nFROM students;",
    },
    {
      kind: "sql",
      heading: "Every column at once",
      intro: "A star means \"all columns\". It's good for a first look at a table you don't know. The canteen's menu is in a table called `items`.",
      query: "SELECT *\nFROM items;",
    },
    {
      kind: "check",
      question: "You run SELECT name, year FROM students. The table has 8 rows and 4 columns. What comes back?",
      options: ["2 rows and 8 columns", "8 rows and 2 columns", "8 rows and 4 columns"],
      answer: 1,
      why: "SELECT picks columns, so you get the 2 you named. Nothing in the query leaves any row out, so all 8 students are there.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "A comma after the last column: `SELECT name, city, FROM students`. The comma promises one more column, and none comes.",
        "Forgetting FROM. The database doesn't guess which table you mean.",
        "Thinking SELECT changes the table. It only reads. You can run it as often as you like.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps every time",
      intro: "Every question about one table starts the same way. You decide two things.",
      same: ["Find the table that holds what you want.", "Name the columns after `SELECT`, with commas between them.", "Name the table after `FROM`."],
      decide: ["Which table", "Which columns, in what order"],
      rows: [
        { question: "What is on the menu, and what does each thing cost?", picks: ["`items`", "`name`, then `price`"] },
        { question: "Where does each student come from?", picks: ["`students`", "`name`, then `city`"] },
        { question: "What day was each order, and how many were bought?", picks: ["`orders`", "`ordered_on`, then `quantity`"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "The canteen wants a printed menu. Show the **name** and **price** of every item, in that order.",
      hint: "The menu is in the table called `items`. Two columns means one comma.",
      answer: "SELECT name, price\nFROM items;",
    },
  ],
};
