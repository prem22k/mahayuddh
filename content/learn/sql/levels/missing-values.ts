import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Keep, drop or fill in rows with empty values, on purpose instead of by accident.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        same: ["Find which column in the question can be empty (NULL).", "Decide what an empty value means for this question.", "Write the usual test.", "Add IS NULL, or fill the gap with COALESCE."],
        decide: ["Empty rows", "Tool"],
        rows: [
          { question: "Customers not referred by number 2 (no referrer counts)", picks: ["keep", "`OR ... IS NULL`"] },
          { question: "Students whose city is known and not Pune", picks: ["drop", "plain `<>`"] },
          { question: "Accounts that never set a phone number", picks: ["only they", "`IS NULL`"] },
          { question: "A report with 0 where there is no bonus", picks: ["keep and fill", "`COALESCE(bonus, 0)`"] },
        ],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: "A comparison with NULL gives **unknown**, and WHERE keeps only true. `OR` is true when either side is true, so `city <> 'Pune' OR city IS NULL` rescues the empty rows: for Meera the left side is unknown and the right side is true.\n\n**COALESCE** reads its values from left to right and returns the first that is not NULL.",
      },
      {
        kind: "sql",
        heading: "Keep the unknown",
        query: "SELECT name, city\nFROM students\nWHERE city <> 'Pune' OR city IS NULL;",
        notes: [{ part: "6 rows", text: "come back: the 5 with a known city other than Pune, and Meera." }],
      },
      {
        kind: "sql",
        heading: "A second one: fill, then test",
        intro: "COALESCE can also go inside WHERE. An empty city is treated as the word `unknown`, which is not Pune, so the same 6 students pass.",
        query: "SELECT name, COALESCE(city, 'unknown') AS city\nFROM students\nWHERE COALESCE(city, 'unknown') <> 'Pune';",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Can the tested or shown column be empty? Look at the data or the description.",
          "Is it a \"not equal\" or \"not in\" question? Empty rows will vanish unless you act.",
          "Should empty rows be in the answer? The question often says, or shows it in its example.",
          "Keep them with IS NULL, or show a stand-in with COALESCE.",
          "Check your result for one row that has the empty value.",
        ],
      },
      {
        kind: "check",
        question: "Which is true for a row where city is NULL?",
        options: ["city = city", "city <> 'x'", "city IS NULL"],
        answer: 2,
        why: "Any comparison with NULL, even with itself, is unknown. Only IS NULL answers true or false.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Writing `= NULL`.",
          "Adding `OR city IS NULL` next to an AND without brackets.",
          "Filling a gap with 0 when zero and unknown mean different things.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Who to ask",
        task: "Show the **name** of students who have no city written down.",
        hint: "Use IS NULL.",
        answer: "SELECT name\nFROM students\nWHERE city IS NULL;",
      },
      {
        kind: "sqltask",
        heading: "Not Chennai",
        task: "Show the **name** of first-year students who are not recorded as from Chennai, including any with no city.",
        hint: "Bracket the two city tests, then add the year with AND.",
        answer: "SELECT name\nFROM students\nWHERE year = 1 AND (city <> 'Chennai' OR city IS NULL);",
      },
    ],
  },
  advanced: {
    intro: "How one unknown value spreads through tests, sums and lists.",
    blocks: [
      {
        kind: "text",
        heading: "Unknown with AND, OR, NOT",
        body: "false AND unknown is **false**: one false side is enough. true OR unknown is **true**. But true AND unknown, and false OR unknown, stay **unknown**. NOT unknown is still unknown, so turning a test around does not bring empty rows back.",
      },
      {
        kind: "sql",
        heading: "Sums with a gap",
        intro: "**NULLIF**(a, b) gives NULL when a equals b, and a otherwise. It lets you make a gap on purpose. `||` joins text.",
        query: "SELECT name, NULLIF(price, 10) + 5 AS new_price, 'Cost: ' || NULLIF(price, 10) AS label\nFROM items;",
        notes: [
          { part: "Tea", text: "gets NULL in both new columns. One unknown part makes the whole result unknown." },
          { part: "MySQL", text: "uses `CONCAT`, which also gives NULL here. PostgreSQL's `CONCAT` skips NULL, but its `||` does not." },
        ],
      },
      {
        kind: "text",
        heading: "Where COALESCE goes matters",
        body: "`COALESCE(a + b, 0)` turns the whole answer into 0 when either part is missing. `COALESCE(a, 0) + COALESCE(b, 0)` keeps the part you do know. Choose by what the question means.\n\nThe stand-in should match the column's type. PostgreSQL gives an error for `COALESCE(price, 'none')`. SQLite allows it.\n\nAn empty text `''` and 0 are real values. `IS NULL` does not find them.",
      },
      {
        kind: "sql",
        heading: "Safe comparing",
        intro: "`IS NOT` compares and treats NULL as an ordinary value, so it never says unknown. SQLite has it; PostgreSQL writes `IS DISTINCT FROM`; MySQL writes `NOT (city <=> 'Pune')`.",
        query: "SELECT name\nFROM students\nWHERE city IS NOT 'Pune';",
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Find every column that can be empty.", "Decide what each gap means.", "Guard at the right place: in the test, around one part, or around the result."],
        decide: ["Gap means", "Guard"],
        rows: [
          { question: "Total of salary and bonus, bonus may be missing", picks: ["no bonus", "`COALESCE` on the bonus only"] },
          { question: "Rows not in a list, unknown included", picks: ["not in the list", "`OR ... IS NULL`"] },
          { question: "Price divided by a number that may be 0", picks: ["no answer", "`NULLIF(divisor, 0)`"] },
          { question: "Show blank text as missing", picks: ["empty means unknown", "`NULLIF(column, '')`"] },
        ],
      },
      {
        kind: "check",
        question: "city is NULL and year is 1. What is city = 'Pune' AND year = 2?",
        options: ["true", "false", "unknown"],
        answer: 1,
        why: "The year side is false, and false AND anything is false.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Wrapping the whole sum when only one part may be missing.",
          "Relying on PostgreSQL to sort NULL first. It puts NULL last going up.",
          "Putting NULL inside a NOT IN list, which returns no rows.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Hide the Pune",
        task: "Show each student's **name** and then their city, but show `away` when the city is not Pune or is missing. Meera must show `away` too.",
        hint: "A CASE whose first test is `city = 'Pune'` sends everything else, NULL included, to ELSE.",
        answer: "SELECT name,\n  CASE WHEN city = 'Pune' THEN city ELSE 'away' END\nFROM students;",
      },
      {
        kind: "sqltask",
        heading: "A gap on purpose",
        task: "Show each item's **name** and its price, but show 0 for any price of exactly 10.",
        hint: "Make the gap with NULLIF, then fill it with COALESCE.",
        answer: "SELECT name, COALESCE(NULLIF(price, 10), 0)\nFROM items;",
      },
    ],
  },
};
