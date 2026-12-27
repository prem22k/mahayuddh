import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types/database";
import { track } from "@/lib/analytics";

import { PUBLIC_PROFILE_COLUMNS } from "@/lib/data/profileColumns";

// The column lists live in profileColumns.ts so server routes and /api/health
// can import them without this browser module.
export { PUBLIC_PROFILE_COLUMNS, OWN_PROFILE_COLUMNS } from "@/lib/data/profileColumns";

export async function getProfileByLeetcodeUsername(leetcodeUsername: string): Promise<Profile | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PUBLIC_PROFILE_COLUMNS)
    .eq("leetcode_username", leetcodeUsername)
    .maybeSingle();

  if (error || !data) return null;
  return data as Profile;
}

/** What you said you practise for. Browsers can't read that column, so our server reads it for its owner. */
export async function getMyObjective(): Promise<string | null> {
  const { data: { session } } = await createClient().auth.getSession();
  const res = await fetch("/api/auth/profile", {
    cache: "no-store",
    headers: { Authorization: `Bearer ${session?.access_token}` },
  });
  if (!res.ok) throw new Error(`profile ${res.status}`);
  const { profile } = (await res.json()) as { profile: { objective: string | null } };
  return profile.objective;
}

/** `connect`: the person just typed this handle. Without it, only a handle already on the account syncs. */
export async function syncUserProfileStats(
  userId: string,
  leetcodeUsername: string,
  connect = false
): Promise<Profile | null> {
  const supabase = createClient();

  try {
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch("/api/sync/leetcode", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
      body: JSON.stringify({ username: leetcodeUsername.trim(), connect }),
    });

    if (!res.ok) {
      if (res.status === 429 || res.status === 403) throw res;
      console.warn("Failed to fetch LeetCode stats from sync endpoint");
      return null;
    }

    const { stats } = await res.json();

    if (stats) {
      // Server already persisted stats (single writer, incl. last_synced_at).
      const { data, error } = await supabase
        .from("profiles")
        .select(PUBLIC_PROFILE_COLUMNS)
        .eq("id", userId)
        .maybeSingle();

      if (!error && data) {
        track("sync_completed", { userId });
        return data as Profile;
      }
    }
  } catch (err) {
    // A thrown Response (429 cooldown, 403 ownership) must propagate so callers can surface
    // errors through syncErrorMessage; every other failure degrades to null.
    if (err instanceof Response) throw err;
    console.error("Error syncing profile stats:", err);
  }

  return null;
}
