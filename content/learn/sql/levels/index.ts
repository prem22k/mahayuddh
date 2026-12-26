import type { LearnLesson } from "../../types.ts";
import { levels as tablesLevels } from "./tables.ts";
import { levels as filteringLevels } from "./filtering.ts";
import { levels as moreTestsLevels } from "./more-tests.ts";
import { levels as sortingRowsLevels } from "./sorting-rows.ts";
import { levels as missingValuesLevels } from "./missing-values.ts";
import { levels as makingColumnsLevels } from "./making-columns.ts";
import { levels as countingLevels } from "./counting.ts";
import { levels as groupsLevels } from "./groups.ts";
import { levels as havingLevels } from "./having.ts";
import { levels as twoTablesLevels } from "./two-tables.ts";
import { levels as innerJoinLevels } from "./inner-join.ts";
import { levels as leftJoinLevels } from "./left-join.ts";
import { levels as moreJoinsLevels } from "./more-joins.ts";
import { levels as subqueriesLevels } from "./subqueries.ts";
import { levels as withLevels } from "./with.ts";
import { levels as rankingLevels } from "./ranking.ts";
import { levels as runningTotalsLevels } from "./running-totals.ts";
import { levels as datesLevels } from "./dates.ts";
import { levels as unionLevels } from "./union.ts";
import { levels as insertUpdateDeleteLevels } from "./insert-update-delete.ts";
import { levels as createTableLevels } from "./create-table.ts";
import { levels as howItRunsLevels } from "./how-it-runs.ts";
import { levels as whichDatabaseLevels } from "./which-database.ts";
import { levels as interviewQuestionsLevels } from "./interview-questions.ts";

/** The intermediate and advanced level of every SQL lesson, by slug. */
export const LEVELS: Record<string, NonNullable<LearnLesson["levels"]>> = {
  "tables": tablesLevels,
  "filtering": filteringLevels,
  "more-tests": moreTestsLevels,
  "sorting-rows": sortingRowsLevels,
  "missing-values": missingValuesLevels,
  "making-columns": makingColumnsLevels,
  "counting": countingLevels,
  "groups": groupsLevels,
  "having": havingLevels,
  "two-tables": twoTablesLevels,
  "inner-join": innerJoinLevels,
  "left-join": leftJoinLevels,
  "more-joins": moreJoinsLevels,
  "subqueries": subqueriesLevels,
  "with": withLevels,
  "ranking": rankingLevels,
  "running-totals": runningTotalsLevels,
  "dates": datesLevels,
  "union": unionLevels,
  "insert-update-delete": insertUpdateDeleteLevels,
  "create-table": createTableLevels,
  "how-it-runs": howItRunsLevels,
  "which-database": whichDatabaseLevels,
  "interview-questions": interviewQuestionsLevels,
};
