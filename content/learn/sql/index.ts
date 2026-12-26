import type { LearnTrack } from "../types.ts";
import { fest, setup } from "./data.ts";
import { LEVELS } from "./levels/index.ts";
import { lesson as tables } from "./tables.ts";
import { lesson as filtering } from "./filtering.ts";
import { lesson as moreTests } from "./more-tests.ts";
import { lesson as sortingRows } from "./sorting-rows.ts";
import { lesson as missingValues } from "./missing-values.ts";
import { lesson as makingColumns } from "./making-columns.ts";
import { lesson as counting } from "./counting.ts";
import { lesson as groups } from "./groups.ts";
import { lesson as having } from "./having.ts";
import { lesson as twoTables } from "./two-tables.ts";
import { lesson as innerJoin } from "./inner-join.ts";
import { lesson as leftJoin } from "./left-join.ts";
import { lesson as moreJoins } from "./more-joins.ts";
import { lesson as subqueries } from "./subqueries.ts";
import { lesson as withStep } from "./with.ts";
import { lesson as ranking } from "./ranking.ts";
import { lesson as runningTotals } from "./running-totals.ts";
import { lesson as dates } from "./dates.ts";
import { lesson as union } from "./union.ts";
import { lesson as changingRows } from "./insert-update-delete.ts";
import { lesson as createTable } from "./create-table.ts";
import { lesson as howItRuns } from "./how-it-runs.ts";
import { lesson as whichDatabase } from "./which-database.ts";
import { lesson as interviewQuestions } from "./interview-questions.ts";

export const sql: LearnTrack = {
  slug: "sql",
  title: "SQL from zero",
  intro: "Ask questions about data and get answers. Every query runs right here on the page, so you learn by typing. You don't need to know any other programming.",
  setup: setup + fest,
  parts: [
    { title: "Reading one table", lessons: [tables, filtering, moreTests, sortingRows, missingValues, makingColumns] },
    { title: "Summing up", lessons: [counting, groups, having] },
    { title: "Joining tables", lessons: [twoTables, innerJoin, leftJoin, moreJoins] },
    { title: "Queries inside queries", lessons: [subqueries, withStep] },
    { title: "Interview level", lessons: [ranking, runningTotals, dates, union] },
    { title: "Changing data", lessons: [changingRows, createTable] },
    { title: "Getting ready", lessons: [howItRuns, whichDatabase, interviewQuestions] },
  ].map((p) => ({ ...p, lessons: p.lessons.map((l) => ({ ...l, levels: LEVELS[l.slug] })) })),
};
