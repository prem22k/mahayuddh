import { createClient } from "@/lib/supabase/client";
import { DataError } from "@/lib/data/errors";
import type { Site } from "@/lib/questions";

/**
 * The points board. The database scores solves a site itself confirmed (easy 1,
 * medium 3, hard 5), one week at a time, and decides who is on each list.
 */

export type BoardScope = "squad" | "global" | "college";
export type BoardWindow = "week" | "last_week";

export interface PointsRow {
  user_id: string;
  username: string;
  avatar_url: string | null;
  points: number;
  easy: number;
  medium: number;
  hard: number;
  /** null at zero points. */
  place: number | null;
}

export interface SquadPointsRow {
  /** null for a private squad you are not in. */
  squad_id: string | null;
  name: string;
  avatar_url: string | null;
  is_public: boolean;
  is_mine: boolean;
  member_count: number | null;
  /** Points per member. */
  value: number;
  place: number | null;
}

export interface SiteRatingRow {
  site: Site;
  user_id: string;
  username: string;
  avatar_url: string | null;
  rating: number;
  place: number;
}

async function rpc<T>(fn: string, args: Record<string, unknown>, message: string): Promise<T[]> {
  const { data, error } = await createClient().rpc(fn, args);
  if (error) throw new DataError("leaderboard", message, { cause: error });
  return (data ?? []) as T[];
}

export function getPointsBoard(scope: BoardScope, window: BoardWindow, squadId?: string | null) {
  return rpc<PointsRow>("points_board", { p_scope: scope, p_window: window, p_squad: squadId ?? null }, "Couldn't load the leaderboard. Try again.");
}

export async function getSquadPoints(window: BoardWindow): Promise<SquadPointsRow[]> {
  const rows = await rpc<SquadPointsRow>("squad_points", { p_window: window }, "Couldn't load the squads. Try again.");
  return rows.map((r) => ({ ...r, value: Number(r.value) }));
}

export function getSiteRatings(scope: BoardScope) {
  return rpc<SiteRatingRow>("site_ratings", { p_scope: scope }, "Couldn't load contest ratings.");
}

export async function getMyCollege(): Promise<{ college: string | null; people: number }> {
  const [row] = await rpc<{ college: string | null; people: number }>("my_college", {}, "Couldn't load your college.");
  return row ?? { college: null, people: 0 };
}

export async function setMyCollege(name: string): Promise<void> {
  const { error } = await createClient().rpc("set_my_college", { p_college: name });
  // 22023 is the function's own message about the name, written to be shown.
  if (error) throw new DataError("leaderboard", error.code === "22023" ? error.message : "Couldn't save your college. Try again.", { cause: error });
}
