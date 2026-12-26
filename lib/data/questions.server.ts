// Server only: reads the catalog with the service key.
import ATCODER from "@/content/practice/atcoder.json";
import CODEFORCES from "@/content/practice/codeforces.json";
import CSES from "@/content/practice/cses.json";
import HACKERRANK from "@/content/practice/hackerrank.json";
import { HACKERRANK_SQL } from "@/content/learn/sql/hackerrank";
import { hackerRankUrl } from "@/lib/platforms";
import { atcoderRow, codeforcesRow, fileRow, leetcodeRow, sortRows, type AtcoderRow, type CodeforcesRow, type FileRow, type QuestionRow } from "@/lib/questions";
import { redactForLog } from "@/lib/security/log";
import { getServiceClient } from "@/lib/supabase/service";

const fromFiles = (): QuestionRow[] => [
  ...(HACKERRANK as unknown as FileRow[]).map((r) => fileRow("hackerrank", r)),
  ...Object.values(HACKERRANK_SQL)
    .flat()
    .map((q) => fileRow("hackerrank", [q.title, hackerRankUrl(q.slug), q.difficulty, ["sql"]])),
  ...(CODEFORCES as unknown as CodeforcesRow[]).map(codeforcesRow),
  ...(ATCODER as unknown as AtcoderRow[]).map(atcoderRow),
  ...(CSES as unknown as FileRow[]).map((r) => fileRow("cses", r)),
];

const PAGE = 1000;

async function fromDatabase(): Promise<QuestionRow[]> {
  const db = getServiceClient();
  if (!db) throw new Error("no service key");
  const free = (columns: string, opts?: { count: "exact"; head: true }) => db.from("problems").select(columns, opts).eq("paid_only", false);
  const { count, error } = await free("title_slug", { count: "exact", head: true });
  if (error || !count) throw new Error(error?.message ?? "the problems table is empty");
  const pages = await Promise.all(
    Array.from({ length: Math.ceil(count / PAGE) }, (_, i) =>
      free("title_slug,title,difficulty,question_id,topics")
        .order("title_slug")
        .range(i * PAGE, (i + 1) * PAGE - 1)
    )
  );
  return pages.flatMap((p) => {
    if (p.error) throw new Error(p.error.message);
    return (p.data as unknown as Parameters<typeof leetcodeRow>[0][]).map(leetcodeRow);
  });
}

export interface QuestionIndex {
  rows: QuestionRow[];
  /** The database couldn't be read, so there are no LeetCode questions. */
  partial: boolean;
}

let cached: { index: Promise<QuestionIndex>; until: number } | null = null;

/** Every question we know, built once per server instance and kept for an hour. */
export function questionIndex(): Promise<QuestionIndex> {
  if (cached && Date.now() < cached.until) return cached.index;
  const index = fromDatabase().then(
    (rows) => ({ rows: sortRows([...rows, ...fromFiles()]), partial: false }),
    (e) => {
      console.error("[questions] catalog read failed:", redactForLog({ message: e instanceof Error ? e.message : String(e) }));
      cached = null; // try again on the next request
      return { rows: sortRows(fromFiles()), partial: true };
    }
  );
  cached = { index, until: Date.now() + 60 * 60_000 };
  return index;
}
