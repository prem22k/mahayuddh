import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "A routine that turns an unfamiliar interview question into small steps you can test.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Most questions are one of a few shapes. Choose the shape before the keywords.",
        same: [
          "**Name the answer.** What is one row, and which columns?",
          "**Build the inner step** and run it alone.",
          "**Wrap** the next step around it.",
          "**Attack it** with a tie, a NULL and an empty case.",
        ],
        decide: ["One row is", "Main tool", "Awkward case"],
        rows: [
          { question: "Who spent the most?", picks: ["a top student", "sum per student, then compare with the max", "two tie"] },
          { question: "Top 2 prices in each kind", picks: ["an item", "DENSE_RANK within kind", "equal prices"] },
          { question: "Items nobody ordered", picks: ["an unsold item", "NOT EXISTS", "everything was sold"] },
          { question: "Days that sold more than the day before", picks: ["a day", "sum per day, then LAG", "a day with no orders"] },
        ],
      },
      {
        kind: "text",
        heading: "Who spent the most?",
        body: `Retell it: for each student, add up quantity times price. Then keep the students whose total equals the largest total.

Step one gives a small table of student and total. Name it with WITH. Step two compares each total with \`MAX(total)\` from that same table. Using \`=\` with the maximum keeps every student who ties, which \`ORDER BY total DESC LIMIT 1\` would not.`,
      },
      {
        kind: "sql",
        heading: "Two steps",
        intro: "Asha wins with 115. To see the inner step alone, replace everything after it with `SELECT * FROM spent`.",
        query: "WITH spent AS (\n  SELECT o.student_id, SUM(o.quantity * i.price) AS total\n  FROM orders AS o\n  JOIN items AS i ON i.id = o.item_id\n  GROUP BY o.student_id\n)\nSELECT s.name, spent.total\nFROM spent\nJOIN students AS s ON s.id = spent.student_id\nWHERE spent.total = (SELECT MAX(total) FROM spent);",
      },
      {
        kind: "text",
        heading: "A second shape: day against day",
        body: `"Which days sold more units than the day before?" Step one is one row per date with its sum. Step two uses \`LAG\` to put the previous row's sum beside it. Step three keeps rows where today is larger. The first day has NULL beside it, so it drops out.`,
      },
      {
        kind: "sql",
        heading: "Compare with the row before",
        intro: "Only 4 August beats the day before, with 5 units against 4. Delete the WHERE line to see every day.",
        query: "WITH days AS (\n  SELECT ordered_on, SUM(quantity) AS units FROM orders GROUP BY ordered_on\n), pairs AS (\n  SELECT ordered_on, units, LAG(units) OVER (ORDER BY ordered_on) AS before\n  FROM days\n)\nSELECT ordered_on, units, before\nFROM pairs\nWHERE units > before;",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What is one row of the answer? Write the column names first.",
          "Which tables hold those facts, and how do they connect?",
          "\"Never\" or \"no\" points to NOT EXISTS or LEFT JOIN.",
          "\"Each\" with a total points to GROUP BY. \"Each\" with a place points to a window with PARTITION BY.",
          "\"More than the previous\" points to LAG.",
          "Ask what should happen on a tie and when there is no result.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Writing the whole query at once, then not knowing which part is wrong.",
          "LAG takes the previous row, not the previous date. If a date can be missing, compare the dates too.",
          "Testing only on data with no ties.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Most popular item",
        task: "Show the **name** and **units** (total quantity) of the item or items sold in the largest quantity.",
        hint: "Same shape as the top spender, grouped by item.",
        answer: "WITH sold AS (\n  SELECT item_id, SUM(quantity) AS units FROM orders GROUP BY item_id\n)\nSELECT i.name, sold.units\nFROM sold JOIN items AS i ON i.id = sold.item_id\nWHERE sold.units = (SELECT MAX(units) FROM sold);",
      },
      {
        kind: "sqltask",
        heading: "Lonely cities",
        task: "Show the **city** of every city that has exactly one student. Leave out students with no city.",
        hint: "Group by city, then test the count.",
        answer: "SELECT city FROM students WHERE city IS NOT NULL GROUP BY city HAVING COUNT(*) = 1;",
      },
    ],
  },
  advanced: {
    intro: "The traps interviewers build into questions, each of which runs without an error.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "After your query works, look for the row that breaks it.",
        same: ["Write the plain version.", "Add the awkward row to the data.", "Run again and compare with the answer you worked out by hand."],
        decide: ["Trap", "What you see", "Fix"],
        rows: [
          { question: "Students not in a list of ids", picks: ["a NULL in the list", "no rows at all", "NOT EXISTS"] },
          { question: "One best item per kind", picks: ["two items tie", "one winner lost", "RANK, not ROW_NUMBER"] },
          { question: "Total and order count per student", picks: ["a second join repeats rows", "sums too big", "total each table first"] },
          { question: "Share of students who ordered", picks: ["whole number division", "0", "multiply by 1.0"] },
        ],
      },
      {
        kind: "sql",
        heading: "The NULL trap",
        intro: "`NULLIF(3, 3)` is NULL. The query asks who is not in a list that holds 1 and NULL, and gets nothing. Remove `, NULLIF(3, 3)` and seven names appear.",
        query: "SELECT name FROM students\nWHERE id NOT IN (1, NULLIF(3, 3));",
      },
      {
        kind: "text",
        heading: "Why nothing comes back",
        body: `For student 2 the test asks: is 2 different from 1, and different from the unknown value? The second part is unknown, so the whole test is unknown, and WHERE keeps only true. Use NOT EXISTS, or add \`WHERE student_id IS NOT NULL\` inside the subquery.`,
      },
      {
        kind: "text",
        heading: "Rows that multiply",
        body: `Join a student to 3 orders and to 2 club memberships, and you get 6 rows. Every order is counted twice. \`COUNT(DISTINCT o.id)\` repairs a count, but not a sum. Add up each table in its own WITH step, then join the two results, one row per student each.`,
      },
      {
        kind: "sql",
        heading: "Division",
        intro: "7 students of 8 have ordered. The first column says 0, the second 87.5.",
        query: "SELECT\n  (SELECT COUNT(DISTINCT student_id) FROM orders) / (SELECT COUNT(*) FROM students) AS wrong,\n  ROUND((SELECT COUNT(DISTINCT student_id) FROM orders) * 100.0 / (SELECT COUNT(*) FROM students), 2) AS percentage;",
        notes: [{ part: "Elsewhere", text: "PostgreSQL also drops the fraction. MySQL gives a decimal for `/` already." }],
      },
      {
        kind: "text",
        heading: "No row, or a NULL row",
        body: `\`LIMIT 1 OFFSET 1\` on a list with one value returns no rows. Questions often want one row holding NULL. An aggregate with no GROUP BY, such as MAX, always returns one row, and NULL when it saw nothing.`,
      },
      {
        kind: "sqltask",
        heading: "A NULL where nothing exists",
        task: "Show one column `second`: the second highest price among drinks **priced above 10**, or NULL if there is none.",
        hint: "Only Coffee qualifies. Wrap the search in MAX.",
        answer: "SELECT MAX(price) AS second\nFROM items\nWHERE kind = 'drink' AND price > 10\n  AND price < (SELECT MAX(price) FROM items WHERE kind = 'drink' AND price > 10);",
      },
      {
        kind: "sqltask",
        heading: "Share of each year",
        task: "For each year, show **year** and `percentage`: the share of its students who have ordered, to 2 decimal places.",
        hint: "LEFT JOIN orders, count distinct student ids from orders, divide by distinct students.",
        answer: "SELECT s.year, ROUND(COUNT(DISTINCT o.student_id) * 100.0 / COUNT(DISTINCT s.id), 2) AS percentage\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nGROUP BY s.year;",
      },
    ],
  },
};
