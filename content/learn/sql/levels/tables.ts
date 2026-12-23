import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Shape an answer to order: the right columns, in the right order, under the right names.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A question about columns tells you what the answer should look like. Read it for four things.",
        same: ["Find the table.", "List the columns in the order asked.", "Rename any column whose name must differ.", "Run it and compare the headings with the question."],
        decide: ["Table", "Columns in order", "New names"],
        rows: [
          { question: "Give the menu with headings item and rupees", picks: ["`items`", "`name`, `price`", "`item`, `rupees`"] },
          { question: "List order numbers with the day of each", picks: ["`orders`", "`id`, `ordered_on`", "`order_number` for `id`"] },
          { question: "Make a contact sheet: city first, then name", picks: ["`students`", "`city`, `name`", "none"] },
          { question: "Show which student ordered which item, by number", picks: ["`orders`", "`student_id`, `item_id`", "none"] },
        ],
      },
      {
        kind: "text",
        heading: "Why interviews care",
        body: "An interview question usually says what the output must look like, such as \"return `item` and `rupees`\". A checker compares your answer with that. The right data under the wrong heading, or in the wrong order, can be marked wrong.\n\n**AS** gives a column a new name in the answer. The stored table keeps its old name.",
      },
      {
        kind: "sql",
        heading: "Choose, order, rename",
        query: "SELECT name AS item, price AS rupees\nFROM items;",
        notes: [
          { part: "name AS item", text: "shows the `name` column under the heading `item`." },
          { part: "The comma", text: "separates one column from the next." },
        ],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: "The database takes the rows of the table named after FROM. For each row it builds one answer row, holding what you listed after SELECT, in your order. So the number of answer rows equals the number of table rows, here 6. The number of columns equals the number of things you listed, here 2.",
      },
      {
        kind: "sql",
        heading: "A second one: a column with the same value everywhere",
        intro: "Some questions want a label on every row. Write text in single quotes where a column name would go. Here the word `canteen` appears on all 6 rows.",
        query: "SELECT 'canteen' AS shop, name AS item\nFROM items;",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Which table holds these facts?",
          "Which columns does the question name? Write them in that order.",
          "Does it ask for headings that differ from the column names? Add AS.",
          "Does it ask for something on every row that isn't stored? Write it in quotes and name it.",
          "Count your columns against the question.",
        ],
      },
      {
        kind: "check",
        question: "items has 6 rows. How many rows does SELECT 'open' AS state FROM items return?",
        options: ["1", "6", "0"],
        answer: 1,
        why: "There is one answer row for each row of the table, even when the value shown never changes.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Writing AS after the table name when you meant to rename a column.",
          "Putting a new name with a space, like `AS order number`. Use `order_number`.",
          "Using `SELECT *` when the question names its columns.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Menu board",
        task: "Show the **kind** of each item, then its **name** under the heading `item`.",
        hint: "Kind comes first. AS goes right after the column it renames.",
        answer: "SELECT kind, name AS item\nFROM items;",
      },
      {
        kind: "sqltask",
        heading: "Order slips",
        task: "For every order show its **id** as `slip`, then **student_id**, then **quantity**.",
        hint: "Only the first column needs a new name.",
        answer: "SELECT id AS slip, student_id, quantity\nFROM orders;",
      },
    ],
  },
  advanced: {
    intro: "Queries that run without any error and still give the wrong thing.",
    blocks: [
      {
        kind: "sql",
        heading: "The missing comma",
        intro: "You wanted names and cities. Run this and count the columns.",
        query: "SELECT name city\nFROM students;",
        notes: [
          { part: "name city", text: "means `name AS city`, because AS may be left out. You get one column of names under the heading `city`." },
        ],
      },
      {
        kind: "sql",
        heading: "Quotes change the meaning",
        intro: "Single quotes make text, not a column. This returns the word `name` 8 times.",
        query: "SELECT 'name'\nFROM students;",
        notes: [
          { part: "Other databases", text: "MySQL usually treats double quotes as text too, and uses backticks around names. PostgreSQL and SQLite use double quotes around names." },
        ],
      },
      {
        kind: "text",
        heading: "Repeats and order",
        body: "Fewer columns can mean rows that look the same. `items` has 6 rows but only 3 kinds, so `SELECT kind FROM items` repeats them. **DISTINCT**, written after SELECT, keeps one copy of each different row. With two columns, both must match for a row to count as a copy.\n\nA table also has no promised order. Rows often come out as they went in, but nothing guarantees it. **ORDER BY** followed by a column sorts the answer. Ask for it whenever order matters.\n\n`SELECT *` is risky in real programs. If someone adds or removes a column, the shape of your answer changes without your query changing.",
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Find the table.", "List the columns in order.", "Ask whether rows can repeat, and whether order matters."],
        decide: ["Columns", "Repeats?", "Order?"],
        rows: [
          { question: "Which kinds of item are sold?", picks: ["`kind`", "remove them", "any"] },
          { question: "On which days was anything ordered?", picks: ["`ordered_on`", "remove them", "sort by day"] },
          { question: "Which years and cities appear together?", picks: ["`year`, `city`", "remove matching pairs", "any"] },
          { question: "Every order's student number, repeats kept", picks: ["`student_id`", "keep them", "any"] },
        ],
      },
      {
        kind: "check",
        question: "SELECT DISTINCT year, city FROM students. Imran and Ravi are both from Hyderabad. Are their rows merged?",
        options: ["Yes, the city matches", "No, their years differ", "Only if you sort first"],
        answer: 1,
        why: "DISTINCT compares the whole answer row. Ravi is year 2 and Imran is year 1.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Trusting a query because it ran. Look at the headings and the row count.",
          "Writing `DISTINCT(city), name` and expecting one row per city. The brackets change nothing: DISTINCT covers both columns.",
          "Expecting DISTINCT to drop NULL (an empty spot). It keeps one NULL.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Busy days",
        task: "Show each day that had at least one order, once, earliest first. The column is **ordered_on**.",
        hint: "DISTINCT removes repeats. ORDER BY sorts.",
        answer: "SELECT DISTINCT ordered_on\nFROM orders\nORDER BY ordered_on;",
        ordered: true,
      },
      {
        kind: "sqltask",
        heading: "Pairs, once each",
        task: "Show every different pair of **student_id** and **ordered_on** from the orders. A student with two orders on one day appears once for that day.",
        hint: "DISTINCT looks at both columns together.",
        answer: "SELECT DISTINCT student_id, ordered_on\nFROM orders;",
      },
    ],
  },
};
