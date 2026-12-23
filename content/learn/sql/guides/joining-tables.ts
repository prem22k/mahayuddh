import type { PatternGuide } from "../../../primers/types.ts";

export const guide: PatternGuide = {
  use: "Answering questions whose facts live in two or more tables, or in two rows of one table.",
  signs: [
    "The columns you must show come from different tables.",
    "A column holds the id of a row somewhere else.",
    "It says every, even, or never: rows with no match matter.",
    "It compares a row with another row of the same table, such as a manager or an earlier day.",
  ],
  same: [
    "Decide what one line of the answer stands for.",
    "Join one copy of a table for each row that line needs, with the matching rule in `ON`.",
    "Filter, group or count, then show only the columns asked for.",
  ],
  decide: [
    { name: "Tables", ask: "Which tables, or which copies of one table, do I need?" },
    { name: "Join", ask: "Which rows must stay even with no match, and what makes a match?" },
    { name: "Then", ask: "After joining, what do I filter, group or work out?" },
  ],
  questions: {
    "replace-employee-id-with-the-unique-identifier": {
      about: "Show each employee's name with their other ID code. Some employees have no code.",
      spot: "Name and code are in two tables, and every employee must appear.",
      picks: ["Employees and the table of codes.", "Keep all employees. A match is the same `id`.", "Nothing more. A missing code shows as `NULL`."],
    },
    "product-sales-analysis-i": {
      about: "For each sale, show the product's name, the year and the price.",
      spot: "The sale holds only a product id. The name is in the product table.",
      picks: ["Sales and Product.", "A plain join on `product_id`. Only sales are listed, so unsold products do not matter.", "Show the three columns."],
    },
    "combine-two-tables": {
      about: "List every person's first and last name with their city and state, even if they have no address.",
      spot: "Every person, with or without an address.",
      picks: ["Person and Address.", "Keep all people. A match is the same `personId`.", "Nothing more."],
    },
    "customers-who-never-order": {
      about: "Find the names of customers who have no order at all.",
      spot: "\"Never\" asks for rows with no match.",
      picks: ["Customers and Orders.", "Keep all customers. A match is an order with the customer's id.", "Keep the rows where the order's `id` is `NULL`. Give the name column the heading the question asks for."],
    },
    "employees-earning-more-than-their-managers": {
      about: "Find employees whose salary is higher than their own manager's salary.",
      spot: "The manager is another row of the same table.",
      picks: ["The employee table twice: one copy as worker, one as manager.", "A plain join: the worker's `managerId` equals the manager's `id`.", "Keep rows where the worker's salary is higher, and show the worker's name."],
    },
    "customer-who-visited-but-did-not-make-any-transactions": {
      about: "For visits where nothing was bought, show each customer and how many such visits they made.",
      spot: "\"Visited but did not\" is a visit with no matching transaction.",
      picks: ["Visits and Transactions.", "Keep all visits. A match is the same `visit_id`.", "Keep empty matches, then group by customer and count the rows."],
    },
    "employee-bonus": {
      about: "Show name and bonus for employees whose bonus is under 1000, including those with no bonus.",
      spot: "Employees with no bonus row must stay.",
      picks: ["Employee and Bonus.", "Keep all employees. A match is the same employee id.", "Keep a bonus below 1000, or one that is `NULL`."],
      extra: "`NULL < 1000` is not true, so a plain `bonus < 1000` loses the people with no bonus. Add `OR bonus IS NULL`.",
    },
    "project-employees-i": {
      about: "For each project, find the average years of experience of its people, to 2 decimals.",
      spot: "The project table has only employee ids. The years are in the employee table.",
      picks: ["Project and Employee.", "A plain join on `employee_id`.", "Group by project and take the average."],
      extra: "`ROUND(value, 2)` keeps two digits after the point. `AVG` already gives a decimal result.",
    },
    "average-selling-price": {
      about: "Prices change between date ranges. For each product, find the average money received per unit sold, to 2 decimals. No sales gives 0.",
      spot: "A sale's price depends on which date range it falls in.",
      picks: ["The price table and the units sold table.", "Keep all price rows. A match is the same product and a purchase date `BETWEEN` the start and end dates.", "Per product, divide total money by total units, rounded to 2. A product with no sales gives 0."],
      extra: "Money is price times units, added up. Do not average the prices, because cheap and dear periods sell different amounts. Multiply by `1.0` so the division keeps decimals (needed in SQLite and PostgreSQL), and wrap the result in `COALESCE(..., 0)` for no sales.",
    },
    "list-the-products-ordered-in-a-period": {
      about: "Find products with at least 100 units ordered in February 2020, with their totals.",
      spot: "Names are in one table, dated orders in another, and the rule is about a total.",
      picks: ["Products and Orders.", "A plain join on `product_id`.", "Keep February 2020 dates, group by product, and use `HAVING` for a total of 100 or more."],
      extra: "February 2020 has 29 days. Test the date `BETWEEN` the 1st and the 29th. The date test goes in `WHERE`, and the total test in `HAVING`.",
    },
    "bank-account-summary-ii": {
      about: "Show the name and balance of accounts whose balance is above 10000. The balance is all their amounts added up.",
      spot: "Names and money movements are in different tables, and the rule is about a sum.",
      picks: ["Users and Transactions.", "A plain join on `account`.", "Group by account and name, add the amounts, and keep sums above 10000 with `HAVING`."],
    },
    "top-travellers": {
      about: "Show each user's total distance travelled, largest first. Equal distances go in name order.",
      spot: "Every user appears, even with no ride.",
      picks: ["Users and Rides.", "Keep all users. A match is a ride with the user's id.", "Group by user id and name, add distances with 0 for none, and sort by the total downwards, then by name."],
      extra: "Group by the id, because two users can share a name. `COALESCE(SUM(...), 0)` turns an empty total into 0.",
    },
    "sales-person": {
      about: "Find the names of salespeople who never had an order with the company called RED.",
      spot: "\"Never\" means every salesperson is checked, and those with zero RED orders stay.",
      picks: ["SalesPerson, Orders and Company.", "Keep all salespeople, with two left joins: their orders, then each order's company only when it is `'RED'`.", "Group by salesperson id and name, and keep those whose count of matched companies is 0."],
      extra: "Put the `'RED'` test in the second `ON`, not in `WHERE`. Other orders then stay with an empty company, which `COUNT` of a company column skips. Test with `HAVING`. A plain `name <> 'RED'` would keep someone who sold to RED and also to another company.",
    },
    "rising-temperature": {
      about: "Find the ids of days that were warmer than the day before.",
      spot: "Each day is compared with another row of the same table: yesterday's.",
      picks: ["The weather table twice: today and yesterday.", "A plain join: yesterday's date is today's date minus one day.", "Keep rows where today's temperature is higher, and show today's id."],
      extra: "Compare dates, not ids, because ids may not follow the calendar and days can be missing. MySQL writes `DATEDIFF(today, yesterday) = 1`. PostgreSQL allows `today - 1` on dates. SQLite uses `date(today, '-1 day')`.",
    },
    "the-number-of-employees-which-report-to-each-employee": {
      about: "For each manager, show how many people report directly to them and those people's average age as a whole number, in manager id order.",
      spot: "Manager and report are both rows of the employee table.",
      picks: ["The employee table twice: report and manager.", "A plain join: the report's `reports_to` equals the manager's `employee_id`.", "Group by manager id and name, count the reports, average their ages rounded to a whole number, and order by manager id."],
      extra: "A plain join drops people nobody reports to, which is what is wanted. `ROUND(value)` with no second number gives a whole number.",
    },
    "average-time-of-process-per-machine": {
      about: "Each process on a machine has a start time and an end time. Find the average duration for each machine, to 3 decimals.",
      spot: "Start and end are in two different rows of one table.",
      picks: ["The activity table twice: the start rows and the end rows.", "A plain join: same machine, same process, one copy `start` and the other `end`.", "Group by machine and average end minus start, rounded to 3."],
    },
    "students-and-examinations": {
      about: "For every student and every subject, count how often the student sat that exam, including zero times. Sort by student id, then subject.",
      spot: "\"Every student with every subject\" needs pairs that may appear in no exam row.",
      picks: ["Students, Subjects and Examinations.", "Pair every student with every subject, then keep all pairs and match exams on both student id and subject name.", "Group by student id, name and subject, count the exam's student id, and order by student id then subject."],
      extra: "A `CROSS JOIN` has no `ON` rule and gives every row of one table with every row of the other. Left join the exam table to those pairs. Count a column from the exam table, not `*`, so a pair with no exam shows 0.",
    },
    "find-books-with-no-available-copies": {
      about: "Find books whose every copy is out on loan right now, with the number of current borrowers, most first, then by title.",
      spot: "A loan with no return date is still out. Compare that count with the number of copies.",
      picks: ["The books table and the borrowing records.", "A plain join on `book_id`, using only records whose return date is `NULL`.", "Group by the book's columns, keep books where the count equals `total_copies`, and order by the count downwards, then title."],
      extra: "`HAVING` can compare a count with a grouped column: `COUNT(*) = total_copies`. Put `total_copies` in the `GROUP BY` too.",
    },
    "managers-with-at-least-5-direct-reports": {
      about: "Find the names of managers who have five or more people reporting directly to them.",
      spot: "A count per manager, with the manager's name from the same table.",
      picks: ["The employee table twice: report and manager.", "A plain join: the report's `managerId` equals the manager's `id`.", "Group by manager id and name, and use `HAVING` for a count of 5 or more."],
      extra: "Group by the id as well as the name, so two managers with one name are not added together.",
    },
    "confirmation-rate": {
      about: "For each signed up user, find the share of their confirmation requests that were confirmed, to 2 decimals.",
      spot: "Every user needs a rate, even those who never asked for confirmation.",
      picks: ["Signups and Confirmations.", "Keep all signups. A match is the same `user_id`.", "Group by user and average a 1 for `confirmed` and a 0 for anything else, rounded to 2."],
      extra: "The average of ones and zeros is the share of ones. Use `CASE` to make them. A user with no requests has one empty row, which the `CASE` turns into 0, so their rate is 0.",
    },
  },
};
