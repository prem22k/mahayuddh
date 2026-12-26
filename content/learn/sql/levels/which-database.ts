import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Five other kinds of database: the shape of their data, what you ask them, and what you give up. The example is a college fest app.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A question describes a feature. Say how the app reads and writes it, and the kind follows.",
        same: [
          "**Reading.** What does the app already know, and what does it want back?",
          "**Writing.** A few changes, facts that change together, or new lines without end?",
          "**Losing.** Is a slightly old answer fine? What if a crash loses it?",
          "**Your tables.** Can they do it with an index? If so, stop here.",
          "**Name the kind**, and say what you give up.",
        ],
        decide: ["Read", "Written", "Kind"],
        rows: [
          { question: "Sell a pass", picks: ["by id, with joins", "two facts together", "relational"] },
          { question: "Show seats left on every phone", picks: ["one key, its value", "often", "key-value"] },
          { question: "Find an event by its name", picks: ["words, in any spelling", "when an event changes", "search engine"] },
          { question: "Keep a form for every event", picks: ["the whole form at once", "one form at a time", "document"] },
          { question: "Who can introduce me to a drummer?", picks: ["links, step after step", "one link at a time", "graph"] },
          { question: "Keep a chat for millions of people", picks: ["the newest messages of one chat", "new lines all day", "wide-column"] },
        ],
      },
      {
        kind: "words",
        heading: "Key-value: Redis",
        items: [
          { word: "Shape", meaning: "A key and its value, kept in memory (RAM)." },
          { word: "Fast at", meaning: "Fetching a value by its key." },
          { word: "Store and ask", meaning: "`SET seats:2 12 EX 30` keeps 12 under the key `seats:2` for 30 seconds. `GET seats:2` gives it back." },
          { word: "You give up", meaning: "A plain key can't answer \"which events have under 5 seats?\". The data must fit in memory, and with the usual settings a crash can lose the last few minutes." },
        ],
      },
      {
        kind: "words",
        heading: "Search engine: Elasticsearch",
        items: [
          { word: "Shape", meaning: "One document for each event, and an **inverted index**: every word, with the events that have it. The table below is a small one." },
          { word: "Fast at", meaning: "Finding things by their words, best match first." },
          { word: "Store and ask", meaning: "Store each event's id and name. Ask for `antakshri` with `fuzziness` set to `AUTO`. A word longer than five letters may then have two letters wrong." },
          { word: "You give up", meaning: "It is usually a second copy to keep in step. By default, a change shows up in searches after about a second." },
        ],
      },
      { kind: "table", table: "event_words" },
      {
        kind: "words",
        heading: "Document: MongoDB",
        items: [
          { word: "Shape", meaning: "One document for each thing, with named fields." },
          { word: "Fast at", meaning: "Reading or saving one whole thing at once." },
          { word: "Store and ask", meaning: "Store `{ name: \"Box cricket\", team: 6, overs: 5 }`. Another document may have other fields. `db.forms.find({ team: 6 })` finds the forms for teams of six." },
          { word: "You give up", meaning: "Writing each fact once. A judge's phone number in ten forms must be changed ten times." },
        ],
      },
      {
        kind: "sql",
        heading: "Forms inside a table",
        intro: "A table can hold forms too. The text in curly brackets is **JSON**, and `->>` takes one field out of it. Run it: only Box cricket has overs. Then change `overs` to `minutes`.",
        query: "SELECT form ->> 'overs',\n  form\nFROM forms;",
        notes: [
          { part: "NULL", text: "means the form has no such field." },
          { part: "Elsewhere", text: "PostgreSQL writes it the same way on a `jsonb` column. MySQL needs `'$.overs'`." },
        ],
      },
      {
        kind: "words",
        heading: "Graph: Neo4j",
        items: [
          { word: "Shape", meaning: "**Nodes**, such as students, joined by **relationships**, such as KNOWS." },
          { word: "Fast at", meaning: "Following relationships from one node, step after step." },
          { word: "Store and ask", meaning: "`MATCH (:Student {name: 'Asha'})-[:KNOWS]-{1,3}(s {plays: 'drums'}) RETURN s.name` starts at Asha and takes one to three steps." },
          { word: "You give up", meaning: "SQL, because its language is Cypher. For a single step, a join does the same job." },
        ],
      },
      {
        kind: "graph",
        caption: "Asha needs a drummer",
        nodes: [
          { id: "Asha", x: 10, y: 14 },
          { id: "Ravi", x: 34, y: 4 },
          { id: "Meera", x: 34, y: 26 },
          { id: "Arjun", x: 60, y: 4 },
          { id: "Divya", x: 86, y: 4 },
          { id: "Kabir", x: 60, y: 26 },
          { id: "Zoya", x: 86, y: 26 },
        ],
        edges: [["Asha", "Ravi"], ["Asha", "Meera"], ["Ravi", "Arjun"], ["Arjun", "Divya"], ["Kabir", "Zoya"]],
        readouts: ["Steps", "New people"],
        steps: [
          { lit: ["Asha"], values: ["0", "Asha"], note: "Start at Asha. A line means two students know each other." },
          { done: ["Asha"], lit: ["Ravi", "Meera"], path: ["Asha-Ravi", "Asha-Meera"], values: ["1", "Ravi, Meera"], note: "One step: Asha knows Ravi and Meera. Neither plays the drums." },
          { done: ["Asha", "Ravi", "Meera"], lit: ["Arjun"], path: ["Ravi-Arjun"], values: ["2", "Arjun"], note: "Two steps: Ravi knows Arjun. Meera knows nobody new." },
          { done: ["Asha", "Ravi", "Meera", "Arjun"], lit: ["Divya"], path: ["Asha-Ravi", "Ravi-Arjun", "Arjun-Divya"], tags: { Divya: "drums" }, values: ["3", "Divya"], note: "Three steps: Divya plays the drums. The search never reached Kabir or Zoya." },
        ],
      },
      {
        kind: "words",
        heading: "Wide-column: Cassandra",
        items: [
          { word: "Shape", meaning: "Rows in groups. The **partition key** names the group, such as one chat, and decides which computers keep it." },
          { word: "Fast at", meaning: "Taking in new rows, and reading one group in order." },
          { word: "Store and ask", meaning: "Store each message under its chat, newest first. `SELECT * FROM messages WHERE chat = 42 LIMIT 20` reads the last 20." },
          { word: "You give up", meaning: "Joins, and questions you did not plan. \"What did Ravi write today?\" needs a second copy, grouped by sender." },
        ],
      },
      {
        kind: "check",
        question: "A classmate stores passes in Cassandra because it is fast. The app must list passes with the student's name and the event's name. What is the problem?",
        options: ["It is slow at taking in new passes", "It has no joins, so both names must be copied into every pass", "There is none. Fast is what matters"],
        answer: 1,
        why: "The list joins facts from three tables, so passes belong in a relational database.",
      },
      {
        kind: "sqltask",
        heading: "Search by hand",
        task: "A student searches for `solo singing`. From `event_words`, show every event that has at least one of the two words: its **name**, then how many of the two it has, as `matched`. Most words first, then by name.",
        hint: "Keep the rows whose `word` is one of the two. Join `events` for the name, group by event, and count.",
        answer: "SELECT e.name, COUNT(*) AS matched\nFROM event_words AS w\nJOIN events AS e ON e.id = w.event_id\nWHERE w.word IN ('solo', 'singing')\nGROUP BY e.id, e.name\nORDER BY matched DESC, e.name;",
        ordered: true,
      },
      {
        kind: "sqltask",
        heading: "Read the forms",
        task: "Show the **name** and the **minutes** from every form that has a `minutes` field.",
        hint: "A field that isn't there comes back as NULL.",
        answer: "SELECT form ->> 'name' AS name, form ->> 'minutes' AS minutes\nFROM forms\nWHERE form ->> 'minutes' IS NOT NULL;",
      },
    ],
  },
  advanced: {
    intro: "The interview answer: start with one database, name the sign that it is no longer enough, and say what a second one costs.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        intro: "The example is a college fest app that sells passes. On the first day, PostgreSQL holds everything.",
        same: [
          "Keep the facts that must be right in one relational database.",
          "Say what it can already do for the new need.",
          "Name the sign that it is no longer enough.",
          "Add one store for that need, and say how it stays in step.",
        ],
        decide: ["In PostgreSQL", "The sign", "Then add"],
        rows: [
          { question: "Find events, even with a wrong spelling", picks: ["full text search and `pg_trgm`", "search is the main screen, and you keep changing which result comes first", "Elasticsearch (search engine)"] },
          { question: "Keep a form for every event", picks: ["a `jsonb` column", "most of the data is forms, read whole", "MongoDB (document)"] },
          { question: "Show the same numbers to everyone", picks: ["an index, then a read replica", "a few repeated answers are most of the work", "Redis (key-value)"] },
          { question: "Keep a chat that never stops growing", picks: ["one table, split by month", "more new messages than one server can write", "Cassandra (wide-column)"] },
          { question: "Find friends of friends", picks: ["`WITH RECURSIVE`", "following many steps is the main feature, and it is slow", "Neo4j (graph)"] },
        ],
      },
      {
        kind: "words",
        heading: "What PostgreSQL can already do",
        items: [
          { word: "The last seat", meaning: "Two people press Pay in the same second. With `UPDATE ... WHERE seats_left > 0`, the second one waits, checks again and changes nothing. The app then refuses the sale." },
          { word: "Forms", meaning: "A `jsonb` column holds JSON, text such as `{\"team\": 6}`. An index can cover the fields inside." },
          { word: "Search", meaning: "Full text search treats sing and singing as one word. The `pg_trgm` extension compares three letters at a time, so `antakshri` is close to Antakshari." },
          { word: "Many readers", meaning: "A **read replica** is a full copy that only answers reads. It is usually a moment behind, so a new pass may be missing." },
          { word: "Big tables", meaning: "**Partitioning** splits a table into pieces, such as one for each month. A question about March then reads only March." },
          { word: "No timer", meaning: "Rows don't delete themselves. Keep an `expires_at` column, test it in every query, and delete old rows yourself." },
        ],
      },
      {
        kind: "sql",
        heading: "An index on one field",
        intro: "`detail` says SEARCH: the database jumps to the forms for teams of 6. Delete the first two lines and it says SCAN, which means it reads every form.",
        query: "CREATE INDEX by_team\nON forms (form ->> 'team');\nEXPLAIN QUERY PLAN\nSELECT * FROM forms\nWHERE form ->> 'team' = 6;",
        notes: [
          { part: "form ->> 'team'", text: "takes the field `team` out of the JSON in `form`." },
          { part: "PostgreSQL", text: "needs a second pair of brackets, `((form ->> 'team'))`. There `->>` always gives text, so compare with `'6'`." },
        ],
      },
      {
        kind: "text",
        heading: "What the second one costs",
        body: `Say you add Elasticsearch. Event names now live in two places. The app saves a new name in PostgreSQL, then sends it to Elasticsearch. If it stops between the two, the copy stays wrong and nobody is told. A transaction can't reach into Elasticsearch.

A common fix is an **outbox**, one more table in PostgreSQL. One transaction saves the new name and a note saying which event changed. A small program reads the notes and updates the copy. If it stops, the notes wait.

You also have one more system to back up, update and repair at night.`,
      },
      {
        kind: "cells",
        caption: "Event 4 gets a new name",
        cells: ["Group singing", "empty", "Group singing"],
        cellLabels: ["events", "outbox", "search copy"],
        readouts: ["Searching choir"],
        steps: [
          { values: ["finds nothing"], note: "The table and the search copy agree." },
          { cells: ["Choir", "event 4", "Group singing"], lit: [0, 1], values: ["finds nothing"], note: "One transaction saves the new name and leaves a note. Both happen, or neither." },
          { cells: ["Choir", "event 4", "Group singing"], lit: [2], values: ["finds nothing"], note: "The small program has stopped. The copy is old, but the note is waiting." },
          { cells: ["Choir", "event 4", "Choir"], lit: [1, 2], values: ["finds event 4"], note: "The program starts again. It reads the note, looks up event 4 and sends its name." },
          { cells: ["Choir", "empty", "Choir"], lit: [1], done: [0, 2], values: ["finds event 4"], note: "Then it deletes the note. If it stops before this, it sends the name twice, which does no harm." },
        ],
      },
      {
        kind: "list",
        heading: "Wrong answers you will hear",
        items: [
          "\"NoSQL is faster.\" The word covers key-value, document, graph and wide-column stores. Each is fast at its own question. PostgreSQL is fast at finding a row by its id.",
          "\"MongoDB has no transactions.\" It has. One document always changes all or nothing, and a transaction can cover several, at a higher cost.",
          "\"Redis forgets everything on a restart.\" It can save to disk. You choose how much a crash may lose: a few minutes, or about a second.",
          "\"PostgreSQL can't grow.\" Replicas share the reading. The limit to mention is writing: without add-ons, every change goes to one main server.",
        ],
      },
      {
        kind: "check",
        question: "Which is a good reason to add Redis to the fest app?",
        options: [
          "Finding one student's passes is slow, because the table is big",
          "You measured: three home page numbers are most of the work, and they can be 30 seconds old",
          "Large apps use Redis",
        ],
        answer: 1,
        why: "It names the job, it was measured, and it says how old the answer can be. A slow search in a big table needs an index first.",
      },
      {
        kind: "text",
        heading: "Say it in one minute",
        body: `"I would start with PostgreSQL, because a seat and a pass must change together. Forms go in a \`jsonb\` column, and search starts with \`pg_trgm\`. Then I would measure.

If a few home page numbers become most of the work, I would keep them in Redis for 30 seconds. If search becomes the main screen, I would add Elasticsearch and feed it from an outbox.

PostgreSQL stays the one that is right. Everything else is a copy I can build again."`,
      },
      {
        kind: "sqltask",
        heading: "What did the copy miss?",
        task: "`search_copy` is the search engine's copy of `events`, with the columns `event_id` and `name`. Show the **id** and the current **name** of every event that is missing from the copy or has a different name there.",
        hint: "LEFT JOIN from `events`. A missing row gives NULL, and `<>` is never true for NULL, so test `IS NULL` as well.",
        answer: "SELECT e.id, e.name\nFROM events AS e\nLEFT JOIN search_copy AS c ON c.event_id = e.id\nWHERE c.event_id IS NULL OR c.name <> e.name;",
      },
      {
        kind: "sqltask",
        heading: "A new name, and a note",
        task: "Change the name of event 4 to 'Choir' and add its id to `outbox`, in one transaction. `outbox` has one column, `event_id`.",
        hint: "`BEGIN;`, an UPDATE, an INSERT, `COMMIT;`.",
        answer: "BEGIN;\nUPDATE events\nSET name = 'Choir'\nWHERE id = 4;\nINSERT INTO outbox (event_id)\nVALUES (4);\nCOMMIT;",
        // BEGIN fails while the reader's own is still open, so an answer without COMMIT isn't marked right.
        look: "BEGIN;\nSELECT e.id, e.name, o.event_id\nFROM events AS e\nLEFT JOIN outbox AS o ON o.event_id = e.id\nORDER BY e.id;",
      },
    ],
  },
};
