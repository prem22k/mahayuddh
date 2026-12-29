"use client";

import React from "react";
import { QuestionList } from "@/components/practice/QuestionList";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { useCachedQuery } from "@/lib/cache/query";
import { getQuestionsByKeys } from "@/lib/data/questions";
import { siteOfKey } from "@/lib/platforms";
import { ownRows, plain, type ListQuestion } from "@/lib/questions";
import type { ListProblem } from "@/types/database";

/** What a list someone made needs: its rows from any site, your solves on all of them, and the filter. */
export function useOwnList(problems: ListProblem[], on: boolean) {
  const keys = problems.map((p) => p.title_slug);
  const query = useCachedQuery(on && keys.length ? ["list-questions", keys.join()] : null, () => getQuestionsByKeys(keys));
  const { user, ready, failed, retry, solved, proven, glyph } = useMyStatuses({ marked: on });

  const matches = (row: ListQuestion, filter: "All" | "Solved" | "Attempted" | "To do", search: string) => {
    const status = solved(row.key) ? "Solved" : glyph(row.key) === "attempted" ? "Attempted" : "To do";
    if (filter !== "All" && filter !== status) return false;
    const q = plain(search);
    return !search || (!!q && plain(`${row.title} ${row.number ?? ""} ${row.code ?? ""} ${row.code?.replaceAll(" ", "") ?? ""}`).includes(q));
  };

  return {
    ...ownRows(problems, query.data ?? []),
    leetcode: problems.filter((p) => siteOfKey(p.title_slug) === "leetcode"),
    query,
    // Until every site's solves are in, any count would be too low.
    waiting: on && !!user && !ready && !failed,
    failed: on && failed,
    retry,
    solved,
    proven,
    matches,
  };
}

/** One list in the order it was made, with a line for the questions we can't draw any more. */
export function OwnList({ rows, unknown }: { rows: ListQuestion[]; unknown: number }) {
  return (
    <>
      {unknown > 0 && (
        <p className="mb-3 text-sm text-text-secondary">
          We no longer know {unknown === 1 ? "1 question" : `${unknown} questions`} in this list, so {unknown === 1 ? "it isn't" : "they aren't"} shown.
        </p>
      )}
      <QuestionList rows={rows} />
    </>
  );
}
