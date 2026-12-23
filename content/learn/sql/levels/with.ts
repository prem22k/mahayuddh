import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Split a long question into named steps, each a small table you can check on its own.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "`WITH name AS (query)` gives a result a name for the rest of one query. It is called a **CTE**, short for common table expression.",
        same: [
          "Say what one row of each step stands for.",
          "Write the first step and run it alone.",
          "Build the next step from the one before, until the last `SELECT` is short.",
        ],
        decide: ["First step row", "Second step row", "Final question"],
        rows: [
          { question: "Which city spends more than the average city?", picks: ["a city and its total", "the average of those totals", "which totals are larger?"] },
          { question: "Which day earned the most?", picks: ["a day and its money", "the largest day total", "which days equal it?"] },
          { question: "Which students came on 2 or more days?", picks: ["a student and each date once", "a student and a count of dates", "is the count 2 or more?"] },
        ],
      },
      {
        kind: "text",
        heading: "First row: cities above average",
        body: `You want cities whose total beats the average **city** total. You cannot take an average of sums in one go, so make the sums first. Step one has a row per city. Step two reads step one and has a single row holding the average. The last query compares them.`,
      },
      {
        kind: "sql",
        heading: "Two steps",
        intro: "Replace the last query with `SELECT * FROM city_totals;` to see step one.",
        query: "WITH city_totals AS (\n  SELECT s.city, SUM(o.quantity * i.price) AS total\n  FROM orders AS o\n  JOIN students AS s ON s.id = o.student_id\n  JOIN items AS i ON i.id = o.item_id\n  WHERE s.city IS NOT NULL\n  GROUP BY s.city\n),\naverage AS (\n  SELECT AVG(total) AS usual FROM city_totals\n)\nSELECT c.city, c.total\nFROM city_totals AS c\nCROSS JOIN average AS a\nWHERE c.total > a.usual\nORDER BY c.total DESC;",
        notes: [
          { part: "The comma", text: "separates steps. `WITH` is written once." },
          { part: "CROSS JOIN", text: "pairs every row with every row. Here one step has a single row, so each city gets the average beside it." },
        ],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: `Each step is a table made from earlier ones. Because a grouped result is a table, you can group or filter it again, which one \`SELECT\` cannot do.

**Second row: the best day.** Step one has a row per date with its money. Then keep the rows equal to \`(SELECT MAX(money) FROM days)\`. Two days with the same top total both stay.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What table would make this question easy? Describe one row of it.",
          "Can you build that from the real tables? If not, what table comes before it?",
          "Name each step for what it holds.",
          "Run each step by itself before adding the next.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "A semicolon or a stray comma between the last step and the final `SELECT`.",
          "Leaving a calculated column without a name.",
          "Grouping by a name that two people share. Carry the id through the steps.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Best day",
        task: "Show the date (**ordered_on**) and money (quantity times price) of the day that earned the most. Keep ties.",
        hint: "Make a step with one row per date, then compare with its largest value.",
        answer: "WITH days AS (\n  SELECT o.ordered_on AS day, SUM(o.quantity * i.price) AS money\n  FROM orders AS o\n  JOIN items AS i ON i.id = o.item_id\n  GROUP BY o.ordered_on\n)\nSELECT day, money\nFROM days\nWHERE money = (SELECT MAX(money) FROM days);",
      },
      {
        kind: "sqltask",
        heading: "Regular visitors",
        task: "Show **student_id** and the number of different days they ordered on, for students with 2 or more days. Any row order.",
        hint: "Count `DISTINCT` dates in the step, then filter.",
        answer: "WITH visits AS (\n  SELECT student_id, COUNT(DISTINCT ordered_on) AS days\n  FROM orders\n  GROUP BY student_id\n)\nSELECT student_id, days\nFROM visits\nWHERE days >= 2;",
      },
    ],
  },
  advanced: {
    intro: "Named steps make long queries readable, but a step can still lose people, repeat rows or average the wrong things.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same steps",
        intro: "For each step ask who is missing and whether any row appears twice.",
        same: [
          "Say what one row of the step stands for.",
          "Check the step's row count against that.",
          "Only then use it in the next step.",
        ],
        decide: ["One row is", "Who can go missing", "Cure"],
        rows: [
          { question: "Average spending per student, including non buyers", picks: ["a student and a total", "students with no orders", "left join from students and use 0"] },
          { question: "Each student's favourite item by units", picks: ["a student, an item and units", "nobody, but two items can tie", "keep all equal to that student's maximum"] },
          { question: "Longest run of ordering days", picks: ["one date, once", "dates repeat in orders", "`DISTINCT` before joining dates"] },
        ],
      },
      {
        kind: "text",
        heading: "Who is in the average?",
        body: `Seven students have ordered, and their totals add to 525, an average of 75. Zoya has no orders. Include Zoya as 0 and the average over 8 becomes 65.625. Both are correct answers to different questions. Read which one is asked.`,
      },
      {
        kind: "sql",
        heading: "Two averages",
        intro: "The same totals, with and without the student who never ordered.",
        query: "WITH spending AS (\n  SELECT s.id, COALESCE(SUM(o.quantity * i.price), 0) AS total, COUNT(o.id) AS orders_made\n  FROM students AS s\n  LEFT JOIN orders AS o ON o.student_id = s.id\n  LEFT JOIN items AS i ON i.id = o.item_id\n  GROUP BY s.id\n)\nSELECT AVG(total) AS everyone,\n       AVG(CASE WHEN orders_made > 0 THEN total END) AS buyers_only\nFROM spending;",
        notes: [
          { part: "CASE without ELSE", text: "gives `NULL`, and `AVG` skips `NULL`." },
        ],
      },
      {
        kind: "text",
        heading: "Favourite with ties",
        body: `Step one: units for each student and item. Then keep the rows whose units equal the largest units **of that student**. The inner query reads the same step again with another short name. A student with two items level at the top gets two rows.`,
      },
      {
        kind: "sql",
        heading: "Favourite items",
        intro: "Look for a student who appears more than once.",
        query: "WITH units AS (\n  SELECT student_id, item_id, SUM(quantity) AS n\n  FROM orders\n  GROUP BY student_id, item_id\n)\nSELECT u.student_id, i.name, u.n\nFROM units AS u\nJOIN items AS i ON i.id = u.item_id\nWHERE u.n = (SELECT MAX(n) FROM units AS v WHERE v.student_id = u.student_id)\nORDER BY u.student_id, i.id;",
      },
      {
        kind: "text",
        heading: "A step that reads itself",
        body: "`WITH RECURSIVE` builds a step in rounds. The part before `UNION ALL` makes the first rows. The part after it reads the rows of the last round and makes the next ones. It stops when a round makes no rows. Here the first row is the boss at level 1. Each round finds the people who report to the last ones found. `VALUES` types in a small table, since the canteen has no managers.",
      },
      {
        kind: "sql",
        heading: "Down a chain of managers",
        intro: "Dev reports to Bina, who reports to Anu.",
        query: "WITH RECURSIVE staff(name, boss) AS (\n  VALUES ('Anu', NULL), ('Bina', 'Anu'), ('Chand', 'Anu'), ('Dev', 'Bina')\n),\nlevels(name, level) AS (\n  SELECT name, 1 FROM staff WHERE boss IS NULL\n  UNION ALL\n  SELECT staff.name, levels.level + 1\n  FROM levels JOIN staff ON staff.boss = levels.name\n)\nSELECT * FROM levels;",
      },
      {
        kind: "sql",
        heading: "One letter in each round",
        intro: "**Give each part of a hyphen word a capital.** `SUBSTR(word, 3, 1)` is the 1 letter at place 3, and `LENGTH` counts letters. `i` is how many are done, `done` is the new text so far.",
        query: "WITH RECURSIVE t(word) AS (VALUES ('masala-CHAI')),\nwalk(i, done) AS (\n  SELECT 0, ''\n  UNION ALL\n  SELECT i + 1, done || CASE\n    WHEN i = 0 OR SUBSTR(word, i, 1) = '-' THEN UPPER(SUBSTR(word, i + 1, 1))\n    ELSE LOWER(SUBSTR(word, i + 1, 1)) END\n  FROM walk CROSS JOIN t\n  WHERE i < LENGTH(word)\n)\nSELECT done FROM walk ORDER BY i DESC LIMIT 1;",
        notes: [
          { part: "CASE", text: "looks at the letter before. At the start, or after a hyphen, the next letter is a capital." },
          { part: "Many texts", text: "carry an id in every row, and at the end keep the rows where `i` equals the length." },
          { part: "MySQL", text: "joins text with `CONCAT`, and needs the first empty text written as `CAST('' AS CHAR(10000))`, or long results do not fit." },
        ],
      },
      {
        kind: "text",
        heading: "MySQL and PostgreSQL",
        body: `MySQL has \`WITH\` from version 8. PostgreSQL and SQLite have it too. A CTE is not saved: the next query cannot see it. A step is for reading ease, and does not promise faster running. All three also have \`WITH RECURSIVE\`.`,
      },
      {
        kind: "check",
        question: "A step is named orders, the same as a real table. In the final SELECT, what does FROM orders read?",
        options: ["The real table", "The step", "Both, stacked"],
        answer: 1,
        why: "Inside that query the step name hides the table. It confuses readers, so give steps their own names.",
      },
      {
        kind: "sqltask",
        heading: "Below the usual",
        task: "Including students with no orders as 0, show the **name** and **total** of each student who spent less than the average of all 8 students.",
        hint: "Build totals from `students` with left joins, then compare with `AVG` of that step.",
        answer: "WITH spending AS (\n  SELECT s.id, s.name, COALESCE(SUM(o.quantity * i.price), 0) AS total\n  FROM students AS s\n  LEFT JOIN orders AS o ON o.student_id = s.id\n  LEFT JOIN items AS i ON i.id = o.item_id\n  GROUP BY s.id, s.name\n)\nSELECT name, total\nFROM spending\nWHERE total < (SELECT AVG(total) FROM spending);",
      },
      {
        kind: "sqltask",
        heading: "Best seller of each kind",
        task: "For each kind of item, show the **kind**, **name** and units (total quantity) of the item that sold most. Keep ties. Items never sold do not count.",
        hint: "First units per item with its kind. Then compare each with the largest of its kind.",
        answer: "WITH sold AS (\n  SELECT i.kind, i.name, SUM(o.quantity) AS units\n  FROM orders AS o\n  JOIN items AS i ON i.id = o.item_id\n  GROUP BY i.id, i.kind, i.name\n)\nSELECT kind, name, units\nFROM sold AS a\nWHERE units = (SELECT MAX(units) FROM sold AS b WHERE b.kind = a.kind);",
      },
    ],
  },
};
