import type { PatternGuide } from "../../../primers/types.ts";

export const guide: PatternGuide = {
  use: "Picking rows and columns out of one table, and working out new values from each row.",
  signs: [
    "Every fact you need is in one table.",
    "It asks to find or report the rows that meet a condition.",
    "It asks for a new value or label worked out from a single row.",
    "Nothing has to be counted or added up across rows.",
  ],
  same: [
    "Name the table after FROM.",
    "Put the condition for rows after WHERE, if some rows are left out.",
    "List the asked columns after SELECT, with the asked names.",
    "Sort or remove repeats if the question says so.",
  ],
  decide: [
    { name: "Rows", ask: "Which rows belong in the answer?" },
    { name: "Columns", ask: "Which columns or new values are shown, and under what names?" },
    { name: "Order and repeats", ask: "Must the rows be sorted or made unique?" },
  ],
  questions: {
    "recyclable-and-low-fat-products": {
      about: "From a list of products, find the ids of those marked yes for both low fat and recyclable.",
      spot: "Two yes or no columns, and a product must pass both.",
      picks: ["Low fat is `'Y'` and recyclable is `'Y'`.", "The product id only.", "Neither is needed."],
    },
    "find-customer-referee": {
      about: "Each customer may have been referred by another customer. Name those who were not referred by customer number 2.",
      spot: "A \"not equal\" question on a column that can be empty.",
      picks: ["The referee is not 2, or there is no referee at all.", "The name only.", "Neither is needed."],
      extra: "A customer with no referee has NULL there. Comparing NULL with 2 gives unknown, so that row is dropped unless you also ask `IS NULL`.",
    },
    "big-countries": {
      about: "A country is big if its area is at least 3000000 or its population at least 25000000. List the big ones.",
      spot: "Two limits, and passing either one is enough.",
      picks: ["Area reaches its limit, or population reaches its limit.", "Name, population and area.", "Neither is needed."],
      extra: "\"At least\" includes the limit itself. A country that passes both still appears once, because WHERE checks each row one time.",
    },
    "article-views-i": {
      about: "A log records who viewed which article, and who wrote it. Find the authors who viewed an article of their own, smallest id first.",
      spot: "Compare two columns of the same row, then list each person once.",
      picks: ["The author's number equals the viewer's number.", "The author's number, renamed `id`.", "Unique, sorted from small to large."],
      extra: "The log may hold the same view more than once, and one author may view several of their articles. DISTINCT keeps each author once.",
    },
    "invalid-tweets": {
      about: "A tweet is invalid when its text is longer than 15 characters. Find the ids of the invalid ones.",
      spot: "A test on each row, about how long its text is.",
      picks: ["The length of the content is more than 15.", "The tweet id only.", "Neither is needed."],
      extra: "A function takes a value and gives back a result. `LENGTH(text)` gives the number of characters in SQLite and PostgreSQL. In MySQL use `CHAR_LENGTH(text)`, because its `LENGTH` counts bytes, and some characters take several bytes. Exactly 15 is still valid.",
    },
    "not-boring-movies": {
      about: "Report the films with an odd id whose description is not the word boring, best rated first.",
      spot: "Two conditions on a row, followed by a required order.",
      picks: ["The id is odd, and the description is not `'boring'`.", "All the columns.", "Sorted by rating, highest first."],
      extra: "`%` gives the remainder after dividing. An odd number leaves 1 when divided by 2.",
    },
    "patients-with-a-condition": {
      about: "Each patient has a text of condition codes separated by spaces. Find patients with any code that starts with DIAB1.",
      spot: "Part of a text must match, so this is a LIKE test.",
      picks: ["The text starts with DIAB1, or has a space followed by DIAB1 somewhere.", "Patient id, name and conditions.", "Neither is needed."],
      extra: "A code starts either at the very beginning of the text or right after a space, so write one LIKE pattern for each case and join them with OR. A single pattern with `%` on both sides would wrongly accept a code like `XDIAB100`, where DIAB1 is inside a longer code.",
    },
    "calculate-special-bonus": {
      about: "An employee gets their whole salary as a bonus if their id is odd and their name does not start with M. Others get 0. Sort by employee id.",
      spot: "Everyone stays in the answer, and a rule decides each value.",
      picks: ["All employees, so no WHERE.", "The employee id, and `bonus` made with CASE.", "Sorted by employee id."],
      extra: "Both halves go in one WHEN, joined by AND. `name NOT LIKE 'M%'` means the name does not start with M, and ELSE gives 0.",
    },
    "triangle-judgement": {
      about: "Each row holds three line lengths. Say for each row whether the three can form a triangle.",
      spot: "A Yes or No label worked out from three columns of the same row.",
      picks: ["All rows.", "The three lengths, and `triangle` made with CASE.", "Neither is needed."],
      extra: "Three lines close into a triangle only when every pair added together is longer than the third. That is three tests joined by AND. Equal is not enough: lengths 1, 2 and 3 lie flat.",
    },
  },
};
