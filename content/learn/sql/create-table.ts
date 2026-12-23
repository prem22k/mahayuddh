import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "create-table",
  title: "Making your own table",
  summary: "Create a table and set rules that keep bad rows out.",
  blocks: [
    {
      kind: "text",
      heading: "A list for the cricket club",
      body: `Students want to join the canteen's cricket club, and there's no table for that yet. **CREATE TABLE** makes one. You give each column a name and a **type**, which says what sort of value goes in it.

You can also give rules. The database then refuses any row that breaks one, so a mistake is stopped when it's typed, not found months later.`,
    },
    {
      kind: "words",
      heading: "Types and rules",
      items: [
        { word: "INTEGER", meaning: "A whole number." },
        { word: "VARCHAR(50)", meaning: "Text of up to 50 characters." },
        { word: "DECIMAL(8,2)", meaning: "A number with 2 digits after the point, good for money." },
        { word: "DATE", meaning: "A date." },
        { word: "PRIMARY KEY", meaning: "The column that tells rows apart. No repeats." },
        { word: "NOT NULL", meaning: "This column can't be left empty." },
        { word: "UNIQUE", meaning: "No two rows may have the same value here." },
        { word: "FOREIGN KEY", meaning: "The value must be one that exists in another table." },
      ],
    },
    {
      kind: "sql",
      heading: "Create, fill, read",
      intro: "Run it. Then change `'A12'` to `'B07'` and run again: the database refuses, because that shirt is taken.",
      query: "CREATE TABLE members (\n  id INTEGER PRIMARY KEY,\n  student_id INTEGER NOT NULL,\n  shirt VARCHAR(10) UNIQUE,\n  FOREIGN KEY (student_id) REFERENCES students(id)\n);\nINSERT INTO members VALUES (1, 2, 'B07');\nINSERT INTO members (id, student_id) VALUES (2, 4);\nINSERT INTO members VALUES (3, 6, 'A12');\nSELECT * FROM members;",
      notes: [
        { part: "Row 2", text: "gave no shirt, so it's NULL. UNIQUE allows that, and NOT NULL wasn't asked for on `shirt`." },
        { part: "FOREIGN KEY", text: "says every `student_id` must be an id in `students`." },
        { part: "SQLite", text: "is relaxed: it lets text into a number column and ignores the 10 in VARCHAR(10). MySQL and PostgreSQL are stricter." },
      ],
    },
    {
      kind: "sql",
      heading: "A rule that protects",
      intro: "Run it, then change 5 to 99. There is no student 99, so it fails. SQLite checks foreign keys only when the first line here asks it to. MySQL and PostgreSQL don't need that line.",
      query: "PRAGMA foreign_keys = ON;\nCREATE TABLE members (\n  id INTEGER PRIMARY KEY,\n  student_id INTEGER NOT NULL,\n  FOREIGN KEY (student_id) REFERENCES students(id)\n);\nINSERT INTO members VALUES (1, 5);\nSELECT * FROM members;",
    },
    {
      kind: "check",
      question: "A column is declared UNIQUE but not NOT NULL. Which insert does it refuse?",
      options: ["One that leaves the column empty", "One that repeats a value already there", "One with a value longer than the others"],
      answer: 1,
      why: "UNIQUE is only about repeats. Stopping empty values is the job of NOT NULL.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "A comma after the last column or rule, before the closing bracket.",
        "Using FLOAT for money. It stores close values, not exact ones. Use DECIMAL or whole paise.",
        "Writing `REFERENCES` next to the column in MySQL. Many versions accept it and check nothing. Use the FOREIGN KEY line.",
        "Expecting CREATE TABLE to add to an existing table. If the name is taken, it's an error.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps for any new table",
      intro: "Before typing, decide these three things.",
      same: ["Say what one row stands for.", "Write each column with its type.", "Add the rules that stop bad rows.", "Try one good row and one bad row."],
      decide: ["Columns", "What tells rows apart", "Rules"],
      rows: [
        { question: "Members of the cricket club", picks: ["student and shirt", "a member id", "each shirt used once"] },
        { question: "The list of clubs", picks: ["name of the club", "a club id", "a name is needed, no repeats"] },
        { question: "Books a student has borrowed", picks: ["student, book title, date", "a loan id", "the student must exist"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Make a table `clubs` with two columns: `id` (integer, primary key) and `name` (VARCHAR(30), can't be empty, no repeats). Then add the clubs 1 'Chess' and 2 'Music'.",
      hint: "`name` needs both NOT NULL and UNIQUE, written one after the other. Then two INSERTs.",
      answer: "CREATE TABLE clubs (\n  id INTEGER PRIMARY KEY,\n  name VARCHAR(30) NOT NULL UNIQUE\n);\nINSERT INTO clubs VALUES (1, 'Chess'), (2, 'Music');",
      // The extra rows only get in when a rule is missing.
      look: "INSERT OR IGNORE INTO clubs VALUES (1, 'Go'), (3, 'Chess'), (4, NULL);\nSELECT id, name FROM clubs ORDER BY id;",
    },
  ],
};
