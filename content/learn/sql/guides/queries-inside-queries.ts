import type { PatternGuide } from "../../../primers/types.ts";

export const guide: PatternGuide = {
  use: "Answering a question that needs the answer to another question first, such as a maximum, a count or a list of ids.",
  signs: [
    "It compares each row with a figure worked out from many rows.",
    "It says \"never\", \"only\", \"all\" or \"not in the company\".",
    "It asks about the first, the highest or the second highest.",
    "It asks what share or percentage of people did something.",
  ],
  same: [
    "Say what you need to know first, and write that as a query you can run alone.",
    "See what shape it gives back: one value, a list, or a table.",
    "Use it in the outer query: in brackets, or named with WITH.",
    "Try a tie, a NULL and an empty result.",
  ],
  decide: [
    { name: "Inner answer", ask: "What must I know before I can judge a row?" },
    { name: "Plug it in", ask: "Do I compare with one value, test a list, or join it like a table?" },
    { name: "Watch for", ask: "Which awkward row would give a wrong answer?" },
  ],
  questions: {
    "biggest-single-number": {
      about: "A table holds numbers, some more than once. Find the largest number that appears exactly once, or NULL if none does.",
      spot: "\"Appears once\" has to be known for every number before you can take the largest.",
      picks: ["The numbers whose group has a count of 1.", "Read that list as a table and take the MAX of it.", "No number appears once. MAX over no rows gives one row holding NULL."],
      extra: "A query in brackets after FROM is read like a table. MySQL and PostgreSQL ask you to give it a name after the closing bracket.",
    },
    "employees-whose-manager-left-the-company": {
      about: "Find the ids of employees who earn under 30000 and whose manager is no longer in the table. List them by id.",
      spot: "\"Left\" means the manager's id is not among the employee ids.",
      picks: ["The list of all employee ids.", "Keep rows whose manager id is NOT IN that list.", "A person with no manager has NULL there, and NOT IN leaves them out, which is right. A salary of exactly 30000 does not count."],
    },
    "sales-analysis-iii": {
      about: "Show the id and name of products that were sold in the first three months of 2019 and at no other time.",
      spot: "\"Only\" is a statement about all of a product's sales together.",
      picks: ["For each product, its earliest and latest sale date.", "Group the joined rows by product and test both dates in HAVING.", "A product with no sales must not appear. A normal join drops it. Include both 1 January and 31 March."],
      extra: "If the earliest date is inside the range and the latest is too, every date between them is inside. So two tests cover all sales.",
    },
    "primary-department-for-each-employee": {
      about: "Each employee may belong to several departments, with one flagged as primary. Report each employee's primary department, or their only one.",
      spot: "People with a single department are flagged 'N', so you need to know who those people are.",
      picks: ["The employees who have exactly one row.", "Keep a row if its flag is 'Y', or its employee id is in that list.", "Testing the flag alone loses everyone with one department. Each employee must appear once."],
    },
    "percentage-of-users-attended-a-contest": {
      about: "For each contest, find what percentage of all users signed up, to 2 decimals, in a column named `percentage`. Highest first, then by contest id.",
      spot: "Every contest is divided by the same figure: the number of users.",
      picks: ["The total number of users, from the users table.", "Group the sign-ups by contest and divide each count by that one value.", "Whole number division drops the fraction, so multiply by 100.0 before dividing. Count users from the users table, not from sign-ups."],
    },
    "second-highest-salary": {
      about: "Find the second highest different salary. Return NULL if there is none. Name the column `SecondHighestSalary`.",
      spot: "\"Second\" depends on knowing the first.",
      picks: ["The highest salary.", "Take the MAX of the salaries that are below it.", "Two people on the top salary count as one place. With one salary value, the answer must be a row holding NULL, which MAX gives."],
    },
    "nth-highest-salary": {
      about: "Find the nth highest different salary, where n is given to you, or NULL if there are fewer than n.",
      spot: "A place number that can be anything, so two MAX queries are not enough.",
      picks: ["For each salary, how many different salaries are above it.", "A subquery that mentions the outer row counts them. Keep the salary whose count equals n minus 1.", "Count with DISTINCT so ties share a place. Take MAX of the kept salary to get one value, or NULL."],
      extra: "On LeetCode this is a function: the judge gives you its first lines, and your query goes after RETURN. MySQL does not accept `N - 1` inside LIMIT, so if you sort and skip rows instead, lower N in a variable first.",
    },
    "customers-who-bought-all-products": {
      about: "A purchase table lists customer and product. Find the customers who bought every product in the product table.",
      spot: "\"All\" means a customer's count of different products equals the count of products.",
      picks: ["How many products exist.", "Group purchases by customer and compare each count with that value in HAVING.", "A customer may buy one product twice. Count DISTINCT products, or repeats will look like variety."],
    },
    "product-sales-analysis-iii": {
      about: "For every product, show all sales from the first year it was ever sold: product, year as `first_year`, quantity and price.",
      spot: "\"First year\" is different for each product and must be found before rows are kept.",
      picks: ["The smallest year of each product.", "Keep sales whose pair of product and year is in that list.", "A product can have several sales in its first year, and all stay. Matching the year alone would mix up products."],
      extra: "IN can compare two columns at once: `(product_id, year) IN (...)` with a subquery that returns two columns. SQLite, MySQL and PostgreSQL all accept it.",
    },
    "immediate-food-delivery-ii": {
      about: "An order is immediate when the wanted delivery date equals the order date. Among customers' first orders, what percentage is immediate? The column is `immediate_percentage`.",
      spot: "You must find each customer's first order before judging any order.",
      picks: ["Each customer's earliest order date.", "Keep only rows matching customer and that date, then work out the share.", "Later orders must not count, either above or below the division. Round to 2 decimals."],
      extra: "A test such as two dates being equal gives 1 or 0 in SQLite and MySQL. AVG of it is the share; multiply by 100 for the percentage. PostgreSQL needs a CASE that gives 1 or 0.",
    },
    "game-play-analysis-iv": {
      about: "Find the fraction of players who logged in again on the day right after their first login, to 2 decimals, in a column named `fraction`.",
      spot: "The day to look for depends on each player's first day.",
      picks: ["Each player's first login date.", "Make it a named table and LEFT JOIN the logins that are one day later.", "Two days in a row later on do not count. Every player belongs below the division, matched or not."],
      extra: "Count the matched rows and divide by all rows, times 1.0. The next day is `date(d, '+1 day')` here, `DATE_ADD(d, INTERVAL 1 DAY)` in MySQL and `d + 1` in PostgreSQL.",
    },
    "investments-in-2016": {
      about: "Add up the 2016 value of policies whose 2015 value is shared with another policy and whose location is used by nobody else.",
      spot: "Each rule is about how often something appears in the whole table.",
      picks: ["The 2015 values that appear more than once, and the locations that appear exactly once.", "Test each row against both lists with IN, then SUM.", "A location is the pair of latitude and longitude. Count locations over all policies, before any row is removed."],
      extra: "Two grouped subqueries, each with its own HAVING. A location needs `GROUP BY` on both columns and IN on the pair. Round the sum to 2 decimals.",
    },
    "market-analysis-i": {
      about: "For every user, show their id as `buyer_id`, `join_date`, and `orders_in_2019`: how many orders they placed as buyer in 2019.",
      spot: "A count for each user, including users with none.",
      picks: ["Which orders are from 2019, counted per buyer.", "LEFT JOIN users to those orders and count a column of the orders.", "A date test in WHERE removes users with no 2019 order. Put it in ON. Do not count the times they sold."],
    },
    "tree-node": {
      about: "Each node has a parent id. Show each `id` with a `type`: Root, Inner or Leaf.",
      spot: "Whether a node has children is answered by looking at everyone's parent id.",
      picks: ["The list of ids that appear as a parent.", "A CASE: no parent is Root, else in the list is Inner, else Leaf.", "Test for Root first, because a lone root has no children. Use IN, not NOT IN: the list holds a NULL, which breaks NOT IN."],
    },
  },
};
