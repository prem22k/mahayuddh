import { penNumbers, previewPaper } from "@/components/share/PreviewPaper";
import { cut, legible } from "@/lib/pictureText";
import { getSeasonResult } from "@/lib/data/seasonResult";

export const alt = "A squad season result on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Season OG card (§38).
 *
 * The headline is rendered verbatim, including the version that says nobody
 * challenged anybody. A preview that only ever shows the flattering number is
 * how a squad ends up advertising a loop that did not run.
 */
export default async function SeasonOpengraphImage({
  params,
}: {
  params: Promise<{ id: string; seasonId: string }>;
}) {
  const { id, seasonId } = await params;
  const result = await getSeasonResult(id, seasonId);
  if (!result) return previewPaper(["A squad's season of practice."], "Learn DSA from zero, with your friends");

  return previewPaper(penNumbers(result.headline), `${cut(legible(result.squadName) ?? "A squad", 30)} · ${result.name}`);
}
