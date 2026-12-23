import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Change many rows safely, using a query inside the change to choose rows or work out values.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Every change question is solved the same way. You choose three things.",
        same: [
          "**Pick.** Write a SELECT that returns exactly the rows to touch.",
          "**Change.** Keep its WHERE and turn it into UPDATE or DELETE, or feed a SELECT into INSERT.",
          "**Check.** Read the table again.",
        ],
        decide: ["Command", "Which rows", "New values"],
        rows: [
          { question: "Remove repeated menu names, keep the first", picks: ["DELETE", "ids that are not the smallest for their name", "none"] },
          { question: "Swap year 1 and year 3", picks: ["UPDATE", "students in year 1 or 3", "a CASE that gives the other year"] },
          { question: "Raise the price of items people have ordered", picks: ["UPDATE", "item ids found in orders", "price plus 5"] },
          { question: "Give every first year a free tea order", picks: ["INSERT", "students in year 1", "a SELECT that builds the new rows"] },
        ],
      },
      {
        kind: "text",
        heading: "Repeated rows",
        body: `A common interview job: a table has the same thing twice, and you must keep one copy. "The same" means some columns match, such as the name. The id differs, and the id decides which copy stays.

Think of what to **keep**, not what to remove. Group by the repeated column and take \`MIN(id)\` of each group. Those ids are the keepers. Delete every row whose id is not one of them.`,
      },
      {
        kind: "sql",
        heading: "Delete all but the first",
        intro: "The first statement adds two copies, with ids 7 and 8. Run it: six items are left. Change MIN to MAX and see which copy survives.",
        query: "INSERT INTO items VALUES (7, 'Tea', 'drink', 10), (8, 'Coffee', 'drink', 20);\nDELETE FROM items\nWHERE id NOT IN (\n  SELECT MIN(id) FROM items GROUP BY name\n);\nSELECT * FROM items ORDER BY id;",
        notes: [
          { part: "GROUP BY name", text: "makes one group for each name, so one keeper for each name." },
          { part: "A name with one row", text: "is its own minimum, so it is kept." },
          { part: "MySQL", text: "won't let the subquery read the table being deleted from. Put it one level deeper: `SELECT id FROM (SELECT MIN(id) AS id ...) AS t`." },
        ],
      },
      {
        kind: "text",
        heading: "A second row: swapping values",
        body: `To swap years 1 and 3, two UPDATEs fail. The first turns every 1 into 3, and the second then turns all those 3s back into 1. One UPDATE works, because every new value is computed from the row as it was before:

\`SET year = CASE year WHEN 1 THEN 3 ELSE 1 END\`, with \`WHERE year IN (1, 3)\` so that year 2 is left alone.

\`INSERT INTO ... SELECT\` adds one row for every row the SELECT returns. It has no VALUES word.`,
      },
      {
        kind: "sql",
        heading: "Insert from a query",
        intro: "Three students are in year 1, so three orders appear. Ids are left out, and SQLite numbers them itself.",
        query: "INSERT INTO orders (student_id, item_id, quantity, ordered_on)\nSELECT id, 1, 1, '2026-08-10' FROM students WHERE year = 1;\nSELECT * FROM orders WHERE ordered_on = '2026-08-10';",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Do rows appear, change, or vanish? That picks INSERT, UPDATE or DELETE.",
          "Can you test one row alone? Write that WHERE. If it depends on other rows, use a subquery.",
          "For repeats: which columns make two rows the same, and which copy stays?",
          "Does a new value depend on the old one? Use one statement, with CASE if there are several cases.",
          "Run the SELECT first, then the change.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Running two UPDATEs for a swap.",
          "A CASE with no ELSE and no WHERE: rows that match no WHEN become NULL, or the statement fails if NULL is not allowed.",
          "Deleting the repeats by name alone, which removes the first copy too.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Swap two kinds",
        task: "Turn every 'drink' into 'snack' and every 'snack' into 'drink', in one statement. Meals stay as they are.",
        hint: "CASE inside SET, and a WHERE with IN.",
        answer: "UPDATE items SET kind = CASE kind WHEN 'drink' THEN 'snack' ELSE 'drink' END WHERE kind IN ('drink', 'snack');",
        look: "SELECT id, name, kind FROM items ORDER BY id;",
      },
      {
        kind: "sqltask",
        heading: "Only the latest order",
        task: "Keep only each student's newest order, the one with the largest id. Delete the rest.",
        hint: "The keepers are `MAX(id)` for each student_id.",
        answer: "DELETE FROM orders WHERE id NOT IN (SELECT MAX(id) FROM orders GROUP BY student_id);",
        look: "SELECT * FROM orders ORDER BY id;",
      },
    ],
  },
  advanced: {
    intro: "Where a change quietly hits the wrong rows, and how to protect yourself.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The work is in the rows you must not touch.",
        same: ["Pick the rows with a SELECT.", "Ask what happens to rows with no match, a tie or a NULL.", "Make the change, then count what is left."],
        decide: ["Which rows", "New value", "Danger"],
        rows: [
          { question: "Keep each student's biggest order", picks: ["all but number 1 per student", "none", "two orders tie"] },
          { question: "Add units sold to each sold item's price", picks: ["items that appear in orders", "a subquery tied to the item", "unsold items get NULL"] },
          { question: "Remove students who never ordered", picks: ["no matching order exists", "none", "NULL in a NOT IN list"] },
          { question: "Add an item, or reprice it if its id exists", picks: ["the one with that id", "the price you sent", "the id already exists"] },
        ],
      },
      {
        kind: "text",
        heading: "The missing match",
        body: `A subquery that depends on the row being changed is called a **correlated subquery**. It runs for each row. When it finds nothing, \`SUM\` gives NULL, and UPDATE writes that NULL without complaint.

Brownie has never been ordered. Its new price would be price plus NULL, which is NULL. Here the price column is NOT NULL, so you get an error. On a column that allows NULL you get silent damage. Add a WHERE that keeps only rows with a match.`,
      },
      {
        kind: "sql",
        heading: "Only rows with a match",
        intro: "Delete the WHERE line and the statement fails on Brownie.",
        query: "UPDATE items\nSET price = price + (SELECT SUM(quantity) FROM orders WHERE item_id = items.id)\nWHERE EXISTS (SELECT 1 FROM orders WHERE item_id = items.id);\nSELECT * FROM items ORDER BY id;",
      },
      {
        kind: "text",
        heading: "NULL in NOT IN, and ties",
        body: `If the list in \`NOT IN\` holds one NULL, no row passes and nothing is deleted. There is no error. Use \`NOT EXISTS\`, or remove NULLs inside the subquery.

\`MIN(id)\` works for repeats because ids never tie. "Keep the biggest quantity" can tie. Number the rows in each group with \`ROW_NUMBER()\`, give a second sort column to break ties, and delete numbers above 1.`,
      },
      {
        kind: "text",
        heading: "Undo, and other databases",
        body: `\`BEGIN\` starts a **transaction**, a group of changes you can still cancel. \`ROLLBACK\` cancels them and \`COMMIT\` keeps them.

"Insert, or update if it exists" is called an **upsert**. SQLite and PostgreSQL write \`ON CONFLICT (id) DO UPDATE SET price = excluded.price\`, where \`excluded\` is the row you tried to add. MySQL writes \`ON DUPLICATE KEY UPDATE\`. To delete using a second table, PostgreSQL has \`DELETE ... USING\` and MySQL has \`DELETE t FROM t JOIN ...\`.`,
      },
      {
        kind: "sql",
        heading: "Try it, then undo it",
        intro: "All orders go and come back: the count is 12. Change ROLLBACK to COMMIT and it is 0.",
        query: "BEGIN;\nDELETE FROM orders;\nROLLBACK;\nSELECT COUNT(*) AS orders_left FROM orders;",
      },
      {
        kind: "sqltask",
        heading: "Each student's biggest order",
        task: "Keep only one order for each student: the one with the largest quantity, and the smaller id if two tie. Delete the others.",
        hint: "`ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY quantity DESC, id)` in a subquery. Delete the ids whose number is above 1.",
        answer: "DELETE FROM orders WHERE id IN (\n  SELECT id FROM (\n    SELECT id, ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY quantity DESC, id) AS n\n    FROM orders\n  ) AS t\n  WHERE n > 1\n);",
        look: "SELECT * FROM orders ORDER BY id;",
      },
      {
        kind: "sqltask",
        heading: "Add or reprice",
        task: "Send two items in one INSERT: id 1, 'Tea', 'drink', 15 and id 7, 'Lassi', 'drink', 30. If an id exists, change only its price.",
        hint: "End with `ON CONFLICT (id) DO UPDATE SET price = excluded.price`.",
        answer: "INSERT INTO items VALUES (1, 'Tea', 'drink', 15), (7, 'Lassi', 'drink', 30)\nON CONFLICT (id) DO UPDATE SET price = excluded.price;",
        look: "SELECT * FROM items ORDER BY id;",
      },
    ],
  },
};
