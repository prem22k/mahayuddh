import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "which-database",
  title: "Which database for which job",
  summary: "Know what each kind of database is good at, and why you start with only one.",
  blocks: [
    {
      kind: "text",
      heading: "The college fest needs an app",
      body: `The canteen's students are now running the college fest, and they will sell passes in an app. The app needs a database to remember everything.

They start with the kind you know: tables, linked by ids. It is called a **relational database**. This is their table of events. Antakshari has one seat left.`,
    },
    { kind: "table", table: "events" },
    {
      kind: "sql",
      heading: "Two changes, both or neither",
      intro: `Meera, student 3, buys that seat. Two things must change: \`events\` has one seat fewer, and \`passes\` gets a new row. If the power goes off in between, the seat is gone and Meera has no pass.

Between \`BEGIN\` and \`COMMIT\`, the database makes both changes or neither. This is a **transaction**. Run it and find student 3. Then change \`COMMIT\` to \`ROLLBACK\`, which means cancel: the pass is gone and the seat is back.`,
      query: "BEGIN;\nUPDATE events\nSET seats_left =\n  seats_left - 1\nWHERE id = 1;\nINSERT INTO passes\n  (student_id, event_id)\nVALUES (3, 1);\nCOMMIT;\nSELECT p.student_id,\n  e.name, e.seats_left\nFROM passes AS p\nJOIN events AS e\n  ON e.id = p.event_id;",
      notes: [{ part: "What tables do best", text: "They keep facts right when several must change together." }],
    },
    {
      kind: "text",
      heading: "The same question, again and again",
      body: `On booking night, every phone in the hostel asks the database one small question: how many seats are left? With enough phones, everything gets slow.

You could write the number on the hostel notice board. A **key-value store** is a database that works like that board. You look up a **key**, such as \`rangoli seats\`, and get its **value**, such as 12, very fast.

A key can have a timer. When the time is up, the store removes it.`,
    },
    {
      kind: "cells",
      caption: "Rangoli seats, with a 30 second timer",
      cells: ["12", "empty"],
      cellLabels: ["the table", "the board"],
      readouts: ["Clock", "Table asked"],
      steps: [
        { lit: [1], values: ["9:00:00", "0 times"], note: "The first phone opens the app. The board is empty." },
        { cells: ["12", "12"], lit: [0, 1], values: ["9:00:00", "1 time"], note: "So the app asks the table, and writes 12 on the board with a 30 second timer." },
        { cells: ["12", "12"], lit: [1], values: ["9:00:10", "1 time"], note: "300 more phones read the board." },
        { cells: ["10", "12"], lit: [0], values: ["9:00:20", "1 time"], note: "Two seats are sold. The table says 10, the board still says 12. That is fine for a number people only look at." },
        { cells: ["10", "empty"], lit: [1], values: ["9:00:30", "1 time"], note: "The timer ends, and the store removes the number." },
        { cells: ["10", "10"], lit: [0, 1], values: ["9:00:31", "2 times"], note: "The next phone finds it empty, so the app asks the table again." },
      ],
    },
    {
      kind: "check",
      question: "Which of these can safely read the board instead of the table?",
      options: ["Selling the last seat", "Showing seats left on the home screen", "Checking whether a student has paid"],
      answer: 1,
      why: "The board can be 30 seconds old. That is fine for a number people only look at. Selling and paying need the fact as it is now.",
    },
    {
      kind: "sql",
      heading: "One name, many spellings",
      intro: "Everyone writes Antakshari a little differently in English letters. One student types `antakshri`. Run it, then correct the spelling and run it again.",
      query: "SELECT name, seats_left\nFROM events\nWHERE name\n  LIKE '%antakshri%';",
      notes: [
        { part: "LIKE", text: "needs every letter to match." },
        { part: "The kind made for this", text: "is a **search engine**. It searches the words in your own app, as Google searches the web. It can accept one or two wrong letters, so `antakshri` still finds Antakshari." },
      ],
    },
    {
      kind: "words",
      heading: "Three more jobs",
      items: [
        { word: "A different form for every event", meaning: "Box cricket needs overs, singing needs minutes. A **document database** keeps each event as its own form." },
        { word: "A friend of a friend", meaning: "Asha's band needs a drummer, so Asha asks friends, then their friends. A **graph database** follows links between people." },
        { word: "Lines that never stop", meaning: "A chat for millions of people gets new lines all day. A **wide-column store** spreads them over many computers." },
      ],
    },
    {
      kind: "text",
      heading: "So do they need six databases?",
      body: `No. For one college, one relational database can do all of these jobs. The advanced level shows how.

Every extra database is one more thing to pay for, back up, and repair at night. The same fact also sits in two places that can disagree, as the table and the board did.

So start with the relational one. Add another kind only when you can name the job that has become too slow or too hard. A big company using it is not a reason.`,
    },
    {
      kind: "recipe",
      heading: "The steps for any new job",
      intro: "The examples are names you will hear.",
      same: ["Say in one sentence what the app will do most.", "If your tables do that well, stop there.", "If not, pick the kind made for it. Keep facts that must be right in the tables."],
      decide: ["What it does most", "Kind", "Example"],
      rows: [
        { question: "Sell a pass", picks: ["changes two facts together", "relational", "PostgreSQL, MySQL, SQLite"] },
        { question: "Show seats left on every phone", picks: ["reads one value by its key", "key-value", "Redis"] },
        { question: "Find an event by its name", picks: ["looks for words, spelled any way", "search engine", "Elasticsearch"] },
        { question: "Keep a form for every event", picks: ["opens one whole form", "document", "MongoDB"] },
        { question: "Find a drummer through friends", picks: ["follows links, step after step", "graph", "Neo4j"] },
        { question: "Keep a chat for millions of people", picks: ["adds messages, reads the newest", "wide-column", "Cassandra"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Your turn: sell a seat",
      task: "Kabir, student 4, buys a pass for Rangoli, event 2. In one transaction, take one seat away from the event and add a row to `passes`. The page checks only the rows, so check the `BEGIN` and `COMMIT` yourself.",
      hint: "Use the shape of the first query. Only the ids change.",
      answer: "BEGIN;\nUPDATE events\nSET seats_left =\n  seats_left - 1\nWHERE id = 2;\nINSERT INTO passes\n  (student_id, event_id)\nVALUES (4, 2);\nCOMMIT;",
      // BEGIN fails while the reader's own is still open, so an answer without COMMIT isn't marked right.
      look: "BEGIN;\nSELECT e.id, e.seats_left, p.student_id\nFROM events AS e\nLEFT JOIN passes AS p ON p.event_id = e.id\nORDER BY e.id, p.student_id;",
    },
  ],
};
