import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  "intermediate": {
    "intro": "Add up along an order, look at neighbouring rows, and stop where a limit is reached.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "The pattern: put the rows in order, then look back",
        "intro": "All these questions look from one row at the rows before it. Three choices change.",
        "same": [
          "Get one row for each step, such as each order or each day.",
          "Put OVER with an ORDER BY on the function, in a WITH step.",
          "Filter or compare in the outer query."
        ],
        "decide": [
          "Each row is",
          "Look at",
          "Then"
        ],
        "rows": [
          {
            "question": "Money taken by the end of each day",
            "picks": [
              "one day",
              "all days so far",
              "show it"
            ]
          },
          {
            "question": "Each student's spending after each order",
            "picks": [
              "one order",
              "that student's earlier orders",
              "show it"
            ]
          },
          {
            "question": "Plates and cups over the last 3 days",
            "picks": [
              "one day",
              "this day and 2 before",
              "show it"
            ]
          },
          {
            "question": "Last order that fits under a limit of 10 items",
            "picks": [
              "one order",
              "all orders so far",
              "keep totals up to 10, take the last"
            ]
          },
          {
            "question": "Days that beat the day before",
            "picks": [
              "one day",
              "the previous row",
              "compare"
            ]
          }
        ]
      },
      {
        "kind": "text",
        "heading": "A real question",
        "body": "A lift, a bus or a budget can take only so much. Ours: **the kitchen can make 10 items. Orders are served by id. Which is the last order that fits?**\n\nA **running total** gives each row the sum of all rows up to and including it. Once you have it, \"fits\" is a plain comparison."
      },
      {
        "kind": "sql",
        "heading": "Last one that fits",
        "intro": "Change 10 to 15 and run again.",
        "query": "WITH t AS (\n  SELECT id, quantity,\n    SUM(quantity) OVER (ORDER BY id) AS so_far\n  FROM orders\n)\nSELECT id, quantity, so_far\nFROM t\nWHERE so_far <= 10\nORDER BY id DESC\nLIMIT 1;",
        "notes": [
          {
            "part": "SUM(...) OVER (ORDER BY id)",
            "text": "adds in id order, one step per row."
          },
          {
            "part": "WHERE so_far <= 10",
            "text": "keeps the rows that fit."
          },
          {
            "part": "ORDER BY id DESC LIMIT 1",
            "text": "takes the latest of them."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Why it works",
        "body": "The quantities are all above zero, so the total only grows. The rows that fit are a block at the start, and the last of that block is the answer. Order 6 has a total of 9. Order 7 takes it to 13, which is too big."
      },
      {
        "kind": "sql",
        "heading": "A second one: the last 3 days",
        "intro": "A **frame** says which rows around this one to add. `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` means the two rows before, and this one. `n` numbers the days, so you can drop the first two, which don't have 3 days yet.",
        "query": "WITH days AS (\n  SELECT ordered_on, SUM(quantity) AS total\n  FROM orders GROUP BY ordered_on\n),\nw AS (\n  SELECT ordered_on,\n    SUM(total) OVER (ORDER BY ordered_on ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS three,\n    ROW_NUMBER() OVER (ORDER BY ordered_on) AS n\n  FROM days\n)\nSELECT ordered_on, three\nFROM w\nWHERE n >= 3\nORDER BY ordered_on;"
      },
      {
        "kind": "list",
        "heading": "When you meet a new question",
        "items": [
          "What is one step: a row, or a day? If days, group first.",
          "What sets the order? Add a second column if it can repeat.",
          "Does each person or kind get its own total? That goes in PARTITION BY.",
          "Do you need everything so far, the last N rows, or one neighbour? Plain SUM OVER, a ROWS frame, or LAG and LEAD.",
          "Is there a limit or a comparison? Do it in the outer query."
        ],
        "ordered": true
      },
      {
        "kind": "list",
        "heading": "Easy mistakes",
        "items": [
          "Leaving out ORDER BY inside OVER. Every row then gets the grand total.",
          "Filtering rows with WHERE before adding. The total then skips them.",
          "Forgetting that the first N−1 rows of a frame have fewer than N rows in them."
        ]
      },
      {
        "kind": "check",
        "question": "Daily totals are 4, 5, 5, 3, 3. What is the 3-row sum on the fourth day?",
        "options": [
          "13",
          "17",
          "11"
        ],
        "answer": 0,
        "why": "It adds days 2, 3 and 4: 5 + 5 + 3 = 13. The answer 17 is the running total from the start."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: each student's running count",
        "task": "For each order show **student_id**, **id** and that student's total quantity so far, in id order. List by student_id, then id.",
        "hint": "PARTITION BY student_id, ORDER BY id.",
        "answer": "SELECT student_id, id,\n  SUM(quantity) OVER (PARTITION BY student_id ORDER BY id) AS so_far\nFROM orders\nORDER BY student_id, id;",
        "ordered": true
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: better than the day before",
        "task": "Show each **ordered_on** whose total quantity is larger than the previous day's total. List by date.",
        "hint": "Group by day, fetch the previous total with LAG, then compare outside.",
        "answer": "WITH days AS (\n  SELECT ordered_on, SUM(quantity) AS total FROM orders GROUP BY ordered_on\n),\nw AS (\n  SELECT ordered_on, total, LAG(total) OVER (ORDER BY ordered_on) AS before FROM days\n)\nSELECT ordered_on FROM w WHERE total > before ORDER BY ordered_on;",
        "ordered": true
      }
    ]
  },
  "advanced": {
    "intro": "Where running totals mislead: tied order values, missing days, NULLs, and finding unbroken runs.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "Harder questions, same choices",
        "intro": "Some need one new idea, explained below.",
        "same": [
          "Make one row per step.",
          "Add the window column in a WITH step.",
          "Filter or group outside."
        ],
        "decide": [
          "Each row is",
          "Look at",
          "Then"
        ],
        "rows": [
          {
            "question": "Each day's share of all money so far",
            "picks": [
              "one day",
              "all days so far",
              "divide this day by it"
            ]
          },
          {
            "question": "Three or more days in a row with at least 4 items",
            "picks": [
              "one day that passes",
              "its row number",
              "subtract, group, count"
            ]
          },
          {
            "question": "The gap in days since each student's previous order",
            "picks": [
              "one order",
              "previous order of that student",
              "subtract the dates"
            ]
          },
          {
            "question": "Seven day average of takings",
            "picks": [
              "one day",
              "this day and 6 before",
              "divide, skip the first 6"
            ]
          }
        ]
      },
      {
        "kind": "sql",
        "heading": "Ties add up together",
        "intro": "With `ORDER BY ordered_on`, look at `loose`. Rows of one day all show the same number.",
        "query": "SELECT id, ordered_on, quantity,\n  SUM(quantity) OVER (ORDER BY ordered_on) AS loose,\n  SUM(quantity) OVER (ORDER BY ordered_on, id) AS strict\nFROM orders\nORDER BY ordered_on, id;",
        "notes": [
          {
            "part": "Default frame",
            "text": "is every row up to the current value, so tied rows are included together."
          },
          {
            "part": "A unique second column",
            "text": "gives one step per row."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Rows are not days",
        "body": "`ROWS BETWEEN 2 PRECEDING` counts rows. If the canteen is shut on a day, there is no row for it, and \"3 rows\" covers more than 3 days. The query runs with no error and answers a different question. It is only safe when every day has a row. The same goes for LAG: the previous row may be a week ago."
      },
      {
        "kind": "text",
        "heading": "Unbroken runs",
        "body": "Number the days that pass the test with ROW_NUMBER. Now subtract that number from something that goes up by exactly 1 each step, such as an id or a day count. Inside one unbroken run both rise together, so the difference stays the same. A gap makes it jump. Group by the difference and count."
      },
      {
        "kind": "sql",
        "heading": "Runs of busy days",
        "intro": "Days with at least 4 items. `julianday` turns a date into a day number, so it rises by 1 each day.",
        "query": "WITH days AS (\n  SELECT ordered_on FROM orders\n  GROUP BY ordered_on HAVING SUM(quantity) >= 4\n),\ng AS (\n  SELECT ordered_on,\n    julianday(ordered_on) - ROW_NUMBER() OVER (ORDER BY ordered_on) AS run\n  FROM days\n)\nSELECT MIN(ordered_on) AS first_day, COUNT(*) AS length\nFROM g\nGROUP BY run\nHAVING COUNT(*) >= 3;"
      },
      {
        "kind": "text",
        "heading": "NULL and division",
        "body": "SUM skips NULL values, so a missing amount counts as nothing and the total stays quiet about it. LAG on the first row gives NULL, and any comparison with NULL is false, so that row drops out. `LAG(x, 1, 0)` gives 0 instead.\n\nIn PostgreSQL, a whole number divided by a whole number drops the fraction. SQLite does the same. MySQL does not. Write `/ 7.0` or multiply by 1.0.\n\nAll three support these window functions and ROWS frames. MySQL needs version 8."
      },
      {
        "kind": "check",
        "question": "Days 1, 2 and 5 have rows. What does a 3-row sum on day 5 add?",
        "options": [
          "Days 3, 4 and 5",
          "Days 1, 2 and 5",
          "Day 5 only"
        ],
        "answer": 1,
        "why": "A ROWS frame counts rows, not dates. The two rows before day 5 are days 1 and 2."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: days since the last order",
        "task": "For each order by student 1, show **id** and the number of days since that student's previous order, or NULL for the first. List by id.",
        "hint": "LAG of julianday of the date, inside the student.",
        "answer": "SELECT id,\n  julianday(ordered_on) - julianday(LAG(ordered_on) OVER (ORDER BY ordered_on, id)) AS gap\nFROM orders\nWHERE student_id = 1\nORDER BY id;",
        "ordered": true
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: runs of ids",
        "task": "Find runs of 3 or more orders with consecutive ids, all with quantity 1. Show the first id and the length of each run.",
        "hint": "Keep quantity 1 rows, then use id minus ROW_NUMBER.",
        "answer": "WITH g AS (\n  SELECT id, id - ROW_NUMBER() OVER (ORDER BY id) AS run\n  FROM orders WHERE quantity = 1\n)\nSELECT MIN(id) AS first_id, COUNT(*) AS length\nFROM g GROUP BY run HAVING COUNT(*) >= 3;"
      }
    ]
  }
};
