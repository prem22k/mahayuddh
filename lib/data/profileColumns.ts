/**
 * Every profiles column the app selects, in one place.
 *
 * /api/auth/profile and /api/health read these lists, and my_profile() in the
 * database returns the second. A column added here must exist in production
 * (and in my_profile()) before the code ships:
 * on 2026-11-05 a deploy selected profiles.leetcode_verified_at before its
 * migration ran, and every signed-in page failed. /api/health now selects
 * both lists (zero rows), and the second from my_profile() too, so the 5-minute
 * probe reports that as `schema: "mismatch"` instead of staying green.
 */

/** Columns a signed-in person may read on anyone's profile. */
export const PUBLIC_PROFILE_COLUMNS =
  "id,username,avatar_url,streak,total_easy,total_medium,total_hard,created_at";

/**
 * The signed-in user's own profile. In the browser it comes from
 * `rpc("my_profile")`: the profiles table refuses these extra columns, even on
 * your own row.
 */
export const OWN_PROFILE_COLUMNS = `${PUBLIC_PROFILE_COLUMNS},leetcode_username,leetcode_verified_at,active_squad_id,contest_rating,global_rank,contest_attended,contest_global_rank,contest_top_percentage,last_synced_at,onboarded_at,tour_completed_at`;
