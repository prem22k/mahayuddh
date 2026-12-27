import { NextResponse } from "next/server";
import { lookUpYear } from "@/lib/leetcode";
import { normalizeLeetCodeHandle } from "@/lib/leetcodeVerify";
import { buildRewind } from "@/lib/rewind";
import { rewindYear, yearBoundsUTC } from "@/lib/rewindSeason";
import { readJsonBounded } from "@/lib/security/body";
import { logSecurityEvent, redactForLog } from "@/lib/security/log";
import { getServiceClient, requireUser } from "@/lib/supabase/service";
import { yearTitles } from "@/lib/yearTitle";

export const dynamic = "force-dynamic";

/** Names a day for one person, and for the whole site: each may be a request to LeetCode. */
const PER_PERSON = 15;
const PER_SITE = 2000;

const say = (status: number, error: string) => NextResponse.json({ error }, { status });

/**
 * POST /api/rewind/look {username}
 *
 * The public year of a LeetCode name, before anyone proves it is theirs. Only
 * the person who asked sees it: nothing is saved, the name isn't logged, and
 * the answer never carries a link to share (yearToken in lib/rewindLink.ts).
 */
export async function POST(request: Request) {
  const supabase = getServiceClient();
  if (!supabase) return say(500, "Server misconfigured");
  const auth = await requireUser(request, "/api/rewind/look");
  if (auth.response) return auth.response;

  const parsed = await readJsonBounded<{ username?: unknown }>(request);
  if (!parsed.ok) return say(413, "Request body too large.");
  const name = normalizeLeetCodeHandle(parsed.value?.username);
  if (!name) return say(400, "That doesn't look like a LeetCode username.");

  const { data: verdict, error } = await supabase.rpc("take_year_look", { p_user: auth.user.id, p_person: PER_PERSON, p_site: PER_SITE });
  if (error) {
    console.error("[rewind/look] limit check failed:", redactForLog({ message: error.message }));
    return say(503, "Couldn't look it up just now. Try again in a minute.");
  }
  if (verdict !== "ok") {
    logSecurityEvent("rate_limit.exceeded", { route: "/api/rewind/look", actor_id: auth.user.id, scope: verdict });
    return say(429, "That's all the names we can look up today. Prove yours to see your year, or come back tomorrow.");
  }

  const { data: owner, error: ownerError } = await supabase
    .from("profiles")
    .select("id")
    .eq("leetcode_username", name)
    .not("leetcode_verified_at", "is", null)
    .neq("id", auth.user.id)
    .maybeSingle();
  if (ownerError) return say(503, "Couldn't look it up just now. Try again in a minute.");
  if (owner) return say(409, `Someone on Mahayuddh already proved @${name} is theirs. If it's yours, prove it to take it back.`);

  const year = rewindYear();
  const found = await lookUpYear(name, year);
  if (found.status === "not_found") return say(404, `No LeetCode account called @${name}. Check the spelling.`);
  if (found.status === "unreachable") return say(503, "Couldn't reach LeetCode. Try again in a minute.");

  const data = buildRewind({
    year,
    now: Date.now(),
    name,
    joinedAt: yearBoundsUTC(year).from,
    leetcode: "unproven",
    calendar: found.days,
    events: [],
    sessions: [],
    external: [],
    lessonsReadAt: [],
    squad: null,
    problems: {},
    paths: {},
  });
  const [title] = yearTitles(data);
  if (!title) return say(404, `LeetCode shows no days in ${year} for @${name}. Try another name, or close this and start your year today.`);
  return NextResponse.json({ data, title });
}
