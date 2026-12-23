import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "with",
  title: "WITH: giving a step a name",
  summary: "Break a long query into named steps you can read from top to bottom.",
  blocks: [
    {
      kind: "text",
      heading: "Working on scrap paper",
      body: `Who has spent more than the average student who orders? Doing it by hand, you'd first write a small list: each student and their total. Then you'd find the average of that list, and tick the names above it.

\`WITH\` lets you write the small list first, give it a name, and then use the name as if it were a table. People also call this a **CTE**, short for common table expression. Interviewers use that name.`,
    },
    {
      kind: "sql",
      heading: "One named step",
      intro: "`spending` is the small list. Run it, then change `total > 100` to `total < 50`.",
      query: "WITH spending AS (\n  SELECT o.student_id, SUM(o.quantity * i.price) AS total\n  FROM orders AS o\n  JOIN items AS i ON i.id = o.item_id\n  GROUP BY o.student_id\n)\nSELECT student_id, total\nFROM spending\nWHERE total > 100\nORDER BY total DESC;",
      notes: [
        { part: "WITH spending AS ( ... )", text: "names the query in brackets." },
        { part: "The last SELECT", text: "reads from `spending` like any table. You can filter it, sort it or join it." },
        { part: "Only this query", text: "knows the name. Nothing is saved in the database." },
      ],
    },
    {
      kind: "cells",
      caption: "From totals to the answer",
      cells: ["115", "110", "10", "100", "80", "100", "10"],
      cellLabels: ["Asha", "Ravi", "Meera", "Kabir", "Arjun", "Divya", "Imran"],
      readouts: ["Step", "Result"],
      steps: [
        { values: ["spending", "7 totals"], note: "Step one builds one total for each student who has ordered." },
        { lit: [4], values: ["spending", "7 totals"], note: "Arjun's total is 3 coffees and 2 teas: 80. Zoya has no orders, so has no line." },
        { lit: [0, 1, 2, 3, 4, 5, 6], values: ["average", "75"], note: "Add the seven totals to get 525, then divide by 7. The average is 75." },
        { done: [2, 6], lit: [0, 1, 3, 4, 5], values: ["above 75", "5 students"], note: "Five totals are above 75. Meera and Imran drop out." },
      ],
    },
    {
      kind: "sql",
      heading: "Using the step twice",
      intro: "The name can be used more than once: here to list totals, and to find their average. Change `>` to `<`.",
      query: "WITH spending AS (\n  SELECT o.student_id, SUM(o.quantity * i.price) AS total\n  FROM orders AS o\n  JOIN items AS i ON i.id = o.item_id\n  GROUP BY o.student_id\n)\nSELECT s.name, sp.total\nFROM spending AS sp\nJOIN students AS s ON s.id = sp.student_id\nWHERE sp.total > (SELECT AVG(total) FROM spending)\nORDER BY sp.total DESC, s.name;",
    },
    {
      kind: "sql",
      heading: "Two steps",
      intro: "Write `WITH` once and put a comma between steps. A later step can read an earlier one.",
      query: "WITH sold AS (\n  SELECT item_id, SUM(quantity) AS units\n  FROM orders\n  GROUP BY item_id\n),\npopular AS (\n  SELECT item_id, units\n  FROM sold\n  WHERE units >= 3\n)\nSELECT i.name, p.units\nFROM popular AS p\nJOIN items AS i ON i.id = p.item_id\nORDER BY p.units DESC, i.name;",
      notes: [
        { part: "MySQL", text: "needs version 8 or later for `WITH`. PostgreSQL and SQLite have it too." },
      ],
    },
    {
      kind: "check",
      question: "A query starts with WITH spending AS (...). You run a second query afterwards that says SELECT * FROM spending. What happens?",
      options: ["It shows the same totals", "It fails: there is no table called spending", "It shows an empty table"],
      answer: 1,
      why: "The name lives only inside the query that has the `WITH`. It isn't a table in the database, so the second query can't find it.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "A semicolon after the closing bracket. `WITH` and the `SELECT` that follows are one query.",
        "Writing `WITH` again for the second step. Use a comma.",
        "A comma after the last step, just before the final `SELECT`.",
        "Leaving a sum without a name. Write `SUM(...) AS total`, or the next step has nothing clear to call it.",
      ],
    },
    {
      kind: "recipe",
      heading: "The pattern",
      intro: "When the answer needs a list you do not have yet, build the list first.",
      same: [
        "Say in words what one line of the small list is.",
        "Write that query and give it a name with `WITH`.",
        "Ask your question of the named list.",
      ],
      decide: ["One line of the list", "Question to ask it"],
      rows: [
        { question: "Which students spent over 100 rupees?", picks: ["one student and their total", "is the total above 100?"] },
        { question: "Which items sold 3 or more units?", picks: ["one item and its units", "are the units 3 or more?"] },
        { question: "Who ordered the most times?", picks: ["one student and their count", "is it the largest count?"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Use `WITH` to count each student's orders. Then show the **student_id** and the count, in that order, only for students with 2 or more orders. Any row order is fine.",
      hint: "In the step, group `orders` by `student_id` and name `COUNT(*)`. Filter that name in the last SELECT.",
      answer: "WITH counts AS (\n  SELECT student_id, COUNT(*) AS times\n  FROM orders\n  GROUP BY student_id\n)\nSELECT student_id, times\nFROM counts\nWHERE times >= 2;",
    },
    {
      kind: "sqltask",
      heading: "The top spender",
      task: "Show the **name** and **total** rupees spent (quantity times price) of the student who spent the most. Include everyone who ties.",
      hint: "Build totals in a step. Then keep the rows whose total equals `(SELECT MAX(total) FROM ...)`, and join `students` for the name.",
      answer: "WITH spending AS (\n  SELECT o.student_id, SUM(o.quantity * i.price) AS total\n  FROM orders AS o\n  JOIN items AS i ON i.id = o.item_id\n  GROUP BY o.student_id\n)\nSELECT s.name, sp.total\nFROM spending AS sp\nJOIN students AS s ON s.id = sp.student_id\nWHERE sp.total = (SELECT MAX(total) FROM spending);",
    },
  ],
  practice: [
    { title: "Department Highest Salary", href: "https://leetcode.com/problems/department-highest-salary/", note: "Solve it again with the highest salaries as a named step." },
    { title: "Managers with at Least 5 Direct Reports", href: "https://leetcode.com/problems/managers-with-at-least-5-direct-reports/", note: "Practises naming the counts first, then joining to get names." },
  ],
};
