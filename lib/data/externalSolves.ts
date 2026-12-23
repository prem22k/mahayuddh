import { createClient } from "@/lib/supabase/client";
import { DataError } from "@/lib/data/errors";
import type { PlatformId } from "@/lib/platforms";

export interface ExternalSolve {
  id: string;
  platform: string;
  title: string;
  url: string | null;
  difficulty: string | null;
  created_at: string;
}

/** Your latest questions from other sites, and how many there are in all. RLS returns only your own. */
export async function getMyExternalSolves(limit: number): Promise<{ rows: ExternalSolve[]; total: number }> {
  const { data, error, count } = await createClient()
    .from("external_solves")
    .select("id,platform,title,url,difficulty,created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new DataError("external-solves", "Couldn't load your questions from other sites. Retry.", { cause: error });
  return { rows: (data ?? []) as ExternalSolve[], total: count ?? 0 };
}

export async function addExternalSolve(solve: { platform: PlatformId; title: string; url: string | null; difficulty: string | null }) {
  const { error } = await createClient().from("external_solves").insert(solve);
  if (error?.code === "23505") throw new DataError("external-solves", "You've already added that question.", { retryable: false });
  if (error?.code === "54000") throw new DataError("external-solves", "You can add 50 questions a day. Add the rest tomorrow.", { retryable: false });
  if (error) throw new DataError("external-solves", "Couldn't save that. Check your connection and try again.", { cause: error });
}

export async function removeExternalSolve(id: string) {
  const { error } = await createClient().from("external_solves").delete().eq("id", id);
  if (error) throw new DataError("external-solves", "Couldn't remove that. Try again.", { cause: error });
}
