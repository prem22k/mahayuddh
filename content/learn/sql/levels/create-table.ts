import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Turn a sentence about the real world into a table whose rules refuse bad rows.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A design question gives you a story. Three choices turn it into a table.",
        same: [
          "**Say what one row is.** One sentence, such as \"one student present on one day\".",
          "**List columns** with a type for each.",
          "**Turn every \"must\" and \"never\" into a rule.**",
          "**Test** with one row that should be refused.",
        ],
        decide: ["One row is", "Columns", "Rules"],
        rows: [
          { question: "Attendance: at most once a day", picks: ["a student on a day", "student_id, day", "the pair is unique"] },
          { question: "Each student rates an item from 1 to 5", picks: ["a student's rating of an item", "student_id, item_id, stars", "the pair is unique, stars 1 to 5"] },
          { question: "Coupons with their own codes", picks: ["one coupon", "code, percent, used", "code unique, used starts at 0"] },
          { question: "Students join several clubs", picks: ["one membership", "student_id, club_id", "both must exist, pair unique"] },
        ],
      },
      {
        kind: "text",
        heading: "Rules you have not met",
        body: `\`CHECK (stars BETWEEN 1 AND 5)\` refuses a row when the test is false. \`DEFAULT 0\` fills a column you leave out of an INSERT. It does not refuse anything.

\`UNIQUE (student_id, item_id)\`, written on its own line, is about the **pair**. A student may rate many items and an item may have many raters. Only the same two together may not repeat. Writing UNIQUE next to each column would allow one rating per student in the whole table, which is wrong.`,
      },
      {
        kind: "sql",
        heading: "A ratings table",
        intro: "`INSERT OR IGNORE` is SQLite's way to skip a row that breaks a rule, so you can see which rows got in. Rows 2 and 3 are refused. Change `OR IGNORE` to nothing to read the error.",
        query: "CREATE TABLE ratings (\n  student_id INTEGER NOT NULL,\n  item_id INTEGER NOT NULL,\n  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),\n  seen INTEGER DEFAULT 0,\n  UNIQUE (student_id, item_id)\n);\nINSERT INTO ratings (student_id, item_id, stars) VALUES (1, 1, 5);\nINSERT OR IGNORE INTO ratings (student_id, item_id, stars) VALUES (1, 1, 2);\nINSERT OR IGNORE INTO ratings (student_id, item_id, stars) VALUES (2, 1, 9);\nINSERT INTO ratings (student_id, item_id, stars) VALUES (1, 2, 4);\nSELECT * FROM ratings;",
      },
      {
        kind: "text",
        heading: "A second row: many to many",
        body: `A student joins many clubs, and a club has many students. Neither table can hold that in one column. Make a third table with \`student_id\` and \`club_id\`, one row for each membership. It is often called a **link table**.

Its rules: both columns NOT NULL, each with a FOREIGN KEY, and \`PRIMARY KEY (student_id, club_id)\`, so nobody joins the same club twice.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What does one row stand for?",
          "What columns does that one thing have? Don't store what you can work out, such as a total.",
          "Which column, or set of columns, can never repeat?",
          "Which columns can never be empty?",
          "Which values must exist in another table? Which have a range?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "UNIQUE on two columns separately, when you meant the pair.",
          "A list in one cell, like \"Chess, Music\". You cannot test or join it cleanly.",
          "Trusting DEFAULT to stop NULL. An insert that names the column and gives NULL still stores NULL.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Attendance",
        task: "Make `attendance` with `student_id` (integer) and `day` (text), both never empty, and the pair never repeated. Then add one row: student 1 on '2026-08-03'.",
        hint: "The pair rule goes on its own line: `UNIQUE (student_id, day)`.",
        answer: "CREATE TABLE attendance (\n  student_id INTEGER NOT NULL,\n  day TEXT NOT NULL,\n  UNIQUE (student_id, day)\n);\nINSERT INTO attendance VALUES (1, '2026-08-03');",
        look: "INSERT OR IGNORE INTO attendance VALUES (1, '2026-08-03'), (1, '2026-08-04'), (2, '2026-08-03'), (NULL, '2026-08-05'), (3, NULL);\nSELECT * FROM attendance ORDER BY student_id, day;",
      },
      {
        kind: "sqltask",
        heading: "Coupons",
        task: "Make `coupons` with `code` (text, primary key, never empty), `percent` (integer from 1 to 50, never empty) and `used` (integer that starts at 0). Add the code 'TEA10' with 10 percent, giving no value for `used`.",
        hint: "Use CHECK and DEFAULT. Name the two columns in the INSERT.",
        answer: "CREATE TABLE coupons (\n  code TEXT NOT NULL PRIMARY KEY,\n  percent INTEGER NOT NULL CHECK (percent BETWEEN 1 AND 50),\n  used INTEGER DEFAULT 0\n);\nINSERT INTO coupons (code, percent) VALUES ('TEA10', 10);",
        look: "INSERT OR IGNORE INTO coupons (code, percent) VALUES ('TEA10', 20), ('BIG', 90), ('NONE', 0), ('OK', 50), (NULL, 5);\nSELECT * FROM coupons ORDER BY code;",
      },
    ],
  },
  advanced: {
    intro: "Rules that let bad rows through without a word, and how databases differ.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "Ask of every rule: what does it do with NULL, and what happens when a row it points to goes away?",
        same: ["Say what one row is.", "Write the rules.", "Try NULL, a repeat and a deleted parent."],
        decide: ["Rule", "Hole in it", "Fix"],
        rows: [
          { question: "Stars must be 1 to 5", picks: ["CHECK", "NULL passes", "add NOT NULL"] },
          { question: "One account per phone number", picks: ["UNIQUE", "many NULL phones pass", "add NOT NULL if a phone is required"] },
          { question: "Deleting a student removes their memberships", picks: ["FOREIGN KEY", "by default the delete is refused", "ON DELETE CASCADE"] },
          { question: "Copy a table to work on", picks: ["CREATE TABLE AS", "keys and rules are not copied", "write the CREATE TABLE yourself"] },
        ],
      },
      {
        kind: "text",
        heading: "NULL slips through",
        body: `A CHECK refuses only when its test is **false**. With NULL the test is unknown, not false, so the row gets in. UNIQUE also lets several NULLs in, because one unknown value is not known to equal another. This holds in SQLite, MySQL and PostgreSQL. If the value is required, say NOT NULL.`,
      },
      {
        kind: "sql",
        heading: "See both holes",
        intro: "Three rows get in. Add NOT NULL to `phone` and read the error.",
        query: "CREATE TABLE accounts (\n  phone TEXT UNIQUE,\n  age INTEGER CHECK (age >= 17)\n);\nINSERT INTO accounts VALUES (NULL, 20);\nINSERT INTO accounts VALUES (NULL, NULL);\nINSERT INTO accounts VALUES ('99', NULL);\nSELECT * FROM accounts;",
      },
      {
        kind: "text",
        heading: "When the parent goes",
        body: `A FOREIGN KEY also guards the other side. You cannot delete a student that a membership still points to. \`ON DELETE CASCADE\` deletes those memberships too. \`ON DELETE SET NULL\` keeps them and empties the column.`,
      },
      {
        kind: "sql",
        heading: "Cascade",
        intro: "Deleting student 1 takes one membership with it. SQLite needs the PRAGMA line.",
        query: "PRAGMA foreign_keys = ON;\nCREATE TABLE members (\n  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,\n  club TEXT NOT NULL\n);\nINSERT INTO members VALUES (1, 'Chess'), (2, 'Music');\nDELETE FROM orders WHERE student_id = 1;\nDELETE FROM students WHERE id = 1;\nSELECT * FROM members;",
        notes: [
          { part: "The first DELETE", text: "is needed because `orders` points to students without CASCADE." },
          { part: "REFERENCES beside the column", text: "works here and in PostgreSQL. MySQL before version 9 ignores it, so use a separate FOREIGN KEY line." },
        ],
      },
      {
        kind: "list",
        heading: "Differences that matter",
        items: [
          "Self-numbering ids: MySQL `AUTO_INCREMENT`, PostgreSQL `GENERATED ALWAYS AS IDENTITY`, SQLite `INTEGER PRIMARY KEY`.",
          "SQLite stores text in a number column unless the table ends with the word `STRICT`.",
          "MySQL enforces CHECK only from version 8.0.16.",
          "SQLite lets a text primary key hold NULL, so write NOT NULL. PostgreSQL and MySQL do not allow it.",
          "To add a column later: `ALTER TABLE accounts ADD COLUMN city TEXT`.",
        ],
      },
      {
        kind: "sqltask",
        heading: "No holes",
        task: "Make `ratings` with `item_id` (integer) and `stars` (integer 1 to 5). Neither may be empty. Add one row: item 1, 4 stars.",
        hint: "CHECK alone lets NULL in.",
        answer: "CREATE TABLE ratings (\n  item_id INTEGER NOT NULL,\n  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5)\n);\nINSERT INTO ratings VALUES (1, 4);",
        look: "INSERT OR IGNORE INTO ratings VALUES (2, NULL), (NULL, 3), (3, 6), (4, 5);\nSELECT * FROM ratings ORDER BY item_id;",
      },
      {
        kind: "sqltask",
        heading: "Keep the history",
        task: "Turn foreign keys on. Make `notes` with `student_id` (may be empty, points to students, emptied when the student is deleted) and `note` (text). Add student 5 with 'hello', then delete student 5.",
        hint: "`REFERENCES students(id) ON DELETE SET NULL`. Student 5 has no orders.",
        answer: "PRAGMA foreign_keys = ON;\nCREATE TABLE notes (\n  student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,\n  note TEXT\n);\nINSERT INTO notes VALUES (5, 'hello');\nDELETE FROM students WHERE id = 5;",
        look: "SELECT * FROM notes;",
      },
    ],
  },
};
