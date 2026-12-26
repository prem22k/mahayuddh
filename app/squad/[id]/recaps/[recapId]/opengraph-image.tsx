import { penNumbers, previewPaper } from "@/components/share/PreviewPaper";
import { cut, legible } from "@/lib/pictureText";
import { getPublicRecap } from "@/lib/data/recapPublic";

export const alt = "A weekly squad practice recap on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Recap OG card (Step 20).
 *
 * Includes the week and the headline verbatim. A share preview that omits
 * "A quiet week" would be a recruiting poster for a lie.
 */
export default async function RecapOpengraphImage({
  params,
}: {
  params: Promise<{ id: string; recapId: string }>;
}) {
  const { id, recapId } = await params;
  const found = await getPublicRecap(id, recapId);
  const body = found?.recap.body_json;
  if (!found || !body?.headline) return previewPaper(["A squad's week of practice."], "Learn DSA from zero, with your friends");

  const week = body.window?.weekStart
    ? `week of ${new Date(body.window.weekStart).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}`
    : null;
  return previewPaper(
    penNumbers(body.headline),
    [cut(legible(found.squadName) ?? "A squad", 30), week, body.solves ? `${body.solves} ${body.solves === 1 ? "solve" : "solves"}` : null].filter(Boolean).join(" · ")
  );
}
