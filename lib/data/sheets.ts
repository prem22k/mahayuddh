import { createClient } from "@/lib/supabase/client";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { slugifyTitle } from "@/lib/slug";
import { MARKED_SITES } from "@/lib/platforms";
import { listRow, type ListQuestion } from "@/lib/questions";
import { CustomList, ListProblem, UserProblemStatus, TriState, Problem } from "@/types/database";
import { CURATED_SHEETS } from "@/lib/data/curatedSheetsData";
import { DataError } from "@/lib/data/errors";

/** Explicit projections (no `*`): every column of each table, per schema. */
const CUSTOM_LIST_COLUMNS = "id,slug,title,emoji,description,is_curated,created_by,created_at";
// list_problems has no created_at column in the schema.
const LIST_PROBLEM_COLUMNS = "id,list_id,title,title_slug,difficulty,category,order_index";
const STATUS_COLUMNS = "id,user_id,problem_slug,status,solved_at";

export async function getAllLists(): Promise<CustomList[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("custom_lists")
    .select(CUSTOM_LIST_COLUMNS)
    .order("is_curated", { ascending: false });

  if (!error && data && data.length > 0) {
    const existingSlugs = new Set(data.map((l) => l.slug));
    const missingCurated: CustomList[] = CURATED_SHEETS.filter((s) => !existingSlugs.has(s.slug)).map((s) => ({
      id: `curated-${s.slug}`,
      slug: s.slug,
      title: s.title,
      emoji: s.emoji,
      description: s.description,
      is_curated: true,
      created_by: null,
      created_at: new Date().toISOString(),
    }));
    return [...data, ...missingCurated] as CustomList[];
  }

  return CURATED_SHEETS.map((s) => ({
    id: `curated-${s.slug}`,
    slug: s.slug,
    title: s.title,
    emoji: s.emoji,
    description: s.description,
    is_curated: true,
    created_by: null,
    created_at: new Date().toISOString(),
  }));
}

export async function getAllProblems(): Promise<ListProblem[]> {
  const supabase = createClient();
  // Ready-made lists only: people's own lists name topics differently and would take over their rows.
  let query = supabase.from("list_problems").select(`${LIST_PROBLEM_COLUMNS},custom_lists!inner(is_curated)`).eq("custom_lists.is_curated", true);
  // Every caller treats a row as a LeetCode question, so other sites' keys stay out.
  for (const site of MARKED_SITES) query = query.not("title_slug", "like", `${site}-%`);
  const { data, error } = await query.order("order_index", { ascending: true });

  if (!error && data && data.length > 0) {
    return data as ListProblem[];
  }

  // Fallback to all curated problems
  return CURATED_SHEETS.flatMap((s) =>
    s.problems.map((p, idx) => ({
      id: `curated-${s.slug}-${p.title_slug}-${idx}`,
      list_id: `curated-${s.slug}`,
      title: p.title,
      title_slug: p.title_slug,
      difficulty: p.difficulty,
      category: p.category,
      order_index: p.order_index,
      created_at: new Date().toISOString(),
    }))
  );
}

export async function getListWithProblems(slug: string): Promise<{
  list: CustomList | null;
  problems: ListProblem[];
}> {
  const curated = CURATED_SHEETS.find((s) => s.slug === slug);

  // Someone else's list is readable only this way: by its link, one at a time.
  const { data, error } = await createClient().rpc("list_by_link", { p_slug: slug });
  // A read that failed is not a list that doesn't exist. The built-in sheets still open without it.
  if (error && !curated) throw new DataError("getListWithProblems", "Couldn't load this list. Try again.", { cause: error });
  const found = data as { list: CustomList; problems: ListProblem[] } | null;

  let targetList: CustomList | null = found?.list ?? null;
  if (!targetList && curated) {
    targetList = {
      id: `curated-${curated.slug}`,
      slug: curated.slug,
      title: curated.title,
      emoji: curated.emoji,
      description: curated.description,
      is_curated: true,
      created_by: null,
      created_at: new Date().toISOString(),
    };
  }

  if (!targetList) {
    return { list: null, problems: [] };
  }

  let problems: ListProblem[] = found?.problems ?? [];

  // If database has fewer problems than the curated complete set, use complete curated set
  if (curated && problems.length < curated.problems.length) {
    problems = curated.problems.map((p, idx) => ({
      id: `curated-${slug}-${p.title_slug}-${idx}`,
      list_id: targetList?.id || `curated-${slug}`,
      title: p.title,
      title_slug: p.title_slug,
      difficulty: p.difficulty,
      category: p.category,
      order_index: p.order_index,
      created_at: new Date().toISOString(),
    }));
  }

  return {
    list: targetList,
    problems,
  };
}

