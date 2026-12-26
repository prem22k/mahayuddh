"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { track } from "@/lib/analytics";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { logProblemEvent } from "@/lib/data/problemEvents";
import { getUserStatusesBySlugs, setProblemStatus, toStatusMap } from "@/lib/data/sheets";
import { applyStatusChange, parseProblemStatusEvent } from "@/lib/problemStatusEvent";
import type { TriState } from "@/types/database";

/** Your LeetCode marks and the one way a list changes them: shown at once, rolled back if the write fails. */
export function useStatusToggle() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();
  const query = useCachedQuery(userId ? ["my-statuses"] : null, async () => toStatusMap(await getUserStatusesBySlugs(userId as string)));

  // Refresh status when the dock marks a problem done. Payloads are
  // validated — junk events are ignored, never merged.
  const { setData } = query;
  useEffect(() => {
    const onStatusChanged = (e: Event) => {
      const parsed = parseProblemStatusEvent(e);
      if (parsed) void setData((prev) => applyStatusChange(prev ?? {}, parsed.slug, parsed.status));
    };
    window.addEventListener("problem-status-changed", onStatusChanged);
    return () => window.removeEventListener("problem-status-changed", onStatusChanged);
  }, [setData]);

  const toggle = async (problemSlug: string, next: TriState): Promise<boolean> => {
    const prev = query.data?.[problemSlug];
    void setData((p) => applyStatusChange(p ?? {}, problemSlug, next));
    if (!userId) return true;
    const ok = await setProblemStatus(userId, problemSlug, next);
    if (!ok) {
      void setData((p) => {
        const rolled = { ...(p ?? {}) };
        if (prev) rolled[problemSlug] = prev;
        else delete rolled[problemSlug];
        return rolled;
      });
    } else if (next === "solved" || next === "attempted") {
      // Roadmap toggles are self-reported proof; the timeline records them.
      // Re-solving an already-solved row is a revisit, not a fresh solve.
      const kind = next === "solved" && prev === "solved" ? "revisited" : next;
      logProblemEvent({ problemSlug, kind }).catch(() => {});
      if (next === "solved") track("battle_solved", { problem_slug: problemSlug, via: "roadmap" });
      if (kind === "revisited") track("revisit_done", { problem_slug: problemSlug, via: "roadmap" });
      void invalidate("problem-history", "home-squad-activity", "pinned-sheet-progress");
    }
    return ok;
  };

  return { ...query, toggle };
}
