import type { Lesson } from "../../../primers/types.ts";

export const levels: Record<"intermediate" | "advanced", Lesson> = {
  intermediate: {
    intro: "Answer top, bottom and unique questions by filtering, sorting and cutting in the right order.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        same: ["Filter the rows with WHERE.", "Sort them with ORDER BY, adding a second column to settle ties.", "Cut with LIMIT.", "Use DISTINCT when the question wants each value once."],
        decide: ["Which rows", "Sort order", "Cut or unique"],
        rows: [
          { question: "Cheapest meal", picks: ["meals", "price, small first", "1 row"] },
          { question: "Three latest orders", picks: ["all orders", "day, latest first, then id", "3 rows"] },
          { question: "Students who ever ordered, each once", picks: ["all orders", "by student number", "unique `student_id`"] },
          { question: "Second dearest item", picks: ["all items", "price, big first", "skip 1, keep 1"] },
        ],
      },
      {
        kind: "text",
        heading: "Where interviews use it",
        body: "You meet this as \"the highest paid\", \"the last five purchases\", or \"the authors who viewed their own article, sorted\". The database follows one order: WHERE picks rows, ORDER BY sorts what is left, and LIMIT cuts the sorted list. So \"cheapest meal\" means the cheapest among meals, not the cheapest item if it happens to be a meal.",
      },
      {
        kind: "sql",
        heading: "Filter, sort, cut",
        query: "SELECT name, price\nFROM items\nWHERE kind = 'meal'\nORDER BY price, name\nLIMIT 1;",
        notes: [
          { part: "ORDER BY price, name", text: "uses name only when two prices are equal." },
          { part: "The answer", text: "is Dosa at 50." },
        ],
      },
      {
        kind: "sql",
        heading: "A second one: skipping rows",
        intro: "**OFFSET** skips that many rows before LIMIT counts. Dearest first, skip one, keep one.",
        query: "SELECT name, price\nFROM items\nORDER BY price DESC\nLIMIT 1 OFFSET 1;",
        notes: [{ part: "The answer", text: "is Dosa at 50, the second dearest after Thali at 80." }],
      },
      {
        kind: "text",
        heading: "Why it works",
        body: "Once rows are sorted, \"the best three\" are the top three lines, so cutting is enough. A sort column does not have to be shown. DISTINCT works on the finished answer rows, so what you SELECT decides what counts as a repeat.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Which rows are allowed at all?",
          "What does best mean: which column, and which direction?",
          "How should ties be settled?",
          "How many rows are wanted, and are any to be skipped?",
          "Should repeated values appear once?",
        ],
      },
      {
        kind: "check",
        question: "You want the third and fourth rows of a sorted list. Which ending is right?",
        options: ["LIMIT 3 OFFSET 4", "LIMIT 2 OFFSET 2", "LIMIT 2 OFFSET 3"],
        answer: 1,
        why: "OFFSET is how many to skip (2), and LIMIT is how many to keep (2).",
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: ["Writing LIMIT before ORDER BY.", "Putting DESC once and expecting both columns to reverse.", "Forgetting the second sort column when ties are possible."],
      },
      {
        kind: "sqltask",
        heading: "Latest orders",
        task: "Show the **id** of the three latest orders. Latest day first, and on the same day the larger id first.",
        hint: "Two sort columns, both going down.",
        answer: "SELECT id\nFROM orders\nORDER BY ordered_on DESC, id DESC\nLIMIT 3;",
        ordered: true,
      },
      {
        kind: "sqltask",
        heading: "Who has ordered",
        task: "Show each **student_id** that appears in the orders, once, from small to large, under the heading `id`.",
        hint: "DISTINCT, AS and ORDER BY.",
        answer: "SELECT DISTINCT student_id AS id\nFROM orders\nORDER BY id;",
        ordered: true,
      },
    ],
  },
  advanced: {
    intro: "Ties, empty values and repeats can all make a top list quietly wrong.",
    blocks: [
      {
        kind: "sql",
        heading: "A tie at the cut",
        intro: "The two biggest orders are clear: one has 4 things and one has 3. The third place is not.",
        query: "SELECT id, quantity\nFROM orders\nORDER BY quantity DESC\nLIMIT 2;",
        notes: [
          { part: "The first row", text: "is order 7 with 4. The next has 3 (order 6)." },
          { part: "Change 2 to 3", text: "and the third row is one of orders 1, 10 and 12, all with 2. Nothing says which. Add `, id` to decide." },
        ],
      },
      {
        kind: "text",
        heading: "Second highest value or second row?",
        body: "If two items shared the top price, `LIMIT 1 OFFSET 1` would return the top price again. To get the second highest **value**, remove repeats first: `SELECT DISTINCT price ... ORDER BY price DESC LIMIT 1 OFFSET 1`. If there is no second value, the answer has no rows at all.",
      },
      {
        kind: "sql",
        heading: "Where empty values go",
        intro: "Meera's city is NULL, an empty spot. Going up, SQLite puts it first.",
        query: "SELECT name, city\nFROM students\nORDER BY city, name;",
        notes: [
          { part: "MySQL", text: "also puts NULL first going up. PostgreSQL puts it last." },
          { part: "ORDER BY city IS NULL, city", text: "puts empty spots last in all three: the test is false (0) for real cities and true (1) for empty ones." },
        ],
      },
      {
        kind: "text",
        heading: "More differences",
        body: "PostgreSQL and SQLite accept `NULLS LAST` after a column. MySQL does not. All three accept `LIMIT 2 OFFSET 1`. PostgreSQL also refuses `SELECT DISTINCT name ... ORDER BY price`, because after removing repeats one name could have several prices. Sort by something you select.",
      },
      {
        kind: "recipe",
        heading: "Harder questions, same choices",
        same: ["Filter.", "Sort, and say what settles ties and where empty values go.", "Cut or remove repeats."],
        decide: ["Sort order", "Danger", "Fix"],
        rows: [
          { question: "Second highest price", picks: ["price, big first", "two items share the top", "DISTINCT, then skip 1"] },
          { question: "Three biggest orders", picks: ["quantity, big first", "a tie at the cut", "add `id`"] },
          { question: "Cities from A to Z, unknown at the end", picks: ["city", "NULL comes first here", "sort by `city IS NULL` first"] },
          { question: "Shortest names first", picks: ["`LENGTH(name)`, the count of letters", "many names are equally long", "add `name`"] },
        ],
      },
      {
        kind: "check",
        question: "Prices are 80, 80 and 50. What does ORDER BY price DESC LIMIT 1 OFFSET 1 return from the price column?",
        options: ["50", "80", "Nothing"],
        answer: 1,
        why: "OFFSET skips one row, not one value. The second row is the other 80.",
      },
      {
        kind: "sqltask",
        heading: "Cities, unknown last",
        task: "Show the **name** and **city** of every student, by city from A to Z, then by name. A missing city goes at the end.",
        hint: "Sort first by the test `city IS NULL`.",
        answer: "SELECT name, city\nFROM students\nORDER BY city IS NULL, city, name;",
        ordered: true,
      },
      {
        kind: "sqltask",
        heading: "Second largest quantity",
        task: "Show the second largest different **quantity** found in the orders.",
        hint: "Remove repeats before skipping.",
        answer: "SELECT DISTINCT quantity\nFROM orders\nORDER BY quantity DESC\nLIMIT 1 OFFSET 1;",
      },
    ],
  },
};
