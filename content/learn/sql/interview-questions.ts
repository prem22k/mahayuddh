import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "interview-questions",
  title: "Interview questions",
  summary: "Work through a typical question, its traps included, then practise ten.",
  blocks: [
    {
      kind: "text",
      heading: "The second highest price",
      body: `A very common question: **find the second highest price on the menu**. Before writing anything, ask two things out loud.

If two items share a price, is that one place or two? Usually one: you want the second highest **price**, not the second item. And if there is no second price, what should come back? Usually a single NULL.

Then build it in steps. First the highest price. Then the highest price **below that one**. A query inside a query does both in one go.

After writing it, test it on the awkward cases yourself. Interviewers like to see that more than a fast first answer.`,
    },
    {
      kind: "sql",
      heading: "Step by step",
      intro: "First run only `SELECT MAX(price) FROM items;` and see 80. Then run the whole query.",
      query: "SELECT MAX(price) AS second_price\nFROM items\nWHERE price < (SELECT MAX(price) FROM items);",
      notes: [
        { part: "The inner query", text: "finds the top price, 80." },
        { part: "WHERE price <", text: "throws away every item at that price." },
        { part: "The outer MAX", text: "takes the highest of what's left." },
      ],
    },
    {
      kind: "sql",
      heading: "Test a tie",
      intro: "The first line here adds a second item that costs 80. The answer is still 50, because `<` removes both.",
      query: "INSERT INTO items VALUES (7, 'Biryani', 'meal', 80);\nSELECT MAX(price) AS second_price\nFROM items\nWHERE price < (SELECT MAX(price) FROM items);",
    },
    {
      kind: "sql",
      heading: "Test a missing second place",
      intro: "Make every item cost 80, so there is no second price. MAX of no rows is NULL, which is what you want.",
      query: "UPDATE items SET price = 80;\nSELECT MAX(price) AS second_price\nFROM items\nWHERE price < (SELECT MAX(price) FROM items);",
    },
    {
      kind: "sql",
      heading: "The version that does third, fourth, any",
      intro: "DENSE_RANK gives tied prices one place and skips no numbers. Change `place = 2` to `place = 3`.",
      query: "WITH ranked AS (\n  SELECT price, DENSE_RANK() OVER (ORDER BY price DESC) AS place\n  FROM items\n)\nSELECT MAX(price) AS second_price\nFROM ranked\nWHERE place = 2;",
      notes: [
        { part: "MAX here", text: "folds tied rows into one, and gives NULL when no row has place 2." },
      ],
    },
    {
      kind: "check",
      question: "Why is ORDER BY price DESC LIMIT 1 OFFSET 1 (skip one row, take one) a risky answer?",
      options: ["It can't sort numbers", "With two items at the top price, it returns the top price again", "It returns two rows"],
      answer: 1,
      why: "It skips one row, not one price. It also returns no row at all, instead of NULL, when there is only one item.",
    },
    {
      kind: "list",
      heading: "In the interview",
      items: [
        "Say which columns and rows the answer should have before you type.",
        "Ask about ties, NULLs and empty results.",
        "Build one step, check it, then wrap the next around it.",
        "Match the column name the question asks for, with AS.",
        "The practice below goes from easiest to hardest.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps for any interview question",
      intro: "The same four moves work on very different questions.",
      same: ["Say what the answer's rows and columns should be.", "Ask about ties, NULLs and no result.", "Build the inner step and run it alone.", "Wrap the next step around it, then test the awkward case."],
      decide: ["One row per", "Inner step", "Awkward case"],
      rows: [
        { question: "Second highest price", picks: ["just one row", "the highest price", "no second price"] },
        { question: "Students who never ordered", picks: ["such student", "the ids that appear in orders", "a NULL in that list"] },
        { question: "Most expensive item of each kind", picks: ["item that wins", "the highest price of each kind", "two items tie"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Find the second **lowest** price on the menu. Show one column, the price.",
      hint: "Turn the two-step query around: MIN, and `>`.",
      answer: "SELECT MIN(price) AS price\nFROM items\nWHERE price > (SELECT MIN(price) FROM items);",
    },
  ],
  practice: [
    { title: "Recyclable and Low Fat Products", href: "https://leetcode.com/problems/recyclable-and-low-fat-products/", note: "Uses the more tests lesson: two conditions with AND." },
    { title: "Find Customer Referee", href: "https://leetcode.com/problems/find-customer-referee/", note: "Uses the missing values lesson: NULL rows need IS NULL." },
    { title: "Combine Two Tables", href: "https://leetcode.com/problems/combine-two-tables/", note: "Uses the left join lesson." },
    { title: "Duplicate Emails", href: "https://leetcode.com/problems/duplicate-emails/", note: "Uses the having lesson." },
    { title: "Customers Who Never Order", href: "https://leetcode.com/problems/customers-who-never-order/", note: "Uses the left join lesson: rows with no match." },
    { title: "Rising Temperature", href: "https://leetcode.com/problems/rising-temperature/", note: "Uses the dates lesson." },
    { title: "Second Highest Salary", href: "https://leetcode.com/problems/second-highest-salary/", note: "Uses this lesson's two-step subquery." },
    { title: "Rank Scores", href: "https://leetcode.com/problems/rank-scores/", note: "Uses the ranking lesson: DENSE_RANK." },
    { title: "Consecutive Numbers", href: "https://leetcode.com/problems/consecutive-numbers/", note: "Uses the running totals lesson: LAG and LEAD." },
    { title: "Department Top Three Salaries", href: "https://leetcode.com/problems/department-top-three-salaries/", note: "Uses the ranking lesson: top N per group." },
  ],
};
