import { previewPaper } from "@/components/share/PreviewPaper";
import { legible } from "@/lib/pictureText";
import { getServiceClient } from "@/lib/supabase/service";

export const alt = "A challenge on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Per-challenge OG image. Anyone with the link sees it without signing in, so
 * it shows only the question's own title from our list and who sent it. The
 * message is never read, nor the title on the challenge, which can be typed
 * by hand.
 */
export default async function ChallengeOpengraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = getServiceClient();

  if (supabase) {
    try {
      const { data: challenge } = await supabase
        .from("suggestions")
        .select("problem_slug,sender:from_user (username)")
        .eq("id", id)
        .maybeSingle<{ problem_slug: string; sender: { username: string } | null }>();
      const { data: question } = challenge
        ? await supabase.from("problems").select("title,difficulty").eq("title_slug", challenge.problem_slug).maybeSingle()
        : { data: null };

      if (challenge && question) {
        const from = legible(challenge.sender?.username);
        return previewPaper(
          ["Can you solve ", { pen: question.title }, "?"],
          `${question.difficulty} · A challenge${from ? ` from @${from}` : ""}`
        );
      }
    } catch {
      // Render the generic card rather than failing the preview.
    }
  }

  return previewPaper(["Can you solve this question?"], "A challenge on Mahayuddh");
}
