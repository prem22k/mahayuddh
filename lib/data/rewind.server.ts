/**
 * SERVER-ONLY. Reads for the year in review.
 *
 * Everything is read as the signed-in person, so RLS applies. A null answer
 * means signed out or, for a squad, not a member.
 */
import { createClient } from "@/lib/supabase/server";
import { fetchYearActivity } from "@/lib/leetcode";
import { siteKeyOf } from "@/lib/platforms";
import { patternEntries, sqlEntries } from "@/lib/practice";
import {
  buildRewind,
  buildSquadRewind,
  type Rewind,
  type RewindEvent,
  type RewindProblem,
  type SquadRewind,
} from "@/lib/rewind";
import { yearBoundsUTC } from "@/lib/rewindSeason";

type Client = Awaited<ReturnType<typeof createClient>>;

// PostgREST returns at most 1000 rows a request (max_rows), so longer years are read in pages.
const PAGE = 1000;
const MAX_PAGES = 10;
const MAX_MEMBERS = 50;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function rows<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>, maxPages = MAX_PAGES): Promise<T[]> {
  const all: T[] = [];
  for (let i = 0; i < maxPages; i++) {
    const { data, error } = await page(i * PAGE, (i + 1) * PAGE - 1);
    // A half-read year would show wrong numbers as facts, so fail instead.
    if (error) throw new Error("Couldn't read your year. Try again.", { cause: error });
    const batch = (data ?? []) as T[];
    all.push(...batch);
    if (batch.length < PAGE) break;
  }
  return all;
}

interface EventRow {
  user_id: string;
  problem_slug: string;
  kind: string;
  battle_id: string | null;
  duration_sec: number | null;
  imported: string | null;
  created_at: string;
}

interface Bounds {
  from: string;
  to: string;
}

/** Each person's events, in the order the people were given. */
async function eventsOf(supabase: Client, userIds: string[], { from, to }: Bounds): Promise<RewindEvent[][]> {
  const data = await rows<EventRow>((a, b) =>
    supabase
      .from("problem_events")
      .select("user_id,problem_slug,kind,battle_id,duration_sec,imported:metadata->>imported,created_at")
      .in("user_id", userIds)
      .gte("created_at", from)
      .lt("created_at", to)
      .order("created_at")
      .order("id")
      .range(a, b),
    MAX_PAGES * userIds.length
  );
  const byPerson = new Map(userIds.map((id) => [id, [] as RewindEvent[]]));
  for (const e of data) {
    byPerson.get(e.user_id)?.push({
      slug: e.problem_slug,
      kind: e.kind,
      at: e.created_at,
      sec: e.duration_sec,
      imported: e.imported === "true",
      battleId: e.battle_id,
    });
  }
  return [...byPerson.values()];
}

/** Everything someone did between two instants that we have on record. Read it only as that person: hand marks are theirs. */
export async function doneHere(supabase: Client, userId: string, bounds: Bounds) {
  const { from, to } = bounds;
  const [[events], siteSolves, sessions, marked, lessons] = await Promise.all([
    eventsOf(supabase, [userId], bounds),
    rows<{ question_key: string; level: string | null; solved_at: string }>((a, b) =>
      supabase
        .from("site_solves")
        .select("question_key,level,solved_at")
        .eq("user_id", userId)
        .gte("solved_at", from)
        .lt("solved_at", to)
        .order("solved_at")
        .order("question_key")
        .range(a, b)
    ),
    rows<{ id: string; ended_at: string }>((a, b) =>
      supabase.from("battles").select("id,ended_at").eq("user_id", userId).gte("ended_at", from).lt("ended_at", to).order("ended_at").order("id").range(a, b)
    ),
    rows<{ id: string; platform: string; title: string; url: string | null; difficulty: string | null; created_at: string }>((a, b) =>
      supabase
        .from("external_solves")
        .select("id,platform,title,url,difficulty,created_at")
        .eq("user_id", userId)
        .gte("created_at", from)
        .lt("created_at", to)
        .order("created_at")
        .order("id")
        .range(a, b)
    ),
    rows<{ read_at: string }>((a, b) =>
      supabase.from("primer_progress").select("read_at").eq("user_id", userId).gte("read_at", from).lt("read_at", to).order("primer_slug").range(a, b)
    ),
  ]);
  const onRecord = new Set<string | null>(siteSolves.map((s) => s.question_key));
  const sqlKeys = new Set<string | null>(sqlEntries().flatMap((group) => group.questions.map((q) => q.slug)));
  return {
    events,
    sessions: sessions.map((s) => ({ id: s.id, endedAt: s.ended_at })),
    external: [
      ...siteSolves.map((s) => ({ key: s.question_key, difficulty: s.level, at: s.solved_at })),
      // The site's own record of a question replaces your mark on it.
      ...marked
        .filter((m) => !onRecord.has(siteKeyOf(m.url)))
        .map((m) => ({
          key: m.url ?? `${m.platform}:${m.title.trim().toLowerCase()}`,
          difficulty: m.difficulty,
          at: m.created_at,
          sql: sqlKeys.has(siteKeyOf(m.url)),
        })),
    ],
    lessonsReadAt: lessons.map((l) => l.read_at),
  };
}

