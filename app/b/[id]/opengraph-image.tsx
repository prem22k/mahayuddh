import { previewPaper } from "@/components/share/PreviewPaper";
import { legible } from "@/lib/pictureText";
import { getServiceClient } from "@/lib/supabase/service";
import { buildPublicCard } from "@/lib/battleCard";
import { shownSolveSec } from "@/lib/format";
import type { Battle, Problem } from "@/types/database";

export const alt = "A shared Mahayuddh battle card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Per-battle OG image (Step 16, §38/§39).
 *
 * Only the public projection is rendered, so a shared link cannot leak a
 * private approach or a squad name into a crawler preview.
 */
export default async function BattleOpengraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = getServiceClient();

  if (supabase) {
    try {
      const { data: battle } = await supabase
        .from("battles")
        .select(
          "id,user_id,problem_slug,squad_id,started_at,ended_at,duration_sec,outcome,self_reported,evidence,confidence,created_at"
        )
        .eq("id", id)
        .maybeSingle();

      if (battle) {
        const [ownerRes, catalogRes] = await Promise.all([
          supabase.from("profiles").select("username").eq("id", battle.user_id as string).maybeSingle(),
          supabase
            .from("problems")
            .select("title_slug,title,difficulty,topics")
            .eq("title_slug", (battle.problem_slug as string).toLowerCase())
            .maybeSingle(),
        ]);

        const card = buildPublicCard({
          battle: battle as Battle,
          ownerUsername: (ownerRes.data as { username: string } | null)?.username ?? null,
          squadName: null,
          problem: (catalogRes.data as Problem | null) ?? null,
          // The picture shows no history, so none is read.
          allBattles: [],
          events: [],
          approaches: [],
          challenges: [],
        });
        const who = legible(card.ownerUsername) ? { pen: `@${card.ownerUsername}` } : "Someone";
        const solved = battle.outcome === "solved";
        const sec = shownSolveSec(card.solvedSec);
        const time = sec == null ? null : sec < 60 ? `${sec} sec` : `${Math.round(sec / 60)} min`;
        return previewPaper(
          [who, solved ? " solved " : " is working on ", { pen: card.title }, ...(time ? [" in ", { pen: time }] : []), "."],
          [card.difficulty, card.pattern].filter(Boolean).join(" · ") || "Learn DSA from zero, with your friends"
        );
      }
    } catch {
      // Render the generic card rather than failing the preview.
    }
  }

  return previewPaper(["A solve on Mahayuddh."], "Learn DSA from zero, with your friends");
}
