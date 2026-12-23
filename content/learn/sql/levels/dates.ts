import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  "intermediate": {
    "intro": "Pick a stretch of time, group by month, and compare a day with another day.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "The pattern: say which days, then what to compare",
        "intro": "Date questions look different but make the same three choices.",
        "same": [
          "Decide which rows are inside the dates.",
          "Turn each date into what you need: a month, a day number or a neighbouring day.",
          "Group, join or compare."
        ],
        "decide": [
          "Which days",
          "Turn the date into",
          "Then"
        ],
        "rows": [
          {
            "question": "Items sold in each month",
            "picks": [
              "all",
              "the year and month",
              "group by it"
            ]
          },
          {
            "question": "Orders from one week",
            "picks": [
              "from a start day up to before the next",
              "nothing",
              "filter"
            ]
          },
          {
            "question": "Days busier than the calendar day before",
            "picks": [
              "all",
              "the date one day earlier",
              "join the day totals to themselves"
            ]
          },
          {
            "question": "Students who ordered again within 3 days of their first order",
            "picks": [
              "after the first day",
              "days since the first",
              "filter"
            ]
          }
        ]
      },
      {
        "kind": "text",
        "heading": "A real question",
        "body": "**Which days sold more than the day before?** This time \"before\" means the calendar day before, so a closed day must not be skipped over.\n\nMake one total per day. Then join that list to itself: today's row with the row whose date is one day earlier. `date(d, '-1 day')` gives that date. A day with no earlier partner drops out of the join."
      },
      {
        "kind": "sql",
        "heading": "Today against yesterday",
        "intro": "Change `>` to `<` to see the quieter days.",
        "query": "WITH days AS (\n  SELECT ordered_on, SUM(quantity) AS total\n  FROM orders GROUP BY ordered_on\n)\nSELECT today.ordered_on, today.total, before.total AS day_before\nFROM days AS today\nJOIN days AS before\n  ON before.ordered_on = date(today.ordered_on, '-1 day')\nWHERE today.total > before.total\nORDER BY today.ordered_on;",
        "notes": [
          {
            "part": "days",
            "text": "one row per date."
          },
          {
            "part": "The ON line",
            "text": "matches each day with exactly the day before it."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Why it works",
        "body": "The join condition is about dates, not row positions. If 5 August had no orders, 6 August would find no partner and would not be compared with 4 August."
      },
      {
        "kind": "sql",
        "heading": "A second one: by month",
        "intro": "The month is the first 7 characters of the date. `strftime('%Y-%m', d)` gives them. Group by that, and by nothing that changes within a month.",
        "query": "SELECT strftime('%Y-%m', ordered_on) AS month,\n  COUNT(*) AS orders,\n  SUM(quantity) AS items,\n  SUM(CASE WHEN quantity > 1 THEN 1 ELSE 0 END) AS multi\nFROM orders\nGROUP BY month;",
        "notes": [
          {
            "part": "CASE inside SUM",
            "text": "counts only the rows that pass a test."
          }
        ]
      },
      {
        "kind": "list",
        "heading": "When you meet a new question",
        "items": [
          "Is a range given? Write it as `>=` the first day and `<` the day after the last.",
          "\"Each month\" or \"each year\"? Group by the formatted date. Use the year too, or August of two years mix.",
          "\"Previous day\"? Join on a date one day apart, not on the previous row.",
          "\"Within N days of the first\"? Find the first day per person with MIN, join it back, and subtract.",
          "\"Latest before a date\"? Filter to that date, then number newest first and keep 1."
        ],
        "ordered": true
      },
      {
        "kind": "list",
        "heading": "Easy mistakes",
        "items": [
          "Grouping by month number alone.",
          "Using `date - 1` in SQLite. It turns text into a number and returns nonsense.",
          "Comparing with a date written day first, such as '03-08-2026'."
        ]
      },
      {
        "kind": "check",
        "question": "Orders exist on 3 and 5 August. You join each day to the date one day earlier. What matches 5 August?",
        "options": [
          "3 August",
          "Nothing",
          "5 August itself"
        ],
        "answer": 1,
        "why": "One day before 5 August is 4 August, which has no row."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: monthly money",
        "task": "Show each **month** (as YYYY-MM), the number of orders and the total money (quantity times price).",
        "hint": "Join orders to items, then group by strftime.",
        "answer": "SELECT strftime('%Y-%m', ordered_on) AS month, COUNT(*) AS orders, SUM(quantity * price) AS money\nFROM orders JOIN items ON items.id = orders.item_id\nGROUP BY month;"
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: came back soon",
        "task": "Show each **student_id** who placed another order 1 to 3 days after their first order day.",
        "hint": "A WITH step with MIN per student, then join it back to orders.",
        "answer": "WITH f AS (\n  SELECT student_id, MIN(ordered_on) AS first_day FROM orders GROUP BY student_id\n)\nSELECT DISTINCT orders.student_id\nFROM orders JOIN f ON f.student_id = orders.student_id\nWHERE julianday(ordered_on) - julianday(first_day) BETWEEN 1 AND 3;"
      }
    ]
  },
  "advanced": {
    "intro": "Where dates give quiet wrong answers, and how to ask what was true on a given day.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "Harder questions, same choices",
        "intro": "The hard part is what happens at the edges.",
        "same": [
          "Fix the range, with both ends checked.",
          "Make the date comparable.",
          "Group, join or number, and fill what is missing."
        ],
        "decide": [
          "Which days",
          "Turn the date into",
          "Then"
        ],
        "rows": [
          {
            "question": "Price or status as it stood on a date",
            "picks": [
              "on or before that date",
              "nothing",
              "number newest first per item, keep 1"
            ]
          },
          {
            "question": "Days sold per item in the last 3 days up to a date",
            "picks": [
              "date minus 2 days to the date",
              "nothing",
              "group and count distinct days"
            ]
          },
          {
            "question": "Share of students back the very next day after the first order",
            "picks": [
              "first day and the next",
              "first day plus 1",
              "count matches, divide by all students"
            ]
          },
          {
            "question": "Items with no sales in a month",
            "picks": [
              "that month",
              "nothing",
              "start from items, LEFT JOIN, keep missing"
            ]
          }
        ]
      },
      {
        "kind": "sql",
        "heading": "What was the latest on a date",
        "intro": "**Each student's latest order as of 5 August.** Students with nothing by then must still show, so start from students.",
        "query": "WITH r AS (\n  SELECT student_id, item_id,\n    ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY ordered_on DESC, id DESC) AS n\n  FROM orders\n  WHERE ordered_on <= '2026-08-05'\n)\nSELECT students.name, r.item_id\nFROM students\nLEFT JOIN r ON r.student_id = students.id AND r.n = 1\nORDER BY students.id;",
        "notes": [
          {
            "part": "WHERE before numbering",
            "text": "keeps later orders from taking number 1."
          },
          {
            "part": "r.n = 1 inside ON",
            "text": "keeps students with no match. In WHERE it would delete them."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Times break the end of a range",
        "body": "`BETWEEN '2026-08-01' AND '2026-08-07'` misses `2026-08-07 14:30`, because text with a time sorts after the plain date. Write `ordered_on >= '2026-08-01' AND ordered_on < '2026-08-08'`."
      },
      {
        "kind": "sql",
        "heading": "Month ends are not equal",
        "intro": "Adding a month to 31 January.",
        "query": "SELECT date('2026-01-31', '+1 month') AS next_month,\n  date('2026-01-31', '+1 day') AS next_day;",
        "notes": [
          {
            "part": "SQLite",
            "text": "rolls over to 3 March, because February has no day 31."
          },
          {
            "part": "MySQL and PostgreSQL",
            "text": "give 28 February for the same sum."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Missing days",
        "body": "A join or a group only shows dates that have rows. A day with no orders gives no zero, and an average over days is then too high. Count the days in the range yourself, or divide by the number of days the question names."
      },
      {
        "kind": "text",
        "heading": "Other databases",
        "body": "Day before: MySQL `DATE_SUB(d, INTERVAL 1 DAY)`, PostgreSQL `d - 1`. Days between: `DATEDIFF(b, a)` in MySQL, `b - a` in PostgreSQL. Month label: `DATE_FORMAT(d, '%Y-%m')` in MySQL, `TO_CHAR(d, 'YYYY-MM')` in PostgreSQL.\n\nA frequent mistake is `b.d - a.d` in MySQL, which treats dates as numbers like 20260901 and 20260831 and gives 70, not 1."
      },
      {
        "kind": "check",
        "question": "Why put `r.n = 1` in ON rather than WHERE?",
        "options": [
          "It runs faster",
          "WHERE would drop students with no order",
          "ON allows window functions"
        ],
        "answer": 1,
        "why": "An unmatched student has NULL in r.n. WHERE r.n = 1 is not true for NULL, so the row goes."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: items as of 4 August",
        "task": "Show every item's **name** and the total quantity sold up to and including 4 August 2026, with 0 for none. List by item id.",
        "hint": "Put the date test inside ON.",
        "answer": "SELECT items.name, COALESCE(SUM(quantity), 0) AS sold\nFROM items\nLEFT JOIN orders ON orders.item_id = items.id AND ordered_on <= '2026-08-04'\nGROUP BY items.id, items.name\nORDER BY items.id;",
        "ordered": true
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: share back next day",
        "task": "Show one number: the share of students who ordered who also ordered two days after their first order day, rounded to 2 places.",
        "hint": "LEFT JOIN each student's first day to orders on date plus 2. Count distinct matched students.",
        "answer": "WITH f AS (\n  SELECT student_id, MIN(ordered_on) AS first_day FROM orders GROUP BY student_id\n)\nSELECT ROUND(COUNT(DISTINCT orders.student_id) * 1.0 / COUNT(DISTINCT f.student_id), 2) AS share\nFROM f\nLEFT JOIN orders ON orders.student_id = f.student_id AND ordered_on = date(first_day, '+2 day');"
      }
    ]
  }
};
