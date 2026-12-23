import type { PatternGuide } from "../../../primers/types.ts";

export const guide: PatternGuide = {
  use: "Turning many rows into one row for each group, with a count, a total, a smallest or a largest.",
  signs: [
    "It asks how many, how much, the total, the average, the first or the latest.",
    "It says \"for each\" something: each user, each day, each teacher.",
    "It wants only the groups that reach some number, like at least 3 times.",
    "The same name or id appears on many rows of the input.",
  ],
  same: [
    "Decide what one row of the answer stands for, and group by those columns.",
    "Remove the rows that should not be counted, with WHERE, before grouping.",
    "Work out each value from the whole group with COUNT, SUM, AVG, MIN or MAX.",
    "Test the finished groups with HAVING, and sort only if the question asks.",
  ],
  decide: [
    { name: "One row for each", ask: "What does one row of the answer stand for?" },
    { name: "Rows to use", ask: "Which single rows should be thrown away before grouping?" },
    { name: "Work out", ask: "What do I count or add up inside each group?" },
    { name: "Keep or sort", ask: "Which groups stay, and in what order?" },
  ],
  questions: {
    "duplicate-emails": {
      about: "A table of people has an email on each row. List every email that is used more than once, each one time.",
      spot: "\"More than once\" means a group of equal emails with more than one row.",
      picks: ["Each different email.", "None. If emails could be NULL, drop those, since a missing email isn't a repeated one.", "The number of rows.", "Keep groups with more than 1 row. Any order."],
    },
    "classes-with-at-least-5-students": {
      about: "Each row says that one student takes one class. Which classes have 5 students or more?",
      spot: "A limit on the size of each class.",
      picks: ["Each class.", "None.", "The number of students. A student appears once per class here, so counting rows is enough.", "Keep groups of 5 or more."],
    },
    "find-followers-count": {
      about: "Each row says that one person follows a user. For each user, count the followers, in user id order.",
      spot: "\"For each user, how many\" is one group per user and a count.",
      picks: ["Each user.", "None.", "The number of follower rows.", "Keep every group. Sort by user id, smallest first."],
    },
    "number-of-unique-subjects-taught-by-each-teacher": {
      about: "Rows say which teacher teaches which subject in which department. How many different subjects does each teacher have?",
      spot: "\"Unique\" and \"each teacher\".",
      picks: ["Each teacher.", "None.", "The number of different subjects.", "Keep every group. Any order."],
      extra: "One subject taught in two departments makes two rows. `COUNT(DISTINCT column)` counts different values only, so it counts that subject once.",
    },
    "daily-leads-and-partners": {
      about: "Sales rows hold a date, a product name, a lead id and a partner id. For each date and name, count the different leads and the different partners.",
      spot: "\"For each date and name\" and \"different\".",
      picks: ["Each pair of date and name.", "None.", "Different lead ids, and separately different partner ids.", "Keep every group. Any order."],
      extra: "Listing two columns after GROUP BY makes one group for each pair that occurs. Each `COUNT(DISTINCT ...)` works on its own column, so the two numbers can differ.",
    },
    "find-total-time-spent-by-each-employee": {
      about: "Each row is one visit to the office, with the minute in and the minute out. Find each person's total minutes on each day.",
      spot: "A total, for each person on each day.",
      picks: ["Each pair of day and employee.", "None.", "The sum of out time minus in time.", "Keep every group. Any order."],
      extra: "`SUM` can add a calculation, not only a column. The subtraction happens on every row first, then the results are added. Use `AS` to give the columns the names the question asks for, such as `day`.",
    },
    "game-play-analysis-i": {
      about: "Rows record the days on which players played. Find the first day for each player.",
      spot: "\"First\" for each player is the smallest date in each group.",
      picks: ["Each player.", "None.", "The smallest date, with `MIN`.", "Keep every group. Any order."],
      extra: "Dates written as year, then month, then day sort in time order, so `MIN` gives the earliest one.",
    },
    "customer-placing-the-largest-number-of-orders": {
      about: "Each row is an order with the customer's number. Which customer placed the most orders? The data promises there is exactly one.",
      spot: "\"The most orders\" means count for each customer, then pick the biggest count.",
      picks: ["Each customer.", "None.", "The number of orders.", "Sort by the count, biggest first, and keep one row."],
      extra: "`ORDER BY COUNT(*) DESC LIMIT 1` sorts the groups and keeps the top one. You may sort by the count without showing it. If two customers could tie, `LIMIT 1` would lose one of them, and you would need a query inside a query, which comes later in the course.",
    },
    "user-activity-for-the-past-30-days-i": {
      about: "Rows record what users did and on which date. For the 30 days ending 27 July 2019, count the different active users on each day that has any.",
      spot: "\"For each day\", inside a fixed stretch of dates.",
      picks: ["Each date.", "Dates before 28 June 2019 or after 27 July 2019.", "The number of different users.", "Keep every group. Any order."],
      extra: "30 days ending 27 July, counting the 27th, start on 28 June. `BETWEEN` includes both ends. One user can have many rows in a day, so count different user ids.",
    },
    "actors-and-directors-who-cooperated-at-least-three-times": {
      about: "Each row is one piece of work by an actor and a director. Which pairs worked together 3 times or more?",
      spot: "A pair, and a smallest number of times.",
      picks: ["Each pair of actor and director.", "None.", "The number of rows.", "Keep groups of 3 or more."],
      extra: "Group by both columns. Grouping by the actor alone would mix all of their directors into one count.",
    },
    "the-latest-login-in-2020": {
      about: "Rows hold a user and the date and time of a login. For users who logged in during 2020, show their last login of that year.",
      spot: "\"Latest\" for each user, using one year only.",
      picks: ["Each user.", "Logins outside 2020.", "The largest date and time, with `MAX`.", "Keep every group. Any order."],
      extra: "Test for `>= '2020-01-01'` and `< '2021-01-01'`. A test ending at `'2020-12-31'` misses times later that day, because `'2020-12-31 23:59:59'` is longer text and counts as bigger. In PostgreSQL and MySQL the bare date means midnight, with the same loss.",
    },
    "queries-quality-and-percentage": {
      about: "Each row is a search name, a result's position and its rating. For each name, give the average of rating divided by position, and the percentage of rows rated below 3, both to 2 places.",
      spot: "An average and a percentage for each name.",
      picks: ["Each query name.", "Rows with no query name, if there can be any.", "The average of rating divided by position, and 100 times the low rows divided by all rows.", "Keep every group. Round both numbers to 2 places."],
      extra: "To count low rows, add 1 for each rating under 3 and 0 for others, using `SUM` around a `CASE`. Multiply by `1.0` or `100.0` before dividing, or whole numbers lose their decimals. `ROUND(x, 2)` keeps 2 decimal places.",
    },
    "reformat-department-table": {
      about: "Each row is a department's revenue in one month. Make one row per department, with a separate column for each of the 12 months.",
      spot: "Many rows per department must become one row, with months turned into columns.",
      picks: ["Each department id.", "None.", "Twelve sums, one for each month.", "Keep every group. Any order."],
      extra: "Each column is a `SUM` of a `CASE` that gives the revenue only when the month matches. With no `ELSE`, other rows give NULL, which `SUM` skips. A month with no rows then stays NULL, as the question wants, not 0.",
    },
    "capital-gainloss": {
      about: "Rows are buys and sells of stocks with a price. For each stock, find total money from selling minus total money spent buying.",
      spot: "One total per stock, where some rows add and others subtract.",
      picks: ["Each stock name.", "None.", "A sum in which a sell counts as plus the price and a buy as minus the price.", "Keep every group. Any order."],
      extra: "A `CASE` inside `SUM` can change the sign of each row before adding. You don't need to match each buy with its sell, since the order of adding doesn't change a total.",
    },
    "odd-and-even-transactions": {
      about: "Each row is a payment with an amount and a date. For each date, total the odd amounts and the even amounts separately, earliest date first.",
      spot: "Two totals per date, each using only some of the rows.",
      picks: ["Each date.", "None. A WHERE would remove rows the other total needs.", "One sum for odd amounts and one for even amounts.", "Keep every date. Sort by date, earliest first."],
      extra: "`amount % 2` is the remainder after dividing by 2: 0 means even. Put a `CASE` inside each `SUM`, with `ELSE 0`, so a date with no odd amount shows 0 instead of NULL.",
    },
  },
};