async function catalogue(supabase: Client, events: RewindEvent[]) {
  const slugs = [...new Set(events.map((e) => e.slug))];
  const chunks = Array.from({ length: Math.ceil(slugs.length / 200) }, (_, i) => slugs.slice(i * 200, i * 200 + 200));
  const [parts, ...found] = await Promise.all([
    patternEntries(),
    ...chunks.map((chunk) =>
      rows<{ title_slug: string; title: string; difficulty: string; topics: string[] | null }>((a, b) =>
        supabase.from("problems").select("title_slug,title,difficulty,topics").in("title_slug", chunk).order("title_slug").range(a, b)
      )
    ),
  ]);
  const problems: Record<string, RewindProblem> = {};
  for (const p of found.flat()) {
    if (p.difficulty === "Easy" || p.difficulty === "Medium" || p.difficulty === "Hard") {
      problems[p.title_slug] = { title: p.title, level: p.difficulty, topics: p.topics ?? [] };
    }
  }
  // A question on two paths belongs to the earlier pattern on the roadmap.
  const paths: Record<string, string> = {};
  for (const pattern of parts.flatMap((part) => part.patterns)) {
    for (const q of pattern.questions) paths[q.slug] ??= pattern.title;
  }
  return { problems, paths };
}

interface MemberRow {
  user_id: string;
  profile: { username: string; avatar_url: string | null; created_at: string } | null;
}

const membersOf = (supabase: Client, squadId: string) =>
  rows<MemberRow>((a, b) =>
    supabase
      .from("squad_members")
      .select("user_id,profile:user_id (username,avatar_url,created_at)")
      .eq("squad_id", squadId)
      .order("joined_at")
      .order("user_id")
      .range(a, b)
  ).then((list) => list.slice(0, MAX_MEMBERS));

/** The squad's name, or null unless this person is in it: a public squad's year is still only for its members. */
async function mySquadName(supabase: Client, squadId: string, userId: string): Promise<string | null> {
  const [member, squad] = await Promise.all([
    supabase.from("squad_members").select("user_id").eq("squad_id", squadId).eq("user_id", userId).maybeSingle(),
    supabase.from("squads").select("name").eq("id", squadId).maybeSingle(),
  ]);
  if (member.error || squad.error) throw new Error("Couldn't read your squad. Try again.", { cause: member.error ?? squad.error });
  return member.data ? ((squad.data as { name: string } | null)?.name ?? null) : null;
}

async function signedIn() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

async function mySquad(supabase: Client, userId: string, activeId: string | null, year: number) {
  const { data, error } = await supabase
    .from("squad_members")
    .select("squad_id")
    .eq("user_id", userId)
    .order("joined_at")
    .limit(20);
  if (error) throw new Error("Couldn't read your squad. Try again.", { cause: error });
  const ids = ((data ?? []) as { squad_id: string }[]).map((m) => m.squad_id);
  const id = activeId && ids.includes(activeId) ? activeId : ids[0];
  if (!id) return null;
  const [name, members] = await Promise.all([mySquadName(supabase, id, userId), membersOf(supabase, id)]);
  if (name === null) return null;
  const others = members.filter((m) => m.user_id !== userId);
  const events = await eventsOf(supabase, others.map((m) => m.user_id), yearBoundsUTC(year));
  const friends = others.map((m, i) => ({
    name: m.profile?.username ?? "member",
    avatar: m.profile?.avatar_url ?? null,
    events: events[i],
  }));
  return { id, name, friends };
}

export async function getMyRewind(year: number): Promise<Rewind | null> {
  const { supabase, user } = await signedIn();
  if (!user) return null;
  const { data, error } = await supabase.rpc("my_profile").maybeSingle();
  if (error) throw new Error("Couldn't read your year. Try again.", { cause: error });
  const profile = data as {
    username: string;
    created_at: string;
    leetcode_username: string | null;
    leetcode_verified_at: string | null;
    active_squad_id: string | null;
  } | null;
  if (!profile) return null;

  const handle = profile.leetcode_username;
  const proven = !!handle && !!profile.leetcode_verified_at;

  const [calendar, done, squad] = await Promise.all([
    proven ? fetchYearActivity(handle, year) : null,
    doneHere(supabase, user.id, yearBoundsUTC(year)),
    mySquad(supabase, user.id, profile.active_squad_id, year),
  ]);

  return buildRewind({
    year,
    now: Date.now(),
    name: profile.username,
    joinedAt: profile.created_at,
    leetcode: !handle ? "none" : !proven ? "prove" : calendar ? "yes" : "failed",
    calendar,
    ...done,
    squad,
    ...(await catalogue(supabase, done.events)),
  });
}

export async function getSquadRewind(squadId: string, year: number): Promise<SquadRewind | null> {
  if (!UUID.test(squadId)) return null;
  const { supabase, user } = await signedIn();
  if (!user) return null;
  const name = await mySquadName(supabase, squadId, user.id);
  if (name === null) return null;

  const members = await membersOf(supabase, squadId);
  const ids = members.map((m) => m.user_id);
  const { from, to } = yearBoundsUTC(year);
  const [events, challenges] = await Promise.all([
    eventsOf(supabase, ids, { from, to }),
    rows<{ from_user: string; to_user: string; status: string; created_at: string }>((a, b) =>
      supabase
        .from("suggestions")
        .select("from_user,to_user,status,created_at")
        .in("from_user", ids)
        .in("to_user", ids)
        .gte("created_at", from)
        .lt("created_at", to)
        .order("created_at")
        .order("id")
        .range(a, b)
    ),
  ]);

  return buildSquadRewind({
    year,
    now: Date.now(),
    id: squadId,
    name,
    members: members.map((m, i) => ({
      id: m.user_id,
      name: m.profile?.username ?? "member",
      avatar: m.profile?.avatar_url ?? null,
      you: m.user_id === user.id,
      joinedAt: m.profile?.created_at ?? from,
      events: events[i],
    })),
    challenges: challenges.map((c) => ({ from: c.from_user, to: c.to_user, status: c.status, at: c.created_at })),
    ...(await catalogue(supabase, events.flat())),
  });
}
