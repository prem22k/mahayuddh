import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Use one query's answer inside another: a value, a list, a yes or no, or a whole table.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **subquery** is a query in brackets inside another query. Choose it by what the inner question gives back.",
        same: [
          "Ask what you would need to know first.",
          "Write that as its own query and check its answer.",
          "Put it in brackets and connect it with a test that fits its shape.",
        ],
        decide: ["Inner answer", "Shape", "Connect with"],
        rows: [
          { question: "What is the second highest price?", picks: ["the highest price", "one value", "`price <` it, then take `MAX`"] },
          { question: "Who has ordered every drink?", picks: ["how many drinks exist", "one value", "`HAVING COUNT(DISTINCT ...) =` it"] },
          { question: "Which orders are each student's first day?", picks: ["each student's earliest date", "a list of pairs", "`(student_id, ordered_on) IN` it"] },
          { question: "Which items cost the most within their kind?", picks: ["the top price of this item's kind", "one value per outer row", "`price =` it"] },
        ],
      },
      {
        kind: "text",
        heading: "First row: second highest",
        body: `The second highest price is the highest of the prices below the top one. The inner query finds the top, 80. The outer query ignores anything not below 80 and takes \`MAX\` again, which gives 50.

This handles ties: if two items cost 80, both are left out. And if there is no second price, \`MAX\` of nothing returns one row holding \`NULL\`, which is what interview questions usually ask for.`,
      },
      {
        kind: "sql",
        heading: "Second highest price",
        intro: "Then try `MIN` in both places for the second lowest, and flip `<` to `>`.",
        query: "SELECT MAX(price) AS second_price\nFROM items\nWHERE price < (SELECT MAX(price) FROM items);",
      },
      {
        kind: "text",
        heading: "Second row: every drink",
        body: `"Every" can be turned into counting. Keep only drink orders, group by student, count the **different** drinks, and keep students whose count equals the number of drinks on the menu. Only student 6 has had both Tea and Coffee.`,
      },
      {
        kind: "sql",
        heading: "Ordered every drink",
        intro: "Change `'drink'` to `'meal'` in both places.",
        query: "SELECT o.student_id\nFROM orders AS o\nJOIN items AS i ON i.id = o.item_id\nWHERE i.kind = 'drink'\nGROUP BY o.student_id\nHAVING COUNT(DISTINCT i.id) = (SELECT COUNT(*) FROM items WHERE kind = 'drink');",
      },
      {
        kind: "text",
        heading: "Why it works",
        body: `An inner query that names no outer column is worked out on its own, and its answer is reused. One that names an outer column, such as \`j.kind = i.kind\`, is called **correlated**: think of it as running once for each outer row.

A list of pairs works too: \`(a, b) IN (SELECT x, y ...)\` is true when both values match the same inner row.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Is there a number or list you must know before testing a row?",
          "Does it depend on the row being tested? If so, mention the outer row inside.",
          "One value: use `=`, `<` or `>`. Many: use `IN`. Only whether anything exists: use `EXISTS`.",
          "What should happen if the inner query finds nothing?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Taking `MAX` of each column separately and expecting them to come from one row.",
          "Comparing with `=` against many rows.",
          "Using the same short name inside and outside, so the inner test compares a row with itself.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Top of each kind",
        task: "For each kind of item, show the **name** and **price** of the most expensive one. Keep ties. Any row order.",
        hint: "Compare each item's price with the top price of its own kind.",
        answer: "SELECT i.name, i.price\nFROM items AS i\nWHERE i.price = (SELECT MAX(j.price) FROM items AS j WHERE j.kind = i.kind);",
      },
      {
        kind: "sqltask",
        heading: "First day orders",
        task: "Show the **id** of every order made on that student's first ordering day. Any row order.",
        hint: "Build the list of each student and their smallest date, then match both columns.",
        answer: "SELECT id\nFROM orders\nWHERE (student_id, ordered_on) IN (SELECT student_id, MIN(ordered_on) FROM orders GROUP BY student_id);",
      },
    ],
  },
  advanced: {
    intro: "Subqueries fail quietly around NULL, empty answers and ties. Know each case before an interviewer asks.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same steps",
        intro: "Add one check: what happens with `NULL`, nothing, or a tie?",
        same: [
          "Name what you need first.",
          "Write and run the inner query alone.",
          "Test its result for `NULL`, emptiness and ties.",
        ],
        decide: ["Inner answer", "Danger", "Safe form"],
        rows: [
          { question: "Which cities have no first year student?", picks: ["cities of first years", "Meera's city is `NULL`", "filter `NULL` inside, or `NOT EXISTS`"] },
          { question: "What is the third highest price?", picks: ["how many different prices are higher", "tied prices", "count `DISTINCT` prices above = 2"] },
          { question: "Which students ordered on only one day?", picks: ["days per student", "two orders on one day", "count `DISTINCT` dates"] },
        ],
      },
      {
        kind: "text",
        heading: "The NOT IN trap",
        body: `\`x NOT IN (a, NULL)\` asks whether \`x\` differs from \`a\` **and** from an unknown value. SQL cannot say yes to the second, so no row passes.`,
      },
      {
        kind: "sql",
        heading: "An empty answer",
        intro: "No rows come out. Add `AND city IS NOT NULL` inside the brackets and Lucknow and Chennai appear.",
        query: "SELECT DISTINCT city\nFROM students\nWHERE city NOT IN (SELECT city FROM students WHERE year = 1);",
      },
      {
        kind: "text",
        heading: "Nth highest",
        body: `For the Nth highest **different** value, a price qualifies when exactly N minus 1 different prices are above it. The inner query counts them for each outer row.

The other way is \`SELECT DISTINCT price ... ORDER BY price DESC LIMIT 1 OFFSET 2\`, which skips two rows and takes one. It returns **no row** when there is no third price. Wrap it in brackets as a column, \`SELECT (...) AS third\`, to get one row holding \`NULL\`.`,
      },
      {
        kind: "sql",
        heading: "Third highest price",
        intro: "Change 2 to 0 for the highest, or to 9 to see an empty answer.",
        query: "SELECT DISTINCT i.price\nFROM items AS i\nWHERE (SELECT COUNT(DISTINCT j.price) FROM items AS j WHERE j.price > i.price) = 2;",
      },
      {
        kind: "text",
        heading: "MySQL and PostgreSQL",
        body: `Both stop with an error when an \`=\` subquery returns two rows. SQLite uses the first one, so a mistake can pass on this page. Both accept \`(a, b) IN (...)\`. MySQL will not delete or update a table while a subquery reads that same table. You wrap the inner query once more: \`IN (SELECT id FROM (SELECT ...) AS t)\`.`,
      },
      {
        kind: "check",
        question: "No order has quantity above 10. What does SELECT (SELECT MAX(id) FROM orders WHERE quantity > 10) AS x return?",
        options: ["No rows", "One row holding NULL", "An error"],
        answer: 1,
        why: "`MAX` of nothing is `NULL`, and a `SELECT` without `FROM` always gives one row.",
      },
      {
        kind: "sqltask",
        heading: "One day only",
        task: "Show the **name** of every student whose orders all fall on a single date. Any row order.",
        hint: "Count the different dates per student in an inner query or in `HAVING`.",
        answer: "SELECT name\nFROM students\nWHERE id IN (SELECT student_id FROM orders GROUP BY student_id HAVING COUNT(DISTINCT ordered_on) = 1);",
      },
      {
        kind: "sqltask",
        heading: "Cities without first years",
        task: "Show each **city** that has students but no first year student. One column, no repeats.",
        hint: "Make sure the inner list holds no `NULL`, or use `NOT EXISTS`.",
        answer: "SELECT DISTINCT city\nFROM students\nWHERE city IS NOT NULL\n  AND city NOT IN (SELECT city FROM students WHERE year = 1 AND city IS NOT NULL);",
      },
    ],
  },
};