export async function createCustomList(
  userId: string,
  title: string,
  description: string,
  questions: ListQuestion[]
): Promise<{ success: boolean; slug?: string; error?: string }> {
  const supabase = createClient();
  // Whoever has the link can open the list, so its end must not be guessable.
  // Cap the base at 63 chars: with the 16-char end it must fit the 80-char slug check.
  const end = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
  const slug = `${slugifyTitle(title, 63) || "custom-list"}-${end}`;

  const { data: listData, error: listError } = await supabase
    .from("custom_lists")
    .insert({
      slug,
      title: title.trim(),
      description: description.trim() || null,
      is_curated: false,
      created_by: userId,
    })
    .select()
    .maybeSingle();

  if (listError || !listData) {
    return { success: false, error: listError?.message || "Failed to create list" };
  }

  if (questions.length > 0) {
    const { error } = await supabase.from("list_problems").insert(questions.map((q, i) => ({ list_id: listData.id, ...listRow(q, i) })));
    if (error) {
      // An empty list is worse than none.
      await supabase.from("custom_lists").delete().eq("id", listData.id);
      return { success: false, error: "Couldn't save the questions, so the list wasn't made. Try again." };
    }
  }

  return { success: true, slug };
}

/**
 * Saves a new name, description and set of questions for one of your lists. `shown` are the questions that were on
 * screen to be kept or removed; any we couldn't draw stay. New ones go at the end. Saving again after a failure is safe.
 */
export async function updateCustomList(
  list: { id: string; problems: ListProblem[]; shown: ListQuestion[] },
  title: string,
  description: string,
  questions: ListQuestion[]
): Promise<void> {
  const supabase = createClient();
  const failed = (cause: unknown) => new DataError("updateCustomList", "Couldn't save your changes. Try again.", { cause });
  const { data, error } = await supabase
    .from("custom_lists")
    .update({ title: title.trim(), description: description.trim() || null })
    .eq("id", list.id)
    .select("id");
  if (error || !data?.length) throw failed(error);

  const had = new Set(list.problems.map((p) => p.title_slug));
  const last = Math.max(0, ...list.problems.map((p) => p.order_index));
  const added = questions.filter((q) => !had.has(q.key)).map((q, i) => ({ list_id: list.id, ...listRow(q, last + i) }));
  if (added.length) {
    const { error } = await supabase.from("list_problems").upsert(added, { onConflict: "list_id,title_slug", ignoreDuplicates: true });
    if (error) throw failed(error);
  }

  const kept = new Set(questions.map((q) => q.key));
  const removed = list.shown.filter((q) => !kept.has(q.key)).map((q) => q.key);
  for (let i = 0; i < removed.length; i += 100) {
    const { error } = await supabase.from("list_problems").delete().eq("list_id", list.id).in("title_slug", removed.slice(i, i + 100));
    if (error) throw failed(error);
  }
}

/** Shares one of your lists with a squad you're in. The database sends the squad its alert. */
export async function shareList(id: string, squadId: string): Promise<void> {
  const { error } = await createClient().from("list_squads").insert({ list_id: id, squad_id: squadId });
  // Already shared, from another tab.
  if (!error || error.code === "23505") return;
  if (error.code === "23503") throw new DataError("shareList", "You're not in that squad any more.");
  if (error.code === "54000") throw new DataError("shareList", "You can share lists 20 times a day. Try again tomorrow.", { retryable: false });
  throw new DataError("shareList", "Couldn't share that. Try again.", { cause: error });
}

export async function stopSharingList(id: string, squadId: string): Promise<void> {
  const { error } = await createClient().from("list_squads").delete().eq("list_id", id).eq("squad_id", squadId);
  if (error) throw new DataError("stopSharingList", "Couldn't stop sharing. Try again.", { cause: error });
}

export interface SquadList {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  created_by: string;
  by: string;
  /** The squads you're in that it's shared with. */
  squads: { id: string; name: string }[];
}

/** Every list shared with a squad you're in, yours too, newest share first. */
export async function getSquadLists(): Promise<SquadList[]> {
  const { data, error } = await createClient()
    .from("list_squads")
    .select("squad_id,list:custom_lists(id,slug,title,description,created_by),member:squad_members(squad:squads(name),profile:profiles(username))")
    .order("created_at", { ascending: false });
  if (error) throw new DataError("getSquadLists", "Couldn't load your squad's lists. Try again.", { cause: error });
  type Row = { squad_id: string; list: Omit<SquadList, "by" | "squads"> | null; member: { squad: { name: string } | null; profile: { username: string } | null } | null };
  const lists = new Map<string, SquadList>();
  for (const { squad_id, list, member } of data as unknown as Row[]) {
    if (!list) continue;
    const l = lists.get(list.id) ?? { ...list, by: member?.profile?.username ?? "a squad mate", squads: [] };
    l.squads.push({ id: squad_id, name: member?.squad?.name ?? "your squad" });
    lists.set(list.id, l);
  }
  return [...lists.values()];
}

