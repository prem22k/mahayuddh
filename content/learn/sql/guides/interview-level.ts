import type { PatternGuide } from "../../../primers/types.ts";

export const guide: PatternGuide = {
  "use": "Ranking inside groups, adding as you go, comparing rows or dates, and stacking several queries into one list.",
  "signs": [
    "It says \"in each\", \"top\", \"highest\" or \"rank\".",
    "It talks about rows in a row: consecutive, running, so far, or the last few days.",
    "It names a date or a month and asks what was true then.",
    "One answer needs values from two columns or two places, or rows that may not exist."
  ],
  "same": [
    "Say what one result row stands for.",
    "Build rows of that shape first, by joining, grouping or stacking.",
    "Add ranks or running numbers in a WITH step.",
    "Filter, sort and rename in the outer query."
  ],
  "decide": [
    {
      "name": "One result row",
      "ask": "What does one row of the answer stand for?"
    },
    {
      "name": "Shape first",
      "ask": "What must I join, group or stack before the main step?"
    },
    {
      "name": "Main tool",
      "ask": "Which tool finds the answer: a rank, a running sum, a neighbour, a date test or a stack?"
    },
    {
      "name": "Edge case",
      "ask": "What happens with ties, gaps, NULLs or nothing at all?"
    }
  ],
  "questions": {
    "employees-with-missing-information": {
      "about": "Two tables hold names and salaries by employee id. List the ids that are missing from one of them, smallest first.",
      "spot": "\"Missing\" from either side, and both sides' ids go into one column.",
      "picks": [
        "One employee id with something missing.",
        "Ids in the first table but not the second, stacked with the reverse.",
        "UNION ALL of two NOT IN tests.",
        "The two halves can never overlap. Sort once, at the end."
      ]
    },
    "rearrange-products-table": {
      "about": "A table has one price column per store. Return `product_id`, `store` (such as 'store1') and `price`, one row for each product and store that has a price.",
      "spot": "Columns must become rows.",
      "picks": [
        "One product in one store.",
        "One SELECT per store column, each typing the store's name as a text value.",
        "UNION ALL of the three.",
        "A NULL price means not sold there, so filter it out in each SELECT."
      ]
    },
    "rank-scores": {
      "about": "Give every score a place, highest first. Equal scores share a place and no place numbers are skipped.",
      "spot": "\"Rank\", with ties, and no gaps.",
      "picks": [
        "One score row.",
        "Nothing.",
        "DENSE_RANK ordered by score, high to low.",
        "Sort the output by score too. In MySQL, a column named `rank` needs backticks."
      ]
    },
    "department-highest-salary": {
      "about": "Show who earns the most in each department. Columns: `Department` (its name), `Employee` and `Salary`.",
      "spot": "\"Highest in each\" group.",
      "picks": [
        "One top earner.",
        "Join employees to departments to get the name.",
        "RANK inside each department by salary, keep 1.",
        "Ties must all show, so not ROW_NUMBER. A department with no employees gives no row."
      ]
    },
    "consecutive-numbers": {
      "about": "A log lists numbers by id. Find the numbers that appear at least three times one after another, each once, in a column named `ConsecutiveNums`.",
      "spot": "\"In a row\" means neighbouring rows.",
      "picks": [
        "One number that qualifies.",
        "Nothing.",
        "Compare each row with the next two, using LEAD or two self joins on id plus 1 and plus 2.",
        "A number with a longer run shows up several times, so use DISTINCT."
      ],
      "extra": "The question says id counts up from 1, so the next row is the next id. In a WITH step, `LEAD(num)` gives the next number and `LEAD(num, 2)` the one two rows down, both with `ORDER BY id`. Then keep rows where all three match. If ids could have gaps and \"next\" meant the next id, join the table to itself on id plus 1 and plus 2."
    },
    "monthly-transactions-i": {
      "about": "For each month and country, give `trans_count`, `approved_count`, `trans_total_amount` and `approved_total_amount`. Show `month` like 2019-01.",
      "spot": "\"Each month\" and counts of two kinds side by side.",
      "picks": [
        "One month in one country.",
        "Turn the date into a year and month text.",
        "GROUP BY month and country, with CASE inside SUM for the approved ones.",
        "A NULL country forms its own group. A group with no approved rows must show 0, so give CASE an ELSE 0."
      ],
      "extra": "The month text is `DATE_FORMAT(d, '%Y-%m')` in MySQL, `TO_CHAR(d, 'YYYY-MM')` in PostgreSQL, and `strftime('%Y-%m', d)` in SQLite."
    },
    "last-person-to-fit-in-the-bus": {
      "about": "People board a bus in turn order. It holds at most 1000 weight. Show the `person_name` of the last person who fits.",
      "spot": "A limit reached by adding one row after another.",
      "picks": [
        "One name.",
        "Nothing.",
        "Running SUM of weight ordered by turn, then keep totals up to 1000.",
        "Order by turn, not by id. Take the largest turn among those that fit."
      ]
    },
    "count-salary-categories": {
      "about": "Count accounts as 'Low Salary' (under 20000), 'Average Salary' (20000 to 50000) or 'High Salary' (over 50000). Columns: `category`, `accounts_count`. All three show, even with 0.",
      "spot": "Fixed categories that must show even when empty.",
      "picks": [
        "One category.",
        "One counting SELECT per category, each with its own WHERE.",
        "UNION ALL of the three, each with its label.",
        "GROUP BY would drop an empty category. Check the ends: 20000 and 50000 belong to the average group."
      ]
    },
    "friend-requests-ii-who-has-the-most-friends": {
      "about": "Each accepted request makes two people friends. Find the one person with the most friends: their `id` and the number of friends, `num`.",
      "spot": "A person can sit in either of two columns.",
      "picks": [
        "The one person with most friends.",
        "Stack the two id columns into one.",
        "UNION ALL, group by id, count, then take the largest.",
        "UNION would remove repeats and lower the counts."
      ]
    },
    "exchange-seats": {
      "about": "Students sit in numbered seats. Swap each pair of neighbouring seats. A lone last seat stays put.",
      "spot": "Each row needs a value from the next or previous row.",
      "picks": [
        "One seat, with the student who now sits there.",
        "Nothing.",
        "LEAD for odd ids, LAG for even ids, chosen with CASE.",
        "The last odd seat has no next row, so LEAD gives NULL. COALESCE keeps the original name."
      ],
      "extra": "An id is odd when the remainder after dividing by 2, written `id % 2`, is 1. COALESCE returns its first value that is not NULL."
    },
    "product-price-at-a-given-date": {
      "about": "Prices change on various dates and start at 10. Show every product's `product_id` and its `price` on 16 August 2019.",
      "spot": "The latest change on or before a date.",
      "picks": [
        "One product.",
        "A list of all product ids, using DISTINCT.",
        "Among changes up to that date, ROW_NUMBER per product, newest first, keep 1.",
        "A product whose changes are all later has no match. LEFT JOIN the list to the kept rows and fill 10 with COALESCE."
      ]
    },
    "movie-rating": {
      "about": "In one column, `results`, return the name of the user who rated the most movies, then the title of the movie with the highest average rating in February 2020.",
      "spot": "Two separate winners in one column.",
      "picks": [
        "One winner.",
        "Group ratings by user, and separately by movie for February only.",
        "Each winner is sorted and limited to 1 in its own subquery, then UNION ALL.",
        "Ties go to the earlier name or title, so add it to each ORDER BY. UNION could merge two equal lines."
      ],
      "extra": "Each piece sits in `SELECT ... FROM (...)` so it can have its own ORDER BY and LIMIT. For February, use dates from 1 February up to before 1 March."
    },
    "restaurant-growth": {
      "about": "For each day with six days behind it, show `visited_on`, `amount` (takings of that day and the six before) and `average_amount` (per day). Order by date.",
      "spot": "A moving seven day window.",
      "picks": [
        "One day.",
        "Add up all customers' amounts per day first.",
        "SUM over a frame of 6 preceding rows and the current row, plus ROW_NUMBER.",
        "Keep only day number 7 onwards. The average is the window total divided by 7, rounded to 2 places."
      ],
      "extra": "The frame is `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`. It counts rows, which is safe because every day has a customer. Divide by 7.0 so the fraction is kept."
    },
    "find-students-who-improved": {
      "about": "For each student and subject with at least two exams, compare `first_score` with `latest_score`. Keep those that went up, ordered by `student_id`, then `subject`.",
      "spot": "\"First\" and \"latest\" by date inside each group.",
      "picks": [
        "One student in one subject.",
        "Nothing.",
        "ROW_NUMBER twice per student and subject, oldest first and newest first, then join the two number 1 rows.",
        "With one exam the first and latest are the same row, so \"latest greater than first\" drops it."
      ]
    },
    "department-top-three-salaries": {
      "about": "Show employees whose salary is among the three highest different salaries in their department. Columns: `Department` (its name), `Employee` and `Salary`.",
      "spot": "\"Top three\" different values in each group.",
      "picks": [
        "One employee who qualifies.",
        "Join employees to departments.",
        "DENSE_RANK inside each department, keep places up to 3.",
        "RANK would skip places after a tie. A department with fewer than three salaries shows all of them."
      ]
    },
    "human-traffic-of-stadium": {
      "about": "Find the days that belong to a run of three or more consecutive ids, each with at least 100 people. Order by date.",
      "spot": "Unbroken runs of rows passing a test.",
      "picks": [
        "One day inside a long enough run.",
        "Keep only rows with 100 people or more.",
        "Subtract ROW_NUMBER from id, then count rows sharing each difference.",
        "Return the rows themselves, not one per run. A count over each difference lets you keep them all."
      ],
      "extra": "Ids in one run rise by 1, and so does the row number, so their difference stays the same. A gap changes it. Work out the difference in one WITH step. In the next, `COUNT(*) OVER (PARTITION BY difference)` puts the run's size on every row."
    },
    "trips-and-users": {
      "about": "For each day from 1 to 3 October 2013, find the share of trips cancelled, counting only trips where neither person is banned. Columns: `Day` and `Cancellation Rate`.",
      "spot": "A share per day, after removing some rows.",
      "picks": [
        "One day.",
        "Join the users table twice, once for the client and once for the driver, both not banned.",
        "Average a CASE that is 1 for cancelled and 0 otherwise, grouped by day.",
        "Both cancelled statuses count. A day with no valid trips has no row. Round to 2 places and limit the dates."
      ],
      "extra": "The average of ones and zeros is the share of ones. Cancelled means the status is not `completed`. Use 1.0 so the average keeps its fraction. A column name with a space goes in backticks: AS `Cancellation Rate`."
    }
  }
};
