import { previewPaper } from "@/components/share/PreviewPaper";
import { getPublicPrimer } from "@/lib/data/primersPublic";

export const alt = "A pattern primer on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Primer OG card (Step 20).
 *
 * Squad primers fall through to a generic card. A crawler has no session, so
 * rendering a squad primer's title or pattern here would publish something the
 * squad deliberately kept inside the group.
 */
export default async function PrimerOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const primer = await getPublicPrimer((await params).slug);

  return previewPaper(
    primer ? ["Learn ", { pen: primer.pattern }, "."] : ["Learn one pattern at a time."],
    primer?.recognize_when?.[0] ?? "Recognise it, model it, then solve it."
  );
}
