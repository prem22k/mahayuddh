import { NextResponse } from "next/server";
import { questionIndex } from "@/lib/data/questions.server";
import { getPatternSet } from "@/lib/practice";
import { MARKED_SITES, siteKeyOf } from "@/lib/platforms";
import { findQuestions, parseKeys, parseQuery, rowsByKeys } from "@/lib/questions";
import { redactForLog } from "@/lib/security/log";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

const HEADERS = { "Cache-Control": "private, no-store" };
const PAGE = 1000;

/** The database hands out 1,000 rows at a time. */
async function all<T>(read: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await read(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < PAGE) return rows;
  }
}

/** What this person has solved, read with their own session so the database decides what they may see. */
async function solvedBy(userId: string): Promise<Set<string>> {
  const db = await createClient();
  const [statuses, marks, proven] = await Promise.all([
    all<{ problem_slug: string }>((from, to) =>
      db.from("user_problem_status").select("problem_slug").eq("user_id", userId).eq("status", "solved").order("problem_slug").range(from, to)
    ),
    all<{ url: string | null }>((from, to) =>
      db.from("external_solves").select("url").eq("user_id", userId).in("platform", [...MARKED_SITES]).order("id").range(from, to)
    ),
    all<{ question_key: string }>((from, to) =>
      db.from("site_solves").select("question_key").eq("user_id", userId).order("question_key").range(from, to)
    ),
  ]);
  return new Set([
    ...statuses.map((s) => s.problem_slug.toLowerCase()),
    ...marks.flatMap((m) => siteKeyOf(m.url) ?? []),
    ...proven.map((s) => s.question_key),
  ]);
}

/** GET /api/questions?q&site&topic&level&todo=1&pattern&page: one page of the question library. */
export async function GET(request: Request) {
  const auth = await requireUser(request, "/api/questions");
  if (auth.response) return auth.response;

  const keysParam = new URL(request.url).searchParams.get("keys");
  if (keysParam !== null) {
    const keys = parseKeys(keysParam);
    if (typeof keys === "string") return NextResponse.json({ error: keys }, { status: 400, headers: HEADERS });
    try {
      const index = await questionIndex();
      return NextResponse.json({ rows: rowsByKeys(index.rows, keys), partial: index.partial }, { headers: HEADERS });
    } catch (e) {
      console.error("[questions] failed:", redactForLog({ message: e instanceof Error ? e.message : String(e) }));
      return NextResponse.json({ error: "Couldn't load the questions. Try again." }, { status: 503, headers: HEADERS });
    }
  }

  const query = parseQuery(new URL(request.url).searchParams);
  if (typeof query === "string") return NextResponse.json({ error: query }, { status: 400, headers: HEADERS });

  try {
    const [index, solved, set] = await Promise.all([
      questionIndex(),
      solvedBy(auth.user.id),
      query.pattern ? getPatternSet(query.pattern) : null,
    ]);
    const path = new Set(set?.groups.flatMap((g) => g.questions.map((q) => q.slug)));
    const found = findQuestions(index.rows, query, solved, path);
    // Which rows on this page were solved when they were counted, so the screen can keep its total right after a mark.
    const solvedKeys = found.rows.flatMap((r) => (solved.has(r.key) ? [r.key] : []));
    return NextResponse.json({ ...found, solvedKeys, partial: index.partial }, { headers: HEADERS });
  } catch (e) {
    console.error("[questions] failed:", redactForLog({ message: e instanceof Error ? e.message : String(e) }));
    return NextResponse.json({ error: "Couldn't load the questions. Try again." }, { status: 503, headers: HEADERS });
  }
}