/** Deletes one of your own lists and its rows; your solves stay. False when nothing was deleted. */
export async function deleteCustomList(id: string): Promise<boolean> {
  const { data, error } = await createClient().from("custom_lists").delete().eq("id", id).select("id");
  if (error) throw new DataError("deleteCustomList", error.message);
  return (data ?? []).length > 0;
}

/**
 * Statuses on these slugs for exactly these users. `user_problem_status` is
 * readable platform-wide, so the member list is required: without it a
 * "squad" count is every user's solves.
 */
export async function getSquadProblemStatuses(
  problemSlugs: string[],
  userIds: string[]
): Promise<UserProblemStatus[]> {
  if (problemSlugs.length === 0 || userIds.length === 0) return [];
  const supabase = createClient();

  const rows: UserProblemStatus[] = [];
  const CHUNK = 200;
  for (let i = 0; i < problemSlugs.length; i += CHUNK) {
    const slice = problemSlugs.slice(i, i + CHUNK);
    const query = supabase
      .from("user_problem_status")
      .select(STATUS_COLUMNS)
      .in("problem_slug", slice)
      .in("user_id", userIds);
    const { data, error } = await query;
    // Silent `continue` here would under-report progress without any signal.
    if (error) {
      throw new DataError("sheets", "Couldn't load your problem statuses. Retry.", { cause: error });
    }
    if (!data) {
      throw new DataError("sheets", "Couldn't load your problem statuses. Retry.");
    }
    rows.push(...(data as UserProblemStatus[]));
  }
  return rows;
}

// Fetch all of a user's statuses at once (used by Arena instead of passing ~3500 slugs).
export async function getUserStatusesBySlugs(userId: string): Promise<UserProblemStatus[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("user_problem_status")
    .select("problem_slug, status, solved_at")
    .eq("user_id", userId);

  // This feeds the Arena progress strip. Returning [] on failure rendered a
  // confident "0 solved" — the most misleading failure mode in the app.
  if (error) {
    throw new DataError("sheets", "Couldn't load your progress. Retry.", { cause: error });
  }
  if (!data) {
    throw new DataError("sheets", "Couldn't load your progress. Retry.");
  }
  return data as UserProblemStatus[];
}

// StatusMap / toStatusMap moved to lib/statusMap.ts: pure, dependency-free, and
// therefore importable from node:test. Re-exported here so existing call sites
// keep working.
export type { StatusMap } from "@/lib/statusMap";
export { toStatusMap } from "@/lib/statusMap";

// Internal use below: the re-exports above are for existing call sites.
import { toStatusMap as buildStatusMap } from "@/lib/statusMap";
import type { StatusMap as StatusMapType } from "@/lib/statusMap";

// Tri-state setter: "solved" | "attempted" | "unsolved" (deletes the row).
// Returns false when the write fails so optimistic UI can roll back.
export async function setProblemStatus(
  userId: string,
  slug: string,
  next: TriState
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } =
      next === "unsolved"
        ? await supabase
            .from("user_problem_status")
            .delete()
            .eq("user_id", userId)
            .eq("problem_slug", slug)
        : await supabase.from("user_problem_status").upsert(
            {
              user_id: userId,
              problem_slug: slug,
              status: next,
              solved_at: new Date().toISOString(),
            },
            { onConflict: "user_id,problem_slug" }
          );
    return !error;
  } catch {
    return false;
  }
}

export async function toggleProblemStatus(userId: string, problemSlug: string, isSolved: boolean) {
  return setProblemStatus(userId, problemSlug, isSolved ? "solved" : "unsolved");
}

export async function batchSetProblemStatuses(
  userId: string,
  slugs: string[],
  next: TriState
): Promise<boolean> {
  const supabase = createClient();
  if (slugs.length === 0) return true;

  if (next === "unsolved") {
    const { error } = await supabase
      .from("user_problem_status")
      .delete()
      .eq("user_id", userId)
      .in("problem_slug", slugs);
    return !error;
  }

  const rows = slugs.map((slug) => ({
    user_id: userId,
    problem_slug: slug,
    status: next,
    solved_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("user_problem_status")
    .upsert(rows, { onConflict: "user_id,problem_slug" });

  return !error;
}

// Joins a curated sheet's problems with the catalog + the user's status map.
export async function getSheetWithCatalog(
  slug: string,
  userId?: string
): Promise<{
  list: CustomList | null;
  problems: ListProblem[];
  catalogBySlug: Map<string, Problem>;
  statusMap: StatusMapType;
}> {
  const { list, problems } = await getListWithProblems(slug);
  const slugs = problems.map((p) => p.title_slug);

  const [catalog, statuses] = await Promise.all([
    getCatalogBySlugs(slugs),
    userId ? getUserStatusesBySlugs(userId) : Promise.resolve([] as UserProblemStatus[]),
  ]);

  return {
    list,
    problems,
    catalogBySlug: new Map(catalog.map((c) => [c.title_slug, c])),
    statusMap: buildStatusMap(statuses),
  };
}
