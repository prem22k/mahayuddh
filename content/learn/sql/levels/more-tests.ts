import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Build a WHERE from several conditions, so each word of the question lands in the right place.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        same: ["Underline each condition in the question.", "Write each as a complete test.", "Join them with AND for all, OR for any.", "Put brackets around every group of OR tests."],
        decide: ["Tests", "Join", "Shorter form"],
        rows: [
          { question: "Drinks or snacks under 18 rupees", picks: ["kind, price", "(kind or kind) and price", "`IN` for the kinds"] },
          { question: "Orders of 2 to 3 things", picks: ["quantity twice", "and", "`BETWEEN 2 AND 3`"] },
          { question: "Names that start with A or end with a", picks: ["two spellings", "or", "`LIKE` for each"] },
          { question: "Students from neither Pune nor Hyderabad", picks: ["city twice", "not either", "`NOT IN`"] },
        ],
      },
      {
        kind: "text",
        heading: "Where interviews use it",
        body: "Typical tasks are: products that are both cheap and in stock, countries that are big by area or by population, or codes that start with some letters. The work is reading **and** and **or** correctly. In everyday speech \"students from Pune and Hyderabad\" means either city. In SQL that is OR, because one row has one city.",
      },
      {
        kind: "sql",
        heading: "A group inside a test",
        intro: "**Which drinks or snacks cost under 18?** The kinds form one group, and the price test applies to the whole group.",
        query: "SELECT name, kind, price\nFROM items\nWHERE (kind = 'drink' OR kind = 'snack')\n  AND price < 18;",
        notes: [{ part: "The answer", text: "is Tea and Samosa. `kind IN ('drink', 'snack')` means the same as the bracket." }],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: "Each test is true or false for the current row. AND is true when both sides are. OR is true when at least one is. SQL works out AND before OR, the way sums do times before plus. Brackets are worked out first, so they let you say which tests belong together.",
      },
      {
        kind: "sql",
        heading: "A second one: a range and a spelling",
        intro: "**Which orders from 4 to 6 August were for 2 or more things?** BETWEEN includes both ends.",
        query: "SELECT id, quantity, ordered_on\nFROM orders\nWHERE ordered_on BETWEEN '2026-08-04' AND '2026-08-06'\n  AND quantity >= 2;",
        notes: [{ part: "Orders 6, 7 and 10", text: "pass both tests." }],
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "How many separate conditions are there?",
          "Must a row pass all of them, or any one?",
          "Are some of them a group? Bracket the group.",
          "Is one column compared with many values? Use IN.",
          "Is it a range? Use BETWEEN and check both ends.",
          "Is it about part of a word? Use LIKE with `%` (any characters) or `_` (one character).",
        ],
      },
      {
        kind: "check",
        question: "Which means \"year 1 or 2, and from Hyderabad\"?",
        options: ["year = 1 OR year = 2 AND city = 'Hyderabad'", "(year = 1 OR year = 2) AND city = 'Hyderabad'", "year = 1 AND year = 2 AND city = 'Hyderabad'"],
        answer: 1,
        why: "Without brackets the city test sticks only to year 2. With AND between the years, no row can pass.",
      },
      {
        kind: "sqltask",
        heading: "Seniors or Pune",
        task: "Show the **name** of students who are in year 3 or come from Pune.",
        hint: "Either one is enough.",
        answer: "SELECT name\nFROM students\nWHERE year = 3 OR city = 'Pune';",
      },
      {
        kind: "sqltask",
        heading: "Mid-priced, not drinks",
        task: "Show the **name** and **price** of items priced from 15 to 50 rupees that are not drinks.",
        hint: "A range joined to a not equal test.",
        answer: "SELECT name, price\nFROM items\nWHERE price BETWEEN 15 AND 50 AND kind <> 'drink';",
      },
    ],
  },
  advanced: {
    intro: "Traps with NOT, empty spots and pattern characters, where rows go missing quietly.",
    blocks: [
      {
        kind: "text",
        heading: "Turning a whole test around",
        body: "NOT (a OR b) means **not a, and not b**. NOT (a AND b) means **not a, or not b**. The join flips. So \"not from Pune or Hyderabad\" is `city <> 'Pune' AND city <> 'Hyderabad'`. Written with OR it is true for every city, because no city equals both.",
      },
      {
        kind: "sql",
        heading: "NOT IN and the empty spot",
        intro: "Meera's city is NULL, meaning not known. Run this. Then add `, NULL` inside the list and run it again.",
        query: "SELECT name\nFROM students\nWHERE city NOT IN ('Pune', 'Hyderabad');",
        notes: [
          { part: "Without NULL", text: "you get Zoya and Divya. Meera is left out, since her city might be one of the two." },
          { part: "With NULL in the list", text: "you get nothing. No city can be proved different from an unknown value." },
        ],
      },
      {
        kind: "text",
        heading: "Ranges and patterns",
        body: "`BETWEEN 50 AND 10` returns nothing: the small end goes first. Both ends are included, so the groups 10 to 20 and 20 to 40 both take Coffee at 20. To split values into groups without overlap, use `>= 10 AND < 20`, then `>= 20 AND < 40`.\n\nIn LIKE, `%` and `_` are special. To look for a real underscore, pick an escape character: `LIKE '%!_%' ESCAPE '!'` means contains an underscore. SQLite and MySQL usually ignore capitals in LIKE. PostgreSQL does not, and has **ILIKE** for that.",
      },
      {
        kind: "list",
        heading: "When LIKE is not enough: regular expressions",
        items: [
          "A **regular expression** is a finer pattern. `^` means the start of the text and `$` the end. Without them it may match anywhere inside.",
          "`[A-Z0-9]` is one character from the list. `[^0-9]` is one character that is not in it. A real `-` goes last in the brackets. `[.]` is a real dot.",
          "After a piece, `?` means zero or one of it, `*` zero or more, `+` one or more, `{3}` exactly three.",
          "`(cat|dog)` is cat or dog. `( )` also groups pieces, so `(-[0-9]){2}` repeats both together.",
        ],
      },
      {
        kind: "text",
        heading: "Building a pattern piece by piece",
        body: "A room code is a block, A or B, then a hyphen, then three digits. Write one piece per rule: `[AB]`, then `-`, then `[0-9]{3}`. The code must be the whole text, so add the ends: `^[AB]-[0-9]{3}$`. It accepts `B-204`. It rejects `C-204` and `B-2045`.\n\nMySQL writes `code REGEXP pattern`, or `REGEXP_LIKE(code, pattern, 'c')` when capitals must match. PostgreSQL writes `code ~ pattern`. The SQLite on this page has no REGEXP.",
      },
      {
        kind: "text",
        heading: "A whole word in a list",
        body: "Suppose one column holds codes with spaces between them. A code that **starts** a word is either at the very beginning or right after a space. So you need two patterns joined by OR: `LIKE 'AB%'` and `LIKE '% AB%'`. The pattern `'%AB%'` alone would also match `XAB`.",
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Write each condition as a test.", "Join and bracket.", "Try an empty value, an edge value and a near miss."],
        decide: ["Tests", "Join", "Trap"],
        rows: [
          { question: "Students from neither of two cities", picks: ["two not equal tests", "and", "NULL is dropped"] },
          { question: "Names with a as the second letter", picks: ["one pattern", "none", "`_` means exactly one"] },
          { question: "Items in the price band 10 up to 20", picks: ["two limits", "and", "20 belongs to the next band"] },
          { question: "A word that begins with AB in a list", picks: ["two patterns", "or", "a match inside a word"] },
        ],
      },
      {
        kind: "check",
        question: "What does NOT (year = 1 AND city = 'Pune') keep?",
        options: ["Rows that fail at least one of the two", "Rows that fail both", "Only rows from other cities"],
        answer: 0,
        why: "Turning around an AND gives an OR: not year 1, or not Pune.",
      },
      {
        kind: "sqltask",
        heading: "Second letter",
        task: "Show the **name** of students whose second letter is r.",
        hint: "One `_`, then r, then anything.",
        answer: "SELECT name\nFROM students\nWHERE name LIKE '_r%';",
      },
      {
        kind: "sqltask",
        heading: "Not both",
        task: "Show the **name** of students who are not both in year 1 and from Pune. Meera (year 1, city unknown) should be left out, since she might be from Pune.",
        hint: "NOT in front of a bracket, or two tests joined by OR.",
        answer: "SELECT name\nFROM students\nWHERE year <> 1 OR city <> 'Pune';",
      },
      {
        kind: "sqltask",
        heading: "Price bands",
        task: "Show the **name** of items priced 20 or more but under 50 rupees.",
        hint: "BETWEEN would include 50, so write two comparisons.",
        answer: "SELECT name\nFROM items\nWHERE price >= 20 AND price < 50;",
      },
    ],
  },
};
