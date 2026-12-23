import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Chain lookups, compare rows of one table with each other, and build every combination of two lists.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A join puts two rows side by side so you can use both. The two rows may come from the same table.",
        same: [
          "Decide what one line of the answer is made of.",
          "Take one copy of a table for each row that line needs, each with a short name.",
          "Write in `ON` what makes those rows belong together.",
        ],
        decide: ["One line holds", "They belong together when", "Then keep"],
        rows: [
          { question: "Who ordered again two days later?", picks: ["two orders", "same student, two days apart", "the student's name"] },
          { question: "How much money came from each city?", picks: ["an order, its student and its item", "the ids match", "totals per city"] },
          { question: "Which items cost more than another of their kind?", picks: ["two items", "same kind", "those where the first price is higher"] },
          { question: "How many times did each student order each drink, even 0?", picks: ["a student and a drink", "always: every pair", "a count of matching orders"] },
        ],
      },
      {
        kind: "text",
        heading: "First row: two days later",
        body: `A **self join** uses one table twice. Call the copies \`a\` and \`b\`. Read \`a\` as the earlier order and \`b\` as the later one.

They belong together when the student is the same and the date of \`b\` is the date of \`a\` plus two days. In SQLite, \`date(x, '+2 day')\` gives the day two after \`x\`.`,
      },
      {
        kind: "sql",
        heading: "Back two days later",
        intro: "Run it. Then change `+2 day` to `+1 day`: nobody came back the very next day.",
        query: "SELECT s.name, a.ordered_on AS first_day, b.ordered_on AS later_day\nFROM orders AS a\nJOIN orders AS b ON b.student_id = a.student_id\n  AND b.ordered_on = date(a.ordered_on, '+2 day')\nJOIN students AS s ON s.id = a.student_id;",
      },
      {
        kind: "text",
        heading: "Why it works, and every combination",
        body: `The join tries each row of \`a\` against each row of \`b\` and keeps the pairs that pass \`ON\`. Once a pair is one wide row, comparing two rows is an ordinary test on two columns.

**Last row: every pair.** A **cross join** has no \`ON\` rule. Each row of the first table meets each row of the second. 8 students and 2 drinks make 16 lines. Then left join \`orders\` to those lines and count. Lines with no order show 0.`,
      },
      {
        kind: "sql",
        heading: "Students and drinks",
        intro: "Every pair is listed. Find one with 0.",
        query: "SELECT s.name, i.name AS drink, COUNT(o.id) AS times\nFROM students AS s\nCROSS JOIN items AS i\nLEFT JOIN orders AS o ON o.student_id = s.id AND o.item_id = i.id\nWHERE i.kind = 'drink'\nGROUP BY s.id, s.name, i.id, i.name\nORDER BY s.id, i.id;",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What does one line of the answer describe?",
          "Does it compare two rows of the same table? Then use two copies.",
          "Must every combination appear? Cross join the two lists, then left join the facts.",
          "What makes the rows belong together? That is your `ON`.",
          "Which copy does each shown column come from?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Mixing up which copy is earlier or bigger. Name them in your head before you write the test.",
          "Forgetting `ON`. Some databases then pair everything with everything.",
          "Grouping by name when two people can share one. Group by id too.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Money per city",
        task: "Show each **city** and the total rupees (quantity times price) ordered by its students. Leave out students with no city. Any row order.",
        hint: "Three tables, then `WHERE` for the city and `GROUP BY` city.",
        answer: "SELECT s.city, SUM(o.quantity * i.price)\nFROM orders AS o\nJOIN students AS s ON s.id = o.student_id\nJOIN items AS i ON i.id = o.item_id\nWHERE s.city IS NOT NULL\nGROUP BY s.city;",
      },
      {
        kind: "sqltask",
        heading: "Cheaper neighbour",
        task: "Show pairs of items of the same **kind** where the first is cheaper than the second. Columns: cheaper name, dearer name. Any row order.",
        hint: "Two copies of `items`. The price test replaces the id test.",
        answer: "SELECT a.name, b.name\nFROM items AS a\nJOIN items AS b ON b.kind = a.kind AND a.price < b.price;",
      },
    ],
  },
  advanced: {
    intro: "Self joins and long chains can repeat rows, lose rows or pair them wrongly without any error message.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same steps",
        intro: "Before showing the result, ask why a pair could appear twice or never.",
        same: [
          "Take one copy of a table for each row you need.",
          "Write the matching rule in `ON`.",
          "Count how many matching rows one pair can have.",
        ],
        decide: ["One line holds", "Can repeat because", "Cure"],
        rows: [
          { question: "Which pairs of students ordered the same item?", picks: ["two students", "they share several items or orders", "`DISTINCT`"] },
          { question: "Which student has no one from the same city?", picks: ["a student and maybe a neighbour", "it cannot: we keep the empty ones", "left self join, test `b.id IS NULL`"] },
          { question: "Which day sold more units than the day before?", picks: ["two days", "a day has many orders", "add up per day before joining"] },
        ],
      },
      {
        kind: "text",
        heading: "Repeats",
        body: `Who ordered the same thing as someone else? Join \`orders\` to \`orders\` on \`item_id\`. A pair appears once for **every** pair of matching orders. \`DISTINCT\` removes lines that are identical in all shown columns, so show the ids or names of the two people and nothing else that differs.`,
      },
      {
        kind: "sql",
        heading: "With and without repeats",
        intro: "Run it, then add `DISTINCT` after `SELECT`.",
        query: "SELECT a.student_id, b.student_id\nFROM orders AS a\nJOIN orders AS b ON b.item_id = a.item_id AND a.student_id < b.student_id\nORDER BY a.student_id, b.student_id;",
      },
      {
        kind: "text",
        heading: "Add up first, compare second",
        body: `To compare days, you need one row per day. \`orders\` has several. A query in brackets after \`FROM\` or \`JOIN\` can be used like a table, so build the daily totals there, then join the totals to themselves.

The first day has no day before it and drops out of a plain join. A missing date in the middle also gives no pair, which is right if the question says "the day before".`,
      },
      {
        kind: "sql",
        heading: "Better than yesterday",
        intro: "3 August sold 4 units, 4 August 5, 5 August 5.",
        query: "SELECT t.day\nFROM (SELECT ordered_on AS day, SUM(quantity) AS units FROM orders GROUP BY ordered_on) AS t\nJOIN (SELECT ordered_on AS day, SUM(quantity) AS units FROM orders GROUP BY ordered_on) AS y\n  ON y.day = date(t.day, '-1 day')\nWHERE t.units > y.units\nORDER BY t.day;",
      },
      {
        kind: "text",
        heading: "MySQL and PostgreSQL",
        body: `Dates differ. MySQL writes \`DATE_SUB(day, INTERVAL 1 DAY)\`, or tests \`DATEDIFF(today, yesterday) = 1\`. PostgreSQL lets you write \`day - 1\` on a date column. Taking 1 from the day number is wrong across months, so use the date tools.`,
      },
      {
        kind: "check",
        question: "Meera has no city. In a left self join on city, what does Meera's row show on the other side?",
        options: ["Every student without a city", "NULL", "Meera again"],
        answer: 1,
        why: "`NULL = NULL` is not true, so Meera matches nobody, not even Meera. The left join keeps the row with empty columns.",
      },
      {
        kind: "sqltask",
        heading: "Alone in the city",
        task: "Show the **name** of each student who shares a city with no other student. A student with no city counts as alone. Any row order.",
        hint: "Left join `students` to itself, leave out the same id, and keep the empty matches.",
        answer: "SELECT a.name\nFROM students AS a\nLEFT JOIN students AS b ON b.city = a.city AND b.id <> a.id\nWHERE b.id IS NULL;",
      },
      {
        kind: "sqltask",
        heading: "Same taste",
        task: "Show every pair of students who ordered at least one same item, each pair once. Columns: name with the smaller id, then the other name. Any row order.",
        hint: "Two copies of `orders` for the matching, two of `students` for the names, then remove repeats.",
        answer: "SELECT DISTINCT s.name, t.name\nFROM orders AS a\nJOIN orders AS b ON b.item_id = a.item_id AND a.student_id < b.student_id\nJOIN students AS s ON s.id = a.student_id\nJOIN students AS t ON t.id = b.student_id;",
      },
    ],
  },
};
