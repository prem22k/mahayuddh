import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "inner-join",
  title: "JOIN: putting two tables side by side",
  summary: "Get names instead of id numbers by matching rows from two tables.",
  blocks: [
    {
      kind: "text",
      heading: "A slip nobody can read",
      body: `The cook wants to call out who each order is for. The \`orders\` table only says "student 1", "student 2". The names are in \`students\`.

By hand, you'd take the first order, read its \`student_id\`, find that number in \`students\`, and write the name next to the order. Then you'd do the same for the next order, one row at a time. That lookup is called a **join**.`,
    },
    {
      kind: "cells",
      caption: "Names beside orders",
      cols: 3,
      cells: ["1", "1", "?", "2", "2", "?", "3", "1", "?", "4", "4", "?", "5", "3", "?"],
      readouts: ["student_id", "Found name"],
      steps: [
        { values: ["?", "?"], note: "The first five orders. Each line is: order id, student_id, and an empty box for the name." },
        { cells: ["1", "1", "Asha", "2", "2", "?", "3", "1", "?", "4", "4", "?", "5", "3", "?"], lit: [1, 2], values: ["1", "Asha"], note: "Order 1 has student_id 1. In students, id 1 is Asha." },
        { cells: ["1", "1", "Asha", "2", "2", "Ravi", "3", "1", "?", "4", "4", "?", "5", "3", "?"], lit: [4, 5], values: ["2", "Ravi"], note: "Order 2 has student_id 2. That's Ravi." },
        { cells: ["1", "1", "Asha", "2", "2", "Ravi", "3", "1", "Asha", "4", "4", "?", "5", "3", "?"], lit: [7, 8], values: ["1", "Asha"], note: "Order 3 is student 1 again. Asha's name appears a second time, once for each of her orders." },
        { cells: ["1", "1", "Asha", "2", "2", "Ravi", "3", "1", "Asha", "4", "4", "Kabir", "5", "3", "?"], lit: [10, 11], values: ["4", "Kabir"], note: "Order 4 has student_id 4. That's Kabir." },
        { cells: ["1", "1", "Asha", "2", "2", "Ravi", "3", "1", "Asha", "4", "4", "Kabir", "5", "3", "Meera"], lit: [13, 14], values: ["3", "Meera"], note: "Order 5 has student_id 3. That's Meera." },
      ],
    },
    {
      kind: "sql",
      heading: "The same lookup in SQL",
      intro: "Run it. Then change `orders.quantity` to `students.city`.",
      query: "SELECT orders.id, students.name, orders.quantity\nFROM orders\nJOIN students ON students.id = orders.student_id\nORDER BY orders.id;",
      notes: [
        { part: "JOIN students", text: "brings in the second table." },
        { part: "ON", text: "gives the matching rule: the student's `id` must equal the order's `student_id`." },
        { part: "students.name", text: "means the `name` column of `students`. The dot says which table you mean, which matters when two tables both have an `id`." },
        { part: "ORDER BY", text: "is needed if you want a fixed order. A join promises none." },
      ],
    },
    {
      kind: "sql",
      heading: "Shorter table names",
      intro: "`AS` gave a column a new name. It can give a table one too, for this query only. Add `WHERE i.kind = 'meal'` above the ORDER BY line.",
      query: "SELECT o.id, i.name, o.quantity, i.price * o.quantity AS cost\nFROM orders AS o\nJOIN items AS i ON i.id = o.item_id\nORDER BY o.id;",
    },
    {
      kind: "text",
      heading: "Only matches come out",
      body: `A plain \`JOIN\` is also written \`INNER JOIN\`. Both mean the same. A row appears in the answer only when the rule finds a partner for it.

Zoya has no orders, so no order row ever points at her and she's missing from the answer. Brownie is missing from the second query for the same reason. The next lesson shows how to keep them.`,
    },
    {
      kind: "check",
      question: "orders has 12 rows and students has 8. Every order points at a real student. How many rows does joining them on student_id give?",
      options: ["8", "12", "96"],
      answer: 1,
      why: "Each order finds exactly one student, so there is one row per order: 12. It isn't one per student, and 96 is what you'd get by pairing every row with every row.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Matching the wrong columns, like `students.id = orders.id`. It runs without any error and gives wrong names.",
        "Writing `name` alone when both joined tables have a `name`, as `students` and `items` do. The database stops and says the column is ambiguous: it can't tell which one you mean.",
        "Leaving out `ON`. Some databases refuse. Others pair every row with every row.",
        "Giving a table a short name and then using the long one. After `orders AS o`, write `o.id`.",
      ],
    },
    {"kind": "recipe", "heading": "The pattern", "same": ["Start from the table that has the rows you want.", "Join the table that has the missing detail.", "Say how rows match, after ON.", "Choose the columns."], "decide": ["Join", "ON"], "rows": [{"question": "Who placed each order?", "picks": ["students", "students.id = orders.student_id"]}, {"question": "What was each order for?", "picks": ["items", "items.id = orders.item_id"]}, {"question": "Which city did each order come from?", "picks": ["students", "students.id = orders.student_id"]}]},
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "For every order, show the student's **name**, then the order's **quantity**, then its **ordered_on** date. Any row order is fine.",
      hint: "Join `orders` to `students`. The rule is the same as in the first query.",
      answer: "SELECT students.name, orders.quantity, orders.ordered_on\nFROM orders\nJOIN students ON students.id = orders.student_id;",
    },
    {
      kind: "sqltask",
      heading: "One more",
      task: "Show the item's **name** and the order's **quantity** for every order of a drink, in that order of columns. Any row order is fine.",
      hint: "Join `orders` to `items`, then add WHERE with a test on `kind`.",
      answer: "SELECT i.name, o.quantity\nFROM orders AS o\nJOIN items AS i ON i.id = o.item_id\nWHERE i.kind = 'drink';",
    },
  ],
  practice: [
    { title: "Product Sales Analysis I", href: "https://leetcode.com/problems/product-sales-analysis-i/", note: "Practises one join to show a name in place of an id." },
  ],
};
