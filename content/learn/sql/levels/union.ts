import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  "intermediate": {
    "intro": "Stack queries to make labelled lists, turn columns into rows, and keep empty categories.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "The pattern: write one SELECT per piece, then stack",
        "intro": "When one SELECT can't give all the rows, write several of the same shape.",
        "same": [
          "Write one SELECT for each piece.",
          "Give every piece the same columns in the same order.",
          "Stack them, then sort or group the whole result."
        ],
        "decide": [
          "The pieces",
          "Label column",
          "Keep repeats?"
        ],
        "rows": [
          {
            "question": "Who is missing a city or has never ordered",
            "picks": [
              "no city; no order",
              "none, only ids",
              "no, UNION"
            ]
          },
          {
            "question": "Count of cheap, middle and dear items, zeros included",
            "picks": [
              "one per price band",
              "the band name",
              "yes, UNION ALL"
            ]
          },
          {
            "question": "Turn drink, snack and meal columns into rows",
            "picks": [
              "one per column",
              "the column's name",
              "yes, UNION ALL"
            ]
          },
          {
            "question": "Which id appears most across two columns",
            "picks": [
              "one per column",
              "none",
              "yes, UNION ALL, then group"
            ]
          }
        ]
      },
      {
        "kind": "text",
        "heading": "A real question",
        "body": "**How many items are cheap (under 20), middle (20 to 50) and dear (over 50)? Show all three, even if one is zero.**\n\nGROUP BY can't show a band with no rows, because it only makes groups from rows that exist. So write one counting SELECT per band. `COUNT(*)` without GROUP BY always returns one row, even when it counts nothing."
      },
      {
        "kind": "sql",
        "heading": "Three fixed rows",
        "intro": "Change `price > 50` to `price > 100` and watch the dear row stay, with 0.",
        "query": "SELECT 'cheap' AS band, COUNT(*) AS n FROM items WHERE price < 20\nUNION ALL\nSELECT 'middle', COUNT(*) FROM items WHERE price BETWEEN 20 AND 50\nUNION ALL\nSELECT 'dear', COUNT(*) FROM items WHERE price > 50;",
        "notes": [
          {
            "part": "The label",
            "text": "is text you type, so each row says which band it is."
          },
          {
            "part": "UNION ALL",
            "text": "keeps every row. Two bands with the same count must both stay."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Why it works",
        "body": "Each SELECT answers one small question by itself. Stacking only puts the answers under each other. The column names come from the first one."
      },
      {
        "kind": "sql",
        "heading": "A second one: columns into rows",
        "intro": "A **column into row** question gives you one wide row and wants several thin rows. Here `wide` counts each kind in its own column. Each SELECT below takes one column.",
        "query": "WITH wide AS (\n  SELECT\n    SUM(CASE WHEN kind = 'drink' THEN 1 ELSE 0 END) AS drink,\n    SUM(CASE WHEN kind = 'snack' THEN 1 ELSE 0 END) AS snack,\n    SUM(CASE WHEN kind = 'meal' THEN 1 ELSE 0 END) AS meal\n  FROM items\n)\nSELECT 'drink' AS kind, drink AS n FROM wide\nUNION ALL\nSELECT 'snack', snack FROM wide\nUNION ALL\nSELECT 'meal', meal FROM wide;"
      },
      {
        "kind": "list",
        "heading": "When you meet a new question",
        "items": [
          "Does the answer need rows that may not exist, or one column made from several? Then stack.",
          "List the pieces in words.",
          "Write the first SELECT and check it alone.",
          "Copy it for the others, keeping column count and order.",
          "Can two rows be equal and both matter? Use UNION ALL. Should each value appear once? Use UNION.",
          "To count or sort the result, put the stack in a WITH step."
        ],
        "ordered": true
      },
      {
        "kind": "list",
        "heading": "Easy mistakes",
        "items": [
          "Using UNION before counting. It removes repeats you wanted to count.",
          "Swapping the order of columns in one piece.",
          "Writing ORDER BY after the first piece instead of the last."
        ]
      },
      {
        "kind": "check",
        "question": "Two price bands each contain 2 items. You select only the count, joined by UNION. How many rows appear for those two?",
        "options": [
          "2",
          "1",
          "4"
        ],
        "answer": 1,
        "why": "UNION removes equal rows, and both rows are just 2. Add the label, or use UNION ALL."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: busiest id",
        "task": "Count how often each id appears as either a **student_id** or an **item_id** in orders, and show the one id with the most, with its count. If tied, the smaller id.",
        "hint": "Stack both columns with UNION ALL inside a WITH step, then group.",
        "answer": "WITH ids AS (\n  SELECT student_id AS id FROM orders\n  UNION ALL\n  SELECT item_id FROM orders\n)\nSELECT id, COUNT(*) AS n FROM ids GROUP BY id ORDER BY n DESC, id LIMIT 1;",
        "ordered": true
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: two kinds of missing",
        "task": "Make one list of names with a **why** column: students with no city get 'no city', students with no order get 'no order'. List by name, then why.",
        "hint": "Two SELECTs from students.",
        "answer": "SELECT name, 'no city' AS why FROM students WHERE city IS NULL\nUNION ALL\nSELECT name, 'no order' FROM students WHERE id NOT IN (SELECT student_id FROM orders)\nORDER BY name, why;",
        "ordered": true
      }
    ]
  },
  "advanced": {
    "intro": "How stacking removes more than you expect, and how to sort or limit one piece alone.",
    "blocks": [
      {
        "kind": "recipe",
        "heading": "Harder questions, same choices",
        "intro": "Harder ones stack first and then work on the stack.",
        "same": [
          "Write the pieces.",
          "Stack inside a WITH step or a subquery.",
          "Group, rank or sort the stack."
        ],
        "decide": [
          "The pieces",
          "Label column",
          "Keep repeats?"
        ],
        "rows": [
          {
            "question": "Top buyer's name, then top item's name",
            "picks": [
              "one winner each",
              "none",
              "yes, UNION ALL"
            ]
          },
          {
            "question": "Each person's total from orders placed and items given free",
            "picks": [
              "one per source",
              "none",
              "yes, UNION ALL, then SUM"
            ]
          },
          {
            "question": "Every id from two lists with their values, blanks for missing",
            "picks": [
              "left join one way; rows only in the other",
              "none",
              "yes, UNION ALL"
            ]
          },
          {
            "question": "Cities with a student in year 1 or year 3, once each",
            "picks": [
              "one per year",
              "none",
              "no, UNION"
            ]
          }
        ]
      },
      {
        "kind": "text",
        "heading": "UNION removes repeats inside one piece too",
        "body": "UNION removes equal rows from the whole result, including two that came from the same SELECT. Two payments of 20 from one query become one. It also treats two NULLs as equal, so several NULL cities become one. Use UNION ALL before any SUM or COUNT."
      },
      {
        "kind": "sql",
        "heading": "See what disappears",
        "intro": "Count the rows. Then change UNION to UNION ALL.",
        "query": "SELECT quantity FROM orders WHERE ordered_on = '2026-08-03'\nUNION\nSELECT quantity FROM orders WHERE ordered_on = '2026-08-04';"
      },
      {
        "kind": "text",
        "heading": "Sorting or limiting one piece",
        "body": "One ORDER BY is allowed, at the end. For a top one inside a piece, wrap that piece as a subquery, `SELECT * FROM (... ORDER BY ... LIMIT 1)`. MySQL and PostgreSQL also accept the piece in parentheses. SQLite does not."
      },
      {
        "kind": "sql",
        "heading": "Two winners in one column",
        "intro": "The student with most orders, then the item ordered most often. Ties go to the earlier name.",
        "query": "SELECT result FROM (\n  SELECT students.name AS result\n  FROM orders JOIN students ON students.id = orders.student_id\n  GROUP BY students.id, students.name\n  ORDER BY COUNT(*) DESC, students.name\n  LIMIT 1\n)\nUNION ALL\nSELECT result FROM (\n  SELECT items.name AS result\n  FROM orders JOIN items ON items.id = orders.item_id\n  GROUP BY items.id, items.name\n  ORDER BY COUNT(*) DESC, items.name\n  LIMIT 1\n);",
        "notes": [
          {
            "part": "UNION ALL",
            "text": "matters. A student and an item could share a name, and both rows must stay."
          }
        ]
      },
      {
        "kind": "text",
        "heading": "Types and other set words",
        "body": "The columns are matched by position, not by name. SQLite lets you stack text under numbers. PostgreSQL gives an error. MySQL converts to text.\n\n**INTERSECT** keeps rows found in both queries. **EXCEPT** keeps rows in the first and not the second. Both remove repeats. PostgreSQL has them. MySQL has them from version 8.0.31. In older MySQL, use IN or NOT IN.\n\nMySQL has no FULL OUTER JOIN. A LEFT JOIN stacked with the rows found only on the other side does the same job."
      },
      {
        "kind": "check",
        "question": "Query A gives 20, 20. Query B gives 20. How many rows does A UNION B give?",
        "options": [
          "3",
          "2",
          "1"
        ],
        "answer": 2,
        "why": "UNION removes all repeats, including the two from A."
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: ordered one day, not the other",
        "task": "Show each **student_id** who ordered on 3 August 2026 and not on 4 August 2026. Use EXCEPT.",
        "hint": "Two SELECTs with EXCEPT between them.",
        "answer": "SELECT student_id FROM orders WHERE ordered_on = '2026-08-03'\nEXCEPT\nSELECT student_id FROM orders WHERE ordered_on = '2026-08-04';"
      },
      {
        "kind": "sqltask",
        "heading": "Your turn: all money by student",
        "task": "Count each order's money, and give every student an extra row of 5 as a welcome credit. Show **student_id** and the total per student for students 1 to 3. List by id.",
        "hint": "Stack the order money and the credits, then group.",
        "answer": "WITH all_money AS (\n  SELECT student_id, quantity * price AS money\n  FROM orders JOIN items ON items.id = orders.item_id\n  UNION ALL\n  SELECT id, 5 FROM students\n)\nSELECT student_id, SUM(money) AS total FROM all_money\nWHERE student_id <= 3 GROUP BY student_id ORDER BY student_id;",
        "ordered": true
      }
    ]
  }
};
