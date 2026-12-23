import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Turn the words of a question into one test that picks exactly the rows it means.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        same: ["Name the table after FROM.", "Turn the condition in the question into a test after WHERE.", "Name only the asked columns after SELECT.", "Check a row that sits right on the edge."],
        decide: ["Column", "Comparison", "Value"],
        rows: [
          { question: "Items that cost at least 20", picks: ["`price`", "`>=`", "20"] },
          { question: "Orders placed after 4 August", picks: ["`ordered_on`", "`>`", "'2026-08-04'"] },
          { question: "Students not in year 1", picks: ["`year`", "`<>`", "1"] },
          { question: "Orders for exactly one thing", picks: ["`quantity`", "`=`", "1"] },
        ],
      },
      {
        kind: "text",
        heading: "Words into signs",
        body: "Interview questions hide the sign in plain words. **At least** 20 is `>= 20`. **More than** 20 is `> 20`. **At most** 20 is `<= 20`. **Under** 20 is `< 20`. **Other than** 20 is `<> 20`. The only difference between the first two is whether 20 itself gets in.",
      },
      {
        kind: "sql",
        heading: "Dates are text here",
        intro: "The canteen stores a day as text in year, month, day order, like `2026-08-05`. Text is compared from the left, one character at a time, so this order puts earlier days first.",
        query: "SELECT id, ordered_on\nFROM orders\nWHERE ordered_on > '2026-08-04';",
        notes: [
          { part: "'2026-08-04'", text: "needs quotes because it is text." },
          { part: "Orders 7 to 12", text: "pass. The three orders on 4 August do not, because `>` leaves out equal days." },
        ],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: "WHERE tries the test on one row at a time and keeps the row only when the test is true. Rows never look at each other. That is also why you can test a column you don't show: the whole row is there while it is tested, and SELECT trims it afterwards.",
      },
      {
        kind: "sql",
        heading: "A second one: a sum inside the test",
        intro: "**Which items cost more than 50 rupees for two?** The left side of a test can be worked out. `*` means times.",
        query: "SELECT name\nFROM items\nWHERE price * 2 > 50;",
        notes: [{ part: "price * 2 > 50", text: "is true for Dosa, Thali and Brownie." }],
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "What is one row of the table: a student, an item, an order?",
          "Which column holds the fact the question tests?",
          "Which sign do the words mean, and does the edge value get in?",
          "Is the value text or a date? Then quote it.",
          "Which columns should be shown?",
        ],
      },
      {
        kind: "check",
        question: "A question says \"ordered on or before 3 August\". Which test is right?",
        options: ["ordered_on < '2026-08-03'", "ordered_on <= '2026-08-03'", "ordered_on <= 2026-08-03"],
        answer: 1,
        why: "\"On or before\" includes the day itself. Without quotes, `2026-08-03` is read as a subtraction.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: ["Mixing up `>` and `>=`.", "Leaving the quotes off a date.", "Writing a day as `3-8-2026`. It then sorts wrongly as text."],
      },
      {
        kind: "sqltask",
        heading: "First two days",
        task: "Show the **id** and **ordered_on** of orders placed on or before 4 August 2026.",
        hint: "Quote the day, and decide whether 4 August gets in.",
        answer: "SELECT id, ordered_on\nFROM orders\nWHERE ordered_on <= '2026-08-04';",
      },
      {
        kind: "sqltask",
        heading: "Not first years",
        task: "Show the **name** of every student who is not in year 1.",
        hint: "`<>` means not equal.",
        answer: "SELECT name\nFROM students\nWHERE year <> 1;",
      },
    ],
  },
  advanced: {
    intro: "Where a single test gives a wrong answer without telling you.",
    blocks: [
      {
        kind: "sql",
        heading: "The row that neither test finds",
        intro: "Meera's city is NULL, an empty spot meaning not known. Run this, then change `<>` to `=`. She is in neither answer.",
        query: "SELECT name\nFROM students\nWHERE city <> 'Pune';",
        notes: [
          { part: "5 rows", text: "come back. Pune has 2 students, so 2 plus 5 is 7, not 8." },
          { part: "city IS NULL", text: "is the test that finds empty spots. Add it with `OR` when unknown should count." },
        ],
      },
      {
        kind: "text",
        heading: "Text that looks equal",
        body: "`'pune'` and `'Pune'` differ by one capital. SQLite and PostgreSQL treat them as different with `=`. MySQL usually treats them as equal. A space at the end, like `'Pune '`, also makes a different value in SQLite, and you can't see it in a printed table.\n\n**LOWER** turns text into small letters. `LOWER(city) = 'pune'` matches however the city was typed.",
      },
      {
        kind: "text",
        heading: "Numbers kept as text",
        body: "Text is compared one character at a time, so `'9' > '10'` is true: 9 comes after 1. If a number is stored as text, sorting and testing it goes wrong. Dates work as text only when written year first with two digits for month and day.",
      },
      {
        kind: "sql",
        heading: "New names are not ready yet",
        intro: "AS gives a result a new name. SQLite lets WHERE use it, but MySQL and PostgreSQL refuse, because WHERE runs before the names are made. Repeat the sum instead.",
        query: "SELECT name, price * 2 AS for_two\nFROM items\nWHERE price * 2 > 50;",
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Name the table.", "Write the test.", "Ask what happens to empty, edge and oddly typed values."],
        decide: ["Test", "Risk", "Guard"],
        rows: [
          { question: "Students not from Chennai, unknown included", picks: ["city not Chennai", "NULL is dropped", "`OR city IS NULL`"] },
          { question: "Find a city typed in any capitals", picks: ["city equals pune", "capitals differ", "`LOWER(city)`"] },
          { question: "Orders in the first week of August", picks: ["two day limits", "a limit is left out", "`>=` and `<=` joined by `AND`"] },
          { question: "Items whose price for three is over 100", picks: ["a sum on the left", "new name used in WHERE", "repeat the sum"] },
        ],
      },
      {
        kind: "check",
        question: "Which test is true?",
        options: ["'9' < '10'", "9 < 10", "Both"],
        answer: 1,
        why: "With quotes the values are text, and the character 9 sorts after the character 1.",
      },
      {
        kind: "sqltask",
        heading: "Hyderabad, typed any way",
        task: "Show the **name** of students from Hyderabad. Your test should still work if someone had typed the city in capitals.",
        hint: "Put LOWER around the column and write the value in small letters.",
        answer: "SELECT name\nFROM students\nWHERE LOWER(city) = 'hyderabad';",
      },
      {
        kind: "sqltask",
        heading: "Three at a time",
        task: "Show the **name** of each item where buying three costs more than 100 rupees. Don't rely on a new name inside WHERE.",
        hint: "Write `price * 3` in the test.",
        answer: "SELECT name\nFROM items\nWHERE price * 3 > 100;",
      },
    ],
  },
};
