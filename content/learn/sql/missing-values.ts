import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "missing-values",
  title: "When a value is missing",
  summary: "Find empty spots with IS NULL, and fill them in with COALESCE.",
  blocks: [
    {
      kind: "text",
      heading: "Meera's blank line",
      body: `When Meera joined, nobody wrote down a city. The table marks that empty spot as **NULL**. NULL means "we don't know". It isn't zero, and it isn't the word NULL or an empty piece of text.

So is Meera from Pune? You can't say yes, and you can't say no. SQL answers the same way: a comparison with NULL is neither true nor false. It is **unknown**. WHERE keeps a row only when the test is true, so unknown rows are left out.`,
    },
    {
      kind: "cells",
      caption: "Not from Pune?",
      cells: ["Pune", "Hyderabad", "NULL"],
      cellLabels: ["Asha", "Ravi", "Meera"],
      readouts: ["city <> 'Pune'", "Kept so far"],
      steps: [
        { lit: [0], values: ["false", "nobody"], note: "Asha is from Pune, so \"not Pune\" is false." },
        { lit: [1], values: ["true", "Ravi"], note: "Ravi is from Hyderabad, so the test is true." },
        { lit: [2], done: [1], values: ["unknown", "Ravi"], note: "Meera's city might be Pune or might not. The answer is unknown." },
        { done: [1], values: ["not true", "Ravi"], note: "Only true rows stay. Meera is missing from \"Pune\" and also from \"not Pune\"." },
      ],
    },
    {
      kind: "sql",
      heading: "The row that vanishes",
      intro: "Count the names: Meera isn't there. Change `<>` to `=` and she still isn't.",
      query: "SELECT name, city\nFROM students\nWHERE city <> 'Pune';",
    },
    {
      kind: "sql",
      heading: "Asking for the empty spots",
      intro: "`city = NULL` never works, because comparing with something unknown is unknown. Use **IS NULL**. Then try **IS NOT NULL** to get everyone whose city is written down.",
      query: "SELECT name, city\nFROM students\nWHERE city IS NULL;",
      notes: [
        { part: "IS NULL", text: "is true when the spot is empty and false when it isn't. It never says unknown." },
      ],
    },
    {
      kind: "sql",
      heading: "Showing something instead",
      intro: "**COALESCE** takes a list of values and gives back the first one that isn't NULL. Change `'not known'` to other words.",
      query: "SELECT name, COALESCE(city, 'not known')\nFROM students;",
      notes: [
        { part: "For Meera", text: "city is NULL, so you get the second value." },
        { part: "For everyone else", text: "you get their city." },
        { part: "The table", text: "stays as it was. Only the answer shows the words." },
        { part: "Sorting", text: "if you ORDER BY a column with NULLs, SQLite and MySQL put them first going up, and PostgreSQL puts them last." },
      ],
    },
    {
      kind: "check",
      question: "8 students, 2 are from Pune, 1 has a NULL city. How many rows does WHERE city <> 'Pune' return?",
      options: ["6", "5", "8"],
      answer: 1,
      why: "8 minus the 2 from Pune leaves 6, but Meera's test is unknown, not true. So she is left out too, and you get 5.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Writing `= NULL` or `<> NULL`. Both give unknown for every row, so you get nothing back and no error.",
        "Expecting a \"not equal\" test to catch empty rows. Add `OR city IS NULL` when you want them.",
        "Quoting it: `'NULL'` is a four-letter word, not an empty spot.",
      ],
    },
    {
      kind: "recipe",
      heading: "The steps every time",
      intro: "When a column can be empty, stop and ask what the empty rows should do.",
      same: ["Check whether the column you use can be empty.", "Decide whether empty rows belong in the answer.", "Use `IS NULL` to keep them, or `COALESCE` to show something in their place."],
      decide: ["Do empty rows belong?", "What to write"],
      rows: [
        { question: "Who is not from Pune? We count unknown as not from Pune.", picks: ["yes", "add `OR city IS NULL`"] },
        { question: "Whose city do we still need to ask for?", picks: ["only they belong", "`city IS NULL`"] },
        { question: "Print every name with a city", picks: ["yes, with a word for the gap", "`COALESCE` around `city`"] },
      ],
    },
    {
      kind: "sqltask",
      heading: "Everyone outside Hyderabad",
      task: "Show the **name** of every student who isn't recorded as being from Hyderabad. Include the student whose city is missing.",
      hint: "Two tests joined by OR.",
      answer: "SELECT name\nFROM students\nWHERE city <> 'Hyderabad' OR city IS NULL;",
    },
    {
      kind: "sqltask",
      heading: "No blanks on the printout",
      task: "Show the **name** and then the city of every student. Where the city is missing, show the text `unknown` instead.",
      hint: "Put COALESCE where you would write `city`.",
      answer: "SELECT name, COALESCE(city, 'unknown')\nFROM students;",
    },
  ],
  practice: [
    { title: "Find Customer Referee", href: "https://leetcode.com/problems/find-customer-referee/", note: "A \"not equal\" test that must also keep the NULL rows." },
  ],
};
