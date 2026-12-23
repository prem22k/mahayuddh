import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "making-columns",
  title: "Making new columns",
  summary: "Work out new values from each row, name them, and label rows with CASE.",
  blocks: [
    {
      kind: "text",
      heading: "What would two cost?",
      body: `The person at the counter keeps being asked the price of two of something. The table only stores the price of one.

You don't need a new table. After SELECT you can write a sum using a column, and the database works it out for every row. You can use \`+\`, \`-\`, \`*\` (times) and \`/\` (divide). \`%\` gives what is left over after dividing, so \`7 % 2\` is 1.`,
    },
    {
      kind: "sql",
      heading: "A sum on every row",
      intro: "Run it, then change `* 2` to `+ 5`. **AS** gives the new column a name. Change `for_two` to a name of your own.",
      query: "SELECT name, price, price * 2 AS for_two\nFROM items;",
      notes: [
        { part: "price * 2", text: "is worked out once for each row. The stored prices don't change." },
        { part: "AS for_two", text: "names the column in the answer. Use one word, with `_` instead of spaces." },
      ],
    },
    {
      kind: "sql",
      heading: "Dividing can surprise you",
      intro: "Four friends share the cost of one item. Compare the two answers for Tea.",
      query: "SELECT name, price / 4 AS share, price / 4.0 AS exact_share\nFROM items;",
      notes: [
        { part: "price / 4", text: "divides a whole number by a whole number. SQLite and PostgreSQL throw away the part after the point. MySQL keeps it." },
        { part: "price / 4.0", text: "keeps the part after the point in all three." },
        { part: "Joining text", text: "is different too. SQLite and PostgreSQL use `name || city`. In MySQL, write `CONCAT(name, city)`." },
      ],
    },
    {
      kind: "sql",
      heading: "If this, then that",
      intro: "**CASE** picks a value for each row. Change the 20 to 50 and see which labels move.",
      query: "SELECT name,\n  CASE\n    WHEN price <= 20 THEN 'cheap'\n    WHEN price <= 50 THEN 'medium'\n    ELSE 'costly'\n  END AS label\nFROM items;",
      notes: [
        { part: "WHEN ... THEN", text: "is a test and the value to give if it's true." },
        { part: "The first true WHEN", text: "wins. The ones below it are skipped, so Tea is cheap, not medium." },
        { part: "ELSE", text: "covers every row that no test caught. Without it, those rows get NULL." },
        { part: "END", text: "closes the CASE. The name goes after it." },
      ],
    },
    {
      kind: "check",
      question: "Coffee costs 20. A CASE says WHEN price < 50 THEN 'medium' first, then WHEN price < 30 THEN 'cheap'. What is Coffee's label?",
      options: ["cheap", "medium", "Both labels, in two rows"],
      answer: 1,
      why: "CASE stops at the first true test. 20 is less than 50, so it never reaches the second one. Put the narrowest test first.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Forgetting END.",
        "Using the new name in WHERE, like `WHERE for_two > 50`. It runs here, but MySQL and PostgreSQL reject it. Write `WHERE price * 2 > 50`. ORDER BY can use the name.",
        "Doing sums with NULL. Anything plus NULL is NULL. Use COALESCE first if you want a number.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps every time",
      intro: "A new column is worked out from the row you are on.",
      same: ["Write the columns you already have.", "Add a sum or a `CASE` for the new value.", "Name it with `AS`."],
      decide: ["What it is made from", "Sum or CASE", "Name"],
      rows: [
        { question: "The price of three of each item", picks: ["`price`", "sum: price times 3", "`for_three`"] },
        { question: "Mark each order as big (2 or more) or small", picks: ["`quantity`", "`CASE`", "`size`"] },
        { question: "Each student's years left in a 4 year course", picks: ["`year`", "sum: 4 minus year", "`years_left`"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "New prices",
      task: "Every price goes up by 5 rupees. Show each item's **name** and then its new price, naming that column `new_price`.",
      hint: "Add 5 to price, then use AS.",
      answer: "SELECT name, price + 5 AS new_price\nFROM items;",
    },
    {
      kind: "sqltask",
      heading: "Juniors and seniors",
      task: "Show each student's **name** and then a column called `level`. It should say `junior` for year 1 and `senior` for every other year.",
      hint: "One WHEN and one ELSE. Finish with END.",
      answer: "SELECT name,\n  CASE WHEN year = 1 THEN 'junior' ELSE 'senior' END AS level\nFROM students;",
    },
  ],
  practice: [
    { title: "Article Views I", href: "https://leetcode.com/problems/article-views-i/", note: "Compare two columns, remove repeats, rename with AS and sort." },
    { title: "Not Boring Movies", href: "https://leetcode.com/problems/not-boring-movies/", note: "Use `%` to find odd numbers, join two tests and sort." },
  ],
};
