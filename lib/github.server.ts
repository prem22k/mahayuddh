// Server only: what GitHub shows everyone about a person, through its official API.
import type { SupabaseClient } from "@supabase/supabase-js";
import { githubStats, type GitHubCalendar, type GitHubStats, type GitHubUser } from "@/lib/profileStats";

/** The GitHub account someone signed in with or connected, so it is theirs. */
export async function githubAccount(db: SupabaseClient, userId: string): Promise<{ id: string; login: string } | null> {
  const { data } = await db.auth.admin.getUserById(userId);
  const found = data.user?.identities?.find((i) => i.provider === "github")?.identity_data;
  return found?.user_name && found.provider_id ? { id: String(found.provider_id), login: String(found.user_name) } : null;
}

const CALENDAR = "contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}";
const USER = `query($login:String!){user(login:$login){databaseId login
  contributionsCollection{contributionYears ${CALENDAR}}
  pullRequests{totalCount}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:STARGAZERS,direction:DESC}){nodes{stargazerCount languages(first:8,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
  pinnedItems(first:6,types:REPOSITORY){nodes{...on Repository{name description url stargazerCount primaryLanguage{name}}}}}}`;

/** Kept for six hours, so a profile many people open asks GitHub only once. */
async function ask<T>(query: string, login: string): Promise<T | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "mahayuddh" },
    body: JSON.stringify({ query, variables: { login } }),
    next: { revalidate: 21_600 },
    signal: AbortSignal.timeout(6_000),
  });
  return ((await res.json()) as { data?: { user?: T | null } }).data?.user ?? null;
}

/** Null when GitHub didn't answer, or when the name now belongs to someone else. */
export async function readGitHub(account: { id: string; login: string }): Promise<GitHubStats | null> {
  try {
    const user = await ask<GitHubUser>(USER, account.login);
    if (!user || String(user.databaseId) !== account.id) return null;
    const years = user.contributionsCollection.contributionYears.filter(Number.isInteger);
    const each = years.map((y) => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){${CALENDAR}}`);
    const past = each.length ? await ask<Record<string, { contributionCalendar: GitHubCalendar }>>(`query($login:String!){user(login:$login){${each.join(" ")}}}`, account.login) : {};
    return past && githubStats(user, Object.values(past).map((y) => y.contributionCalendar));
  } catch {
    return null;
  }
}
