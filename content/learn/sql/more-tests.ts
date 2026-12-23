import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "more-tests",
  title: "Tests with more than one part",
  summary: "Join tests with AND, OR and NOT, and test lists, ranges and spellings.",
  blocks: [
    {
      kind: "text",
      heading: "One test isn't enough",
      body: `The canteen has a free tea offer for first-year students from Hyderabad. That is two tests, and a student has to pass both.

Put **AND** between two tests to keep a row only when both are true. Put **OR** between them to keep a row when at least one is true, including when both are. Put **NOT** in front of a test to turn it around: true becomes false, and false becomes true.`,
    },
    {
      kind: "sql",
      heading: "Both, or either",
      intro: "Run it. Then change `AND` to `OR`, and see how many more students get through.",
      query: "SELECT name, city, year\nFROM students\nWHERE city = 'Hyderabad' AND year = 1;",
      notes: [
        { part: "AND", text: "needs both sides to be true." },
        { part: "Each side", text: "is a complete test. Write `year = 1 OR year = 2`, not `year = 1 OR 2`." },
      ],
    },
    {
      kind: "sql",
      heading: "Mixing AND with OR",
      intro: "You want first-year students from Pune or Hyderabad. Run this, then delete the brackets and run it again. Kabir, a third-year, slips in.",
      query: "SELECT name, city, year\nFROM students\nWHERE (city = 'Pune' OR city = 'Hyderabad')\n  AND year = 1;",
      notes: [
        { part: "Brackets", text: "are worked out first." },
        { part: "Without them", text: "AND is done before OR. The test then means: anyone from Pune, or a first-year from Hyderabad." },
      ],
    },
    {
      kind: "sql",
      heading: "A list and a range",
      intro: "**IN** asks whether a value is one of a list. **BETWEEN** asks whether it lies in a range. Change 15 to 16 and watch Samosa drop out.",
      query: "SELECT name, kind, price\nFROM items\nWHERE kind IN ('drink', 'snack')\n  AND price BETWEEN 15 AND 40;",
      notes: [
        { part: "IN ('drink', 'snack')", text: "is a short way to write `kind = 'drink' OR kind = 'snack'`." },
        { part: "BETWEEN 15 AND 40", text: "includes both 15 and 40. The smaller number goes first." },
        { part: "NOT", text: "works here too: `NOT IN` and `NOT BETWEEN` keep the other values." },
      ],
    },
    {
      kind: "sql",
      heading: "Matching part of a word",
      intro: "**LIKE** compares text with a pattern. In a pattern, `%` stands for any number of characters, even none. `_` stands for exactly one. Try `'%a'` (ends with a) and `'_a%'` (a is the second letter).",
      query: "SELECT name\nFROM students\nWHERE name LIKE 'A%';",
      notes: [
        { part: "'A%'", text: "means an A, then anything." },
        { part: "Capital letters", text: "SQLite (used here) and MySQL usually treat `'a%'` like `'A%'` in LIKE. PostgreSQL doesn't." },
      ],
    },
    {
      kind: "check",
      question: "Which test finds every item whose name contains the letters sa anywhere?",
      options: ["name LIKE 'sa%'", "name LIKE '%sa%'", "name = '%sa%'"],
      answer: 1,
      why: "A `%` on both sides allows anything before and after. `'sa%'` only matches names that start with sa. With `=`, the `%` signs are ordinary characters, so nothing matches.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Writing `city = 'Pune' OR 'Hyderabad'`. The second half isn't a test. Repeat the column, or use IN.",
        "Using AND for one column with two values: `city = 'Pune' AND city = 'Hyderabad'`. One city can't be both, so nothing comes back.",
        "Leaving out brackets when AND and OR are in the same WHERE.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps every time",
      intro: "A longer question is several small tests. Write each one, then join them.",
      same: ["Cut the question into small tests, one column each.", "Join them with `AND` or `OR`.", "Put brackets around the part with `OR` if there is also an `AND`."],
      decide: ["The small tests", "How to join them"],
      rows: [
        { question: "Which meals cost more than 60 rupees?", picks: ["kind is meal; price is over 60", "both: `AND`"] },
        { question: "Who is from Chennai or Lucknow?", picks: ["city is Chennai; city is Lucknow", "either: `OR`, or a list with `IN`"] },
        { question: "Which first or second years are from Hyderabad?", picks: ["year is 1 or 2; city is Hyderabad", "the years first, then `AND` the city"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Cheap bites",
      task: "Show the **name** and **price**, in that order, of items that are a drink or a snack **and** cost less than 30 rupees.",
      hint: "`IN` handles the two kinds. Join it to the price test with AND.",
      answer: "SELECT name, price\nFROM items\nWHERE kind IN ('drink', 'snack') AND price < 30;",
    },
    {
      kind: "sqltask",
      heading: "Seniors from elsewhere",
      task: "Show the **name** and **year**, in that order, of students who are in year 2 or 3 **and** are not from Hyderabad. Not equal is written `<>`.",
      hint: "Two tests joined by AND: one on year, one on city.",
      answer: "SELECT name, year\nFROM students\nWHERE year IN (2, 3) AND city <> 'Hyderabad';",
    },
  ],
  practice: [
    { title: "Recyclable and Low Fat Products", href: "https://leetcode.com/problems/recyclable-and-low-fat-products/", note: "Two tests that must both be true." },
    { title: "Big Countries", href: "https://leetcode.com/problems/big-countries/", note: "Two tests where either one is enough." },
  ],
};
