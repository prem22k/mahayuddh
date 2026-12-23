import type { PatternGuide } from "../../../primers/types.ts";

export const guide: PatternGuide = {
  use: "Changing or removing rows that are already in a table, with one statement.",
  signs: [
    "It says delete, update or change, not show or report.",
    "It says the table must be different afterwards.",
    "It may forbid a `SELECT` answer or a temporary table.",
  ],
  same: [
    "Write a `SELECT` that shows which rows must change.",
    "Choose `DELETE` to remove whole rows, or `UPDATE` to change values in them.",
    "Turn the `SELECT` into that statement, then look at the table again.",
  ],
  decide: [
    { name: "Statement", ask: "Do rows disappear, or do values in them change?" },
    { name: "Which rows", ask: "What test picks exactly the rows to touch?" },
    { name: "New value", ask: "What should the changed column hold?" },
  ],
  questions: {
    "delete-duplicate-emails": {
      about: "Each email should be left once. Remove the repeats and keep the row with the smallest id.",
      spot: "\"Delete\" means the table itself changes. \"Keep the smallest id\" says which copy survives.",
      picks: ["`DELETE`.", "Rows whose id is not the smallest id for their email.", "None. Whole rows go."],
      extra: "A subquery can list the survivors: group by email and take `MIN(id)`. Delete the ids that are not in that list. MySQL will not let the subquery read the table being deleted from, so wrap it once more as a table in brackets with a name.",
    },
    "swap-sex-of-employees": {
      about: "Every `m` in one column must become `f`, and every `f` must become `m`, using a single change.",
      spot: "\"Swap\" in one statement, with no temporary table.",
      picks: ["`UPDATE`.", "All rows, so there is no `WHERE`.", "A `CASE` that looks at the old value and gives the other one."],
      extra: "Two separate updates fail: the first turns every `m` into `f`, and the second then turns all of them into `m`. One `UPDATE` reads each row's old value once, so `CASE` can choose the opposite safely.",
    },
  },
};
