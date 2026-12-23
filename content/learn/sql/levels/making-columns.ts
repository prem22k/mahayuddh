import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Work out new values and labels from each row, the way report questions ask.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        same: ["Pick the rows, if the question limits them.", "Write the columns to carry over.", "Build the new value from the row's own columns.", "Name it with AS, exactly as asked."],
        decide: ["Made from", "Tool", "Otherwise"],
        rows: [
          { question: "A bonus of the full salary for some staff, else 0", picks: ["id, name, salary", "`CASE` with two tests joined by `AND`", "0"] },
          { question: "Say Yes or No: can three sides make a triangle?", picks: ["three lengths", "`CASE`", "'No'"] },
          { question: "Bill for each order line", picks: ["quantity and a price", "times", "no other case"] },
          { question: "Size band for each item", picks: ["price", "`CASE` with several WHEN", "the last band"] },
        ],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: "The expression after SELECT is worked out once per row, using only that row. **CASE** reads its WHEN tests from top to bottom, returns the value of the first true one, and uses ELSE when none is true. So the order of the tests is part of the answer.",
      },
      {
        kind: "sql",
        heading: "Bands",
        query: "SELECT name,\n  CASE\n    WHEN price < 20 THEN 'low'\n    WHEN price < 50 THEN 'mid'\n    ELSE 'high'\n  END AS band\nFROM items;",
        notes: [
          { part: "The second WHEN", text: "does not need `price >= 20`. Rows under 20 were already taken." },
          { part: "Coffee at 20", text: "is mid. Dosa at 50 is high." },
        ],
      },
      {
        kind: "sql",
        heading: "A second one: a value or zero",
        intro: "**Charge a fee of 5 rupees per thing only on orders of 2 or more.** Now CASE returns a sum in one branch and 0 in the other. `%` (the remainder) is another common test: `id % 2 = 1` means the id is odd.",
        query: "SELECT id,\n  CASE WHEN quantity >= 2 THEN quantity * 5 ELSE 0 END AS fee\nFROM orders;",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Does every row stay, or are some filtered out? \"Show 0 for others\" means every row stays.",
          "Is the new value a sum, a label, or a choice between values?",
          "Which columns of the same row does it need?",
          "In what order must the tests be tried?",
          "What should a row get when no test is true?",
          "What name does the question want?",
        ],
      },
      {
        kind: "check",
        question: "A question says: show every employee, with bonus 0 for those who don't qualify. Where does the rule go?",
        options: ["In WHERE", "In a CASE after SELECT", "In ORDER BY"],
        answer: 1,
        why: "WHERE would remove the other employees. CASE keeps them and gives them 0.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: ["Leaving out ELSE, so some rows show NULL (an empty value).", "Putting the widest test first, which swallows the narrower ones.", "Writing `THEN` values of mixed kinds, such as a number in one and a word in another. PostgreSQL rejects that."],
      },
      {
        kind: "sqltask",
        heading: "Odd slips",
        task: "For every order show **id** and a column `parity` with `odd` or `even`.",
        hint: "`id % 2` is 1 for odd numbers.",
        answer: "SELECT id, CASE WHEN id % 2 = 1 THEN 'odd' ELSE 'even' END AS parity\nFROM orders;",
      },
      {
        kind: "sqltask",
        heading: "Drink discount",
        task: "Show each item's **name** and `today_price`: drinks cost 5 less, everything else stays the same.",
        hint: "ELSE can return the column itself.",
        answer: "SELECT name,\n  CASE WHEN kind = 'drink' THEN price - 5 ELSE price END AS today_price\nFROM items;",
      },
    ],
  },
  advanced: {
    intro: "Division, gaps and test order can make a new column wrong without any error.",
    blocks: [
      {
        kind: "sql",
        heading: "Whole number division",
        intro: "**What percent of 80 rupees is each price?** Run it and compare.",
        query: "SELECT name, price / 80 * 100 AS early, price * 100 / 80 AS late, price * 100.0 / 80 AS exact\nFROM items;",
        notes: [
          { part: "early", text: "divides first. For every price under 80 the result of the division is 0." },
          { part: "late", text: "multiplies first, but still cuts off the part after the point." },
          { part: "exact", text: "has 100.0, so the point is kept. SQLite and PostgreSQL need this; MySQL's `/` keeps decimals anyway." },
        ],
      },
      {
        kind: "text",
        heading: "Rounding and dividing by zero",
        body: "**ROUND**(x, 2) keeps 2 digits after the point. Round at the end, not in the middle of a sum. PostgreSQL's two-number ROUND wants an exact decimal type, not a floating one.\n\nDividing by zero gives NULL in SQLite and usually in MySQL, but stops the query with an error in PostgreSQL. `x / NULLIF(y, 0)` is safe in all three, because NULLIF turns a zero into NULL.",
      },
      {
        kind: "sql",
        heading: "CASE and the empty value",
        intro: "Meera's city is NULL. A test on it is not true, so she falls to ELSE and is labelled as away, though we don't know.",
        query: "SELECT name,\n  CASE\n    WHEN city IS NULL THEN 'unknown'\n    WHEN city = 'Pune' THEN 'local'\n    ELSE 'away'\n  END AS home\nFROM students;",
        notes: [
          { part: "The IS NULL test", text: "has to be written. Remove it and Meera becomes away." },
          { part: "CASE city WHEN NULL", text: "is the short form, and it never matches NULL. Use the long form." },
        ],
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Build from the row's columns.", "Order the tests from narrowest to widest.", "Guard gaps and zeros.", "Name the result."],
        decide: ["Tool", "Danger", "Guard"],
        rows: [
          { question: "Share of a total as a percent", picks: ["divide", "decimals are cut", "multiply by 100.0 first"] },
          { question: "Three rules where one is inside another", picks: ["`CASE`", "wide test comes first", "narrowest first"] },
          { question: "Join a name and city into one text", picks: ["`||`", "NULL wipes the line", "`COALESCE` on city"] },
          { question: "Sum a rule over two columns", picks: ["`CASE` with `AND`", "half a rule", "write every condition"] },
        ],
      },
      {
        kind: "check",
        question: "What is 7 / 2 * 2 in SQLite?",
        options: ["7", "6", "7.0"],
        answer: 1,
        why: "7 / 2 gives 3 with whole numbers, and 3 times 2 is 6.",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Using `||` to join text in MySQL, where it usually means OR. Use `CONCAT` there.",
          "Using the new name in WHERE. MySQL and PostgreSQL reject it.",
        ],
      },
      {
        kind: "sqltask",
        heading: "Percent of the Thali",
        task: "Show each item's **name** and `pct`: its price as a percent of 80, rounded to 1 digit after the point.",
        hint: "Multiply by 100.0 before dividing, then ROUND.",
        answer: "SELECT name, ROUND(price * 100.0 / 80, 1) AS pct\nFROM items;",
      },
      {
        kind: "sqltask",
        heading: "Name tags",
        task: "Show one column `tag` made of each student's name, a space, and the city in brackets. Use `?` for a missing city.",
        hint: "Join with `||`, and fill the city before joining.",
        answer: "SELECT name || ' (' || COALESCE(city, '?') || ')' AS tag\nFROM students;",
      },
    ],
  },
};
