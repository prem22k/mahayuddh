import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Use the running order to decide where each condition of a question belongs, and to find mistakes.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A long question is a set of conditions. Each one belongs to one step: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.",
        same: [
          "**Sort the conditions.** About one row, about a group, or about the final list?",
          "**Build in running order** and run after each step.",
          "**Look at the rows** before you group them.",
        ],
        decide: ["Rows", "Groups", "Final list"],
        rows: [
          { question: "Customers who spent over 100 since 4 August", picks: ["date test in WHERE", "by student, sum over 100 in HAVING", "biggest first"] },
          { question: "Every item with its units sold, unsold ones too", picks: ["LEFT JOIN, keep all items", "by item, no group test", "COALESCE to 0"] },
          { question: "The busiest day", picks: ["none", "by date", "count high to low, one row"] },
          { question: "Each student's latest order", picks: ["number the rows in a WITH step", "none", "keep number 1 outside"] },
        ],
      },
      {
        kind: "text",
        heading: "The LEFT JOIN trap",
        body: `ON is part of FROM: it decides which rows match. A LEFT JOIN then adds back every left row that found no match, with NULLs. WHERE runs **after** that.

So a test on the right table in WHERE removes those NULL rows again. To keep every item while counting only orders of 5 August or later, the date test goes in ON.`,
      },
      {
        kind: "sql",
        heading: "Test in ON",
        intro: "All six items appear. Now change the `AND` after ON into `WHERE`: items with no late order disappear.",
        query: "SELECT i.name, COALESCE(SUM(o.quantity), 0) AS units\nFROM items AS i\nLEFT JOIN orders AS o\n  ON o.item_id = i.id AND o.ordered_on >= '2026-08-05'\nGROUP BY i.id, i.name\nORDER BY units DESC, i.name;",
        notes: [
          { part: "COALESCE", text: "turns the NULL sum of an unsold item into 0. It runs at the SELECT step." },
          { part: "ORDER BY units", text: "can use the new name because SELECT has already run." },
        ],
      },
      {
        kind: "text",
        heading: "A second row: windows",
        body: `A window function such as \`ROW_NUMBER()\` is worked out at the SELECT step, after WHERE and HAVING. So you cannot filter on its result in the same query. Put it in a WITH step, then filter in the query outside.`,
      },
      {
        kind: "sql",
        heading: "Number, then filter",
        intro: "One row for each student who has ordered. Change `n = 1` to `n = 2`.",
        query: "WITH numbered AS (\n  SELECT student_id, id, ordered_on,\n    ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY ordered_on DESC, id DESC) AS n\n  FROM orders\n)\nSELECT student_id, id, ordered_on\nFROM numbered\nWHERE n = 1\nORDER BY student_id;",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Which tables, and must rows with no match stay? That settles JOIN or LEFT JOIN.",
          "Which conditions are about one row? WHERE, or ON for the right side of a LEFT JOIN.",
          "What is one line of the answer? That is what you GROUP BY.",
          "Which conditions are about a count or a sum? HAVING.",
          "Is there a place or a rank to test? Make it in a WITH step first.",
          "How must the list be sorted and cut?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Putting a row test in HAVING. It works only on grouped columns and does extra work.",
          "Using `COUNT(*)` after a LEFT JOIN: an item with no orders still counts 1. Count a column of the right table.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Count without losing anyone",
        task: "Show every student's **name** and the number of their orders of quantity 2 or more, as `big_orders`. Students with none show 0.",
        hint: "LEFT JOIN, with the quantity test in ON, and COUNT a column of orders.",
        answer: "SELECT s.name, COUNT(o.id) AS big_orders\nFROM students AS s\nLEFT JOIN orders AS o ON o.student_id = s.id AND o.quantity >= 2\nGROUP BY s.id, s.name;",
      },
      {
        kind: "sqltask",
        heading: "All the steps",
        task: "Using orders from 4 August 2026 onwards, show **item_id** and total quantity as `units` for items with at least 3 units. Highest first, then item_id. Keep 2 rows.",
        hint: "WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, in that order.",
        answer: "SELECT item_id, SUM(quantity) AS units\nFROM orders\nWHERE ordered_on >= '2026-08-04'\nGROUP BY item_id\nHAVING SUM(quantity) >= 3\nORDER BY units DESC, item_id\nLIMIT 2;",
        ordered: true,
      },
    ],
  },
  advanced: {
    intro: "Where the running order gives quiet wrong answers, and when an index can help.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "Each of these runs without an error and can still be wrong or slow.",
        same: ["Name the step where the problem happens.", "Make a small case that shows it.", "Move or rewrite that step."],
        decide: ["What goes wrong", "Why", "Fix"],
        rows: [
          { question: "Top 3 orders by quantity", picks: ["rows change between runs", "ties have no order", "add a second sort column"] },
          { question: "Each kind with its item name", picks: ["a random-looking name", "name is not grouped", "use a window function"] },
          { question: "Total ordered per item, joined to a second list", picks: ["sums too big", "the join repeats rows", "sum in a WITH step first"] },
          { question: "Orders of August, on a big table", picks: ["slow", "a function hides the column", "compare the column with two dates"] },
        ],
      },
      {
        kind: "text",
        heading: "Ties and LIMIT",
        body: `LIMIT cuts the sorted list at a fixed number of rows. If rows tie at the cut, the database may return any of them. Add a column that never repeats, such as id, to ORDER BY. If all tied rows should stay, use \`RANK()\` instead of LIMIT.`,
      },
      {
        kind: "text",
        heading: "A column that is not grouped",
        body: `\`SELECT kind, name, COUNT(*) FROM items GROUP BY kind\` has one row for each kind, but a kind has several names. SQLite picks one without saying which rule it used. PostgreSQL refuses, and MySQL refuses with its usual settings. Group by everything you show, or aggregate it.`,
      },
      {
        kind: "text",
        heading: "What an index can use",
        body: `An index is sorted by the column's own value. \`WHERE ordered_on >= '2026-08-01'\` can jump to that place. \`WHERE strftime('%m', ordered_on) = '08'\` has to compute the month for every row, so a plain index does not help.

An index on two columns, \`(student_id, ordered_on)\`, is sorted by student first. It helps a search by student, or by student and date. By date alone it usually cannot jump.`,
      },
      {
        kind: "sql",
        heading: "Compare two plans",
        intro: "The `detail` column says SEARCH. Swap the WHERE for `strftime('%m', ordered_on) = '08'` and it says SCAN. MySQL and PostgreSQL use `EXPLAIN` with different wording, and on a tiny table they may read every row anyway.",
        query: "CREATE INDEX by_day ON orders (ordered_on);\nEXPLAIN QUERY PLAN\nSELECT * FROM orders\nWHERE ordered_on >= '2026-08-01' AND ordered_on < '2026-09-01';",
      },
      {
        kind: "sql",
        heading: "Ties kept",
        intro: "Three orders of quantity 2 tie for third place, so asking for places up to 3 gives 5 rows. Change `RANK` to `ROW_NUMBER` and only 3 rows remain.",
        query: "WITH r AS (\n  SELECT id, quantity, RANK() OVER (ORDER BY quantity DESC) AS place\n  FROM orders\n)\nSELECT * FROM r WHERE place <= 3 ORDER BY place, id;",
      },
      {
        kind: "sqltask",
        heading: "No tie left to chance",
        task: "Show the **id** and **quantity** of the 3 largest orders. Larger quantity first, then smaller id.",
        hint: "Two columns in ORDER BY, then LIMIT.",
        answer: "SELECT id, quantity FROM orders ORDER BY quantity DESC, id LIMIT 3;",
        ordered: true,
      },
      {
        kind: "sqltask",
        heading: "Every winner",
        task: "For each kind of item, show **kind**, **name** and **units** sold, for the item or items with the most units. A kind with tied winners shows them all.",
        hint: "Sum per item in one WITH step, rank inside each kind in a second, filter outside.",
        answer: "WITH sold AS (\n  SELECT i.kind, i.name, SUM(o.quantity) AS units\n  FROM items AS i JOIN orders AS o ON o.item_id = i.id\n  GROUP BY i.id, i.kind, i.name\n), r AS (\n  SELECT *, RANK() OVER (PARTITION BY kind ORDER BY units DESC) AS place FROM sold\n)\nSELECT kind, name, units FROM r WHERE place = 1;",
      },
    ],
  },
};
