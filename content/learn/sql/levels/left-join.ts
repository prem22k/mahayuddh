import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Keep every row of one table, then count, add up or find the missing matches. This is how interview reports are built.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **left join** keeps every row of the table before it. Where nothing matches, the other table's columns are `NULL`, which means no value.",
        same: [
          "Put the table whose rows must all appear after `FROM`.",
          "`LEFT JOIN` the other table. Every test about that table goes in `ON`.",
          "Turn the empty rows into what the question wants: keep them, drop the others, or show 0.",
        ],
        decide: ["Keep all of", "A match means", "Empty rows become"],
        rows: [
          { question: "What has each student spent, including nothing?", picks: ["students", "the student's order, then its item", "0, using `COALESCE`"] },
          { question: "Which items were not ordered on 3 August?", picks: ["items", "an order for the item dated 3 August", "the answer itself"] },
          { question: "How many meal orders has each student made?", picks: ["students", "a meal order by the student", "a count of 0"] },
        ],
      },
      {
        kind: "text",
        heading: "First row: money spent",
        body: `The canteen wants one line for **every** student with the rupees they spent. Money is quantity times price, so you need \`orders\` and then \`items\`. Both joins must be left joins. A plain second join would look for an item for Zoya's empty order, find none, and drop Zoya.

\`SUM\` of no values is \`NULL\`, not 0. \`COALESCE(x, 0)\` gives the first of its values that is not \`NULL\`, so it turns that into 0.`,
      },
      {
        kind: "sql",
        heading: "Every student and their total",
        intro: "Run it and find Zoya. Then remove `COALESCE` and look again.",
        query: "SELECT s.name, COALESCE(SUM(o.quantity * i.price), 0) AS spent\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nLEFT JOIN items AS i ON i.id = o.item_id\nGROUP BY s.id, s.name\nORDER BY spent DESC, s.name;",
        notes: [
          { part: "GROUP BY s.id, s.name", text: "makes one line per student. The id keeps two people with the same name apart." },
          { part: "COALESCE", text: "shows 0 for Zoya instead of `NULL`." },
        ],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: `The join happens first and builds wide rows. Zoya gets one row with empty order columns. Grouping then has a row to make Zoya's line from. Without that row there would be no line at all, because a group only exists if some row falls in it.

**Second row: not ordered on 3 August.** Keep all items. A match is an order for the item with that date, so the date goes in \`ON\`. Then \`WHERE o.id IS NULL\` keeps the items that found none. That leaves Coffee, Thali and Brownie.`,
      },
      {
        kind: "sql",
        heading: "No order on one day",
        intro: "Move the date test from `ON` to `WHERE` and run it. The answer becomes empty.",
        query: "SELECT i.name\nFROM items AS i\nLEFT JOIN orders AS o ON o.item_id = i.id AND o.ordered_on = '2026-08-03'\nWHERE o.id IS NULL\nORDER BY i.id;",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Which things must each appear, even with nothing? That table goes after `FROM`.",
          "What would count as a match? Write all of it in `ON`.",
          "Do you want the things with no match? Add `WHERE other.id IS NULL`.",
          "Do you want a number for everyone? Group, count a column of the joined table, and use `COALESCE` for sums.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "`COUNT(*)` counts the empty row, so someone with nothing gets 1.",
          "A test on the joined table in `WHERE` throws away the empty rows.",
          "A plain `JOIN` after a left join can drop them again.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Units per item",
        task: "For every item, show its **name** and the total **quantity** ordered. An item nobody ordered shows 0. Any row order.",
        hint: "Keep all items. Add up the quantity, and replace an empty sum.",
        answer: "SELECT i.name, COALESCE(SUM(o.quantity), 0)\nFROM items AS i\nLEFT JOIN orders AS o ON o.item_id = i.id\nGROUP BY i.id, i.name;",
      },
      {
        kind: "sqltask",
        heading: "Never had a drink",
        task: "Show the **name** of every student who has never ordered a drink. One column, any order.",
        hint: "Left join `orders`, then `items` with the kind test in `ON`. Group by student and keep those whose count of item ids is 0, using `HAVING`.",
        answer: "SELECT s.name\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nLEFT JOIN items AS i ON i.id = o.item_id AND i.kind = 'drink'\nGROUP BY s.id, s.name\nHAVING COUNT(i.id) = 0;",
      },
    ],
  },
  advanced: {
    intro: "A left join rarely fails with an error. It returns a believable wrong answer. These are the places where that happens.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same steps",
        intro: "The same three choices, with one extra care for each.",
        same: [
          "Keep the table whose rows must all appear.",
          "Decide what a match is, and put all of it in `ON`.",
          "Check how many rows each kept row can turn into before you add anything up.",
        ],
        decide: ["Keep all of", "A match means", "Watch out for"],
        rows: [
          { question: "For each student, how many others share their city?", picks: ["students", "another student in the same city", "`NULL` city matches nobody"] },
          { question: "For each student, how many meal orders?", picks: ["students", "a meal order", "count the item id, not the order id"] },
          { question: "Which items never sold 3 or more at once?", picks: ["items", "an order with quantity 3 or more", "the quantity test belongs in `ON`"] },
        ],
      },
      {
        kind: "text",
        heading: "Counting the right column",
        body: `In the meal question you join \`orders\`, then \`items\` with \`i.kind = 'meal'\` in \`ON\`. A tea order still has an order row. Only its item columns are empty. So \`COUNT(o.id)\` counts all orders, and \`COUNT(i.id)\` counts meals. Count a column from the table that carries your test.`,
      },
      {
        kind: "sql",
        heading: "Two counts side by side",
        intro: "Compare the two number columns for Asha.",
        query: "SELECT s.name, COUNT(o.id) AS all_orders, COUNT(i.id) AS meals\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nLEFT JOIN items AS i ON i.id = o.item_id AND i.kind = 'meal'\nGROUP BY s.id, s.name\nORDER BY s.id;",
      },
      {
        kind: "text",
        heading: "Rows that multiply",
        body: `Join two lists to the same student and every entry of one meets every entry of the other. Ravi has 2 orders, with quantities 1 and 4, so 5 units. Two other students live in Hyderabad. Join both and Ravi gets 4 rows, and the units add up to 10.

Fix it by adding up each list on its own first, inside brackets, and joining the finished totals. \`COUNT(DISTINCT ...)\` repairs a count, because it counts each value once. \`SUM(DISTINCT ...)\` does not repair a sum: two real orders with the same quantity would be counted once.`,
      },
      {
        kind: "sql",
        heading: "The doubled total",
        intro: "`units` should be 5 for Ravi. Run it, then delete the second join line.",
        query: "SELECT s.name, SUM(o.quantity) AS units, COUNT(*) AS rows_made\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id\nLEFT JOIN students AS n ON n.city = s.city AND n.id <> s.id\nWHERE s.name = 'Ravi'\nGROUP BY s.id, s.name;",
      },
      {
        kind: "check",
        question: "You write orders LEFT JOIN students and test WHERE s.city IS NULL, to find orders whose student does not exist. What comes out?",
        options: ["Nothing, since every order has a student", "Meera's order, although Meera exists", "All orders"],
        answer: 1,
        why: "Meera's city is really empty. To detect a missing match, test a column that can never be empty, such as `s.id`.",
      },
      {
        kind: "text",
        heading: "MySQL and PostgreSQL",
        body: `Both have \`LEFT JOIN\` and \`COALESCE\`, used the same way. A **full outer join** keeps unmatched rows from both sides. PostgreSQL has \`FULL JOIN\`. MySQL does not, so people combine two left joins with \`UNION\`, which stacks two results and removes repeats. A later lesson covers it.`,
      },
      {
        kind: "sqltask",
        heading: "Neighbours",
        task: "Show each student's **name** and the number of **other** students in their city. Zero counts must appear. Any row order.",
        hint: "Left join `students` to itself on city, leaving out the same person, and count the second copy's id.",
        answer: "SELECT a.name, COUNT(b.id)\nFROM students AS a\nLEFT JOIN students AS b ON b.city = a.city AND b.id <> a.id\nGROUP BY a.id, a.name;",
      },
      {
        kind: "sqltask",
        heading: "No big order",
        task: "Show the **name** of every item that was never ordered with a quantity of 3 or more in one order. Any row order.",
        hint: "The quantity test is part of what counts as a match.",
        answer: "SELECT i.name\nFROM items AS i\nLEFT JOIN orders AS o ON o.item_id = i.id AND o.quantity >= 3\nWHERE o.id IS NULL;",
      },
    ],
  },
};
