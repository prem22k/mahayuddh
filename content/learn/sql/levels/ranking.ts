import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  "intermediate": {
    "intro": "Keep the best rows inside each group, and choose what happens to ties.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "The pattern: number the rows, then keep some",
        "intro": "Most \"best in each group\" questions use the same steps. Three choices change.",
        "same": [
          "Get one row for each thing you want to compare. Join or group first if needed.",
          "Number the rows with a window function, in a WITH step.",
          "In the outer query, keep the numbers you want."
        ],
        "decide": [
          "Group (PARTITION BY)",
          "Order (inside OVER)",
          "Function and keep"
        ],
        "rows": [
          {
            "question": "Dearest item of each kind, ties included",
            "picks": [
              "kind",
              "price, high to low",
              "RANK, keep 1"
            ]
          },
          {
            "question": "Second highest price on the whole menu",
            "picks": [
              "none",
              "price, high to low",
              "DENSE_RANK, keep 2"
            ]
          },
          {
            "question": "Latest order of each student, exactly one",
            "picks": [
              "student",
              "date then id, newest first",
              "ROW_NUMBER, keep 1"
            ]
          },
          {
            "question": "Top two spenders in each city",
            "picks": [
              "city",
              "total spent, high to low",
              "DENSE_RANK, keep 1 and 2"
            ]
          }
        ]
      },
      {
        "kind": "text",
        "heading": "A real question",
        "body": "An interviewer asks: **who spent the most in each city?**\n\nThe orders table has one row per order, not per student. So first add up each student's spending. Then number students inside each city, biggest first. Then keep number 1.\n\nA **window function** works out a number for each row by looking at a set of rows, and keeps every row. `PARTITION BY city` means: start the numbering again for each city."
      },
      {
        "kind": "sql",
        "heading": "Top spender in each city",
        "intro": "Run it. Then remove `WHERE place = 1` to see every student's place.",
        "query": "WITH spent AS (\n  SELECT students.id, students.name, city, SUM(quantity * price) AS total\n  FROM students\n  JOIN orders ON orders.student_id = students.id\n  JOIN items ON items.id = orders.item_id\n  GROUP BY students.id, students.name, city\n),\nranked AS (\n  SELECT name, city, total,\n    RANK() OVER (PARTITION BY city ORDER BY total DESC) AS place\n  FROM spent\n)\nSELECT city, name, total\nFROM ranked\nWHERE place = 1\nORDER BY city;",
        "notes": [
          {
            "part": "spent",
            "text": "makes one row for each student who has ordered."
          },
          {
            "part": "ranked",
            "text": "adds the place. RANK keeps both students if two tie."
          },
          {
            "part": "WHERE place = 1",
            "text": "must be outside. The database picks rows with WHERE before it works out window functions."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Why it works",
        "body": "After `PARTITION BY`, each city is its own little list. Inside one list the biggest total has nothing above it, so it gets 1. You never look for the maximum yourself.\n\nMeera has no city. The result shows her in a group of her own, with NULL as the city."
      },
      {
        "kind": "text",
        "heading": "A second one, briefly",
        "body": "**Second highest price on the menu.** There is no group, so leave out `PARTITION BY`. Use DENSE_RANK, because two items at the top price must still leave the next price as number 2. Keep `place = 2`. On this menu that is Dosa, at 50."
      },
      {
        "kind": "list",
        "heading": "When you meet a new question",
        "items": [
          "What does one result row stand for: a row, a student, a day?",
          "If it needs adding up first, do that in an earlier WITH step.",
          "Do the words say \"in each\", \"per\" or \"for every\"? That column goes in PARTITION BY.",
          "What makes one row better? That is the ORDER BY inside OVER.",
          "If two tie, should both show? Use RANK or DENSE_RANK. If only one, use ROW_NUMBER and add a tie-breaker column.",
          "Keep the wanted numbers in the outer query."
        ],
        "ordered": true
      },
      {
        "kind": "list",
        "heading": "Easy mistakes",
        "items": [
          "Using ROW_NUMBER when tied rows should both win.",
          "Using RANK for \"second highest\". After a tie at the top there is no number 2.",
          "Grouping by name only. Two students with one name would be merged, so group by id too."
        ]
      },
      {
        "kind": "check",
        "question": "Prices are 80, 80, 50. Which keeps the 50 when you ask for place 2?",
        "options": [
          "RANK",
          "DENSE_RANK",
          "ROW_NUMBER"
        ],
        "answer": 1,
        "why": "RANK gives 1, 1, 3. ROW_NUMBER gives 2 to the second 80. DENSE_RANK gives 1, 1, 2."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: biggest order of each student",
        "task": "For each student who has ordered, show **student_id**, **id** and **quantity** of their order with the largest quantity. If two tie, keep the one with the smaller id. List by student_id.",
        "hint": "Partition by student. Order by quantity downwards, then id.",
        "answer": "WITH r AS (\n  SELECT student_id, id, quantity,\n    ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY quantity DESC, id) AS n\n  FROM orders\n)\nSELECT student_id, id, quantity FROM r WHERE n = 1 ORDER BY student_id;",
        "ordered": true
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: two dearest of each kind",
        "task": "Show **kind**, **name** and **price** of items whose price is among the two highest prices of their kind. List by kind, then price from high to low.",
        "hint": "DENSE_RANK counts different prices.",
        "answer": "WITH r AS (\n  SELECT kind, name, price,\n    DENSE_RANK() OVER (PARTITION BY kind ORDER BY price DESC) AS n\n  FROM items\n)\nSELECT kind, name, price FROM r WHERE n <= 2 ORDER BY kind, price DESC;",
        "ordered": true
      }
    ]
  },
  "advanced": {
    "intro": "Where ranking gives a quietly wrong answer: ties, NULLs, repeated rows and groups with nothing in them.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "Harder questions, same choices",
        "intro": "The steps stay. The work is in preparing the rows.",
        "same": [
          "Make the rows: one per thing to compare.",
          "Number them in a WITH step.",
          "Filter outside."
        ],
        "decide": [
          "Group (PARTITION BY)",
          "Order (inside OVER)",
          "Function and keep"
        ],
        "rows": [
          {
            "question": "Most ordered item of each day, by cups or plates",
            "picks": [
              "day",
              "summed quantity, high to low",
              "RANK, keep 1"
            ]
          },
          {
            "question": "Students who spent above the second biggest spender",
            "picks": [
              "none",
              "total, high to low",
              "DENSE_RANK, keep 1"
            ]
          },
          {
            "question": "Cheapest item of each kind that was ever ordered",
            "picks": [
              "kind",
              "price, low to high",
              "RANK, keep 1, after joining to ordered items"
            ]
          },
          {
            "question": "Each city's biggest spender, counting students who never ordered",
            "picks": [
              "city",
              "total with 0 for none",
              "RANK, keep 1, after a LEFT JOIN"
            ]
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Ties that change between runs",
        "body": "`ROW_NUMBER` must give different numbers to tied rows. Which tied row gets 1 is not promised. The query can pass today and return another student tomorrow. Add a column that cannot repeat, such as `id`, at the end of the ORDER BY."
      },
      {
        "kind": "text",
        "heading": "Rank after grouping, not before",
        "body": "If you join students to orders and rank the joined rows, a student appears once per order. RANK then compares single orders, not totals, and the answer looks reasonable while being wrong. Group first, rank second.\n\nA repeated row does the same harm. Two identical rows both get 1 from RANK, so the result shows the same name twice. Add `DISTINCT` when you want one."
      },
      {
        "kind": "sql",
        "heading": "NULL in the order",
        "intro": "Meera's city is NULL. Run this and see where she lands.",
        "query": "SELECT name, city,\n  RANK() OVER (ORDER BY city DESC) AS place\nFROM students\nORDER BY place, name;",
        "notes": [
          {
            "part": "SQLite and MySQL",
            "text": "treat NULL as the smallest, so with DESC it comes last."
          },
          {
            "part": "PostgreSQL",
            "text": "treats NULL as the largest, so with DESC it gets place 1. Write `ORDER BY city DESC NULLS LAST` there. MySQL has no NULLS LAST."
          },
          {
            "part": "Safe everywhere",
            "text": "filter the NULLs out first with `WHERE city IS NOT NULL`, if the question allows it."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Empty groups vanish",
        "body": "A group with no rows gets no number and no line. After an inner join, Lucknow disappears, because Zoya never ordered. Use LEFT JOIN and `COALESCE(SUM(...), 0)`, which turns a missing total into 0. Then decide: is a total of 0 a real winner? Here Zoya would be first in Lucknow with 0."
      },
      {
        "kind": "sql",
        "heading": "The winner with zero",
        "intro": "Compare this with the inner-join version by changing `LEFT JOIN` to `JOIN`.",
        "query": "WITH spent AS (\n  SELECT students.name, city, COALESCE(SUM(quantity * price), 0) AS total\n  FROM students\n  LEFT JOIN orders ON orders.student_id = students.id\n  LEFT JOIN items ON items.id = orders.item_id\n  GROUP BY students.id, students.name, city\n),\nr AS (\n  SELECT name, city, total,\n    RANK() OVER (PARTITION BY city ORDER BY total DESC) AS place\n  FROM spent\n)\nSELECT city, name, total FROM r WHERE place = 1 ORDER BY city;"
      },
      {
        "kind": "text",
        "heading": "Other databases",
        "body": "MySQL has window functions from version 8. `rank` and `dense_rank` are reserved words there, so a result column with that name needs backticks. PostgreSQL accepts `rank` after AS. Neither lets you use a window function in WHERE, so the WITH step stays. `LIMIT 2` cuts the whole result, not each group."
      },
      {
        "kind": "check",
        "question": "Two students tie for the top total. ROW_NUMBER ordered by total only, keep 1. What happens?",
        "options": [
          "Both show",
          "One shows, and which one is not promised",
          "An error"
        ],
        "answer": 1,
        "why": "ROW_NUMBER never repeats a number, so only one row has 1. Nothing says which."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: busiest item of each day",
        "task": "For each day, show **ordered_on**, **item_id** and the total quantity of the item with the largest total that day. Keep ties. List by date, then item_id.",
        "hint": "Group by date and item first. Then rank inside each date.",
        "answer": "WITH t AS (\n  SELECT ordered_on, item_id, SUM(quantity) AS total\n  FROM orders GROUP BY ordered_on, item_id\n),\nr AS (\n  SELECT ordered_on, item_id, total,\n    RANK() OVER (PARTITION BY ordered_on ORDER BY total DESC) AS n\n  FROM t\n)\nSELECT ordered_on, item_id, total FROM r WHERE n = 1 ORDER BY ordered_on, item_id;",
        "ordered": true
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: smallest year in each city",
        "task": "For each city that is known, show **city** and **name** of the students in the lowest year in that city. Keep ties. List by city, then name.",
        "hint": "Drop NULL cities with IS NOT NULL.",
        "answer": "WITH r AS (\n  SELECT city, name, RANK() OVER (PARTITION BY city ORDER BY year) AS n\n  FROM students WHERE city IS NOT NULL\n)\nSELECT city, name FROM r WHERE n = 1 ORDER BY city, name;",
        "ordered": true
      }
    ]
  }
};
