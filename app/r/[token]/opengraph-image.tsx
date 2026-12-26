import { lookOf, yearPlate } from "@/components/cover/year";
import { previewPaper } from "@/components/share/PreviewPaper";
import { coverPicture } from "@/lib/data/coverPicture.server";
import { readRewindLink } from "@/lib/rewindLink";
import { siteHost } from "@/lib/siteUrl";

export const alt = "A cloth book, its title stamped in foil";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function SharedYearImage({ params }: { params: Promise<{ token: string }> }) {
  const year = readRewindLink((await params).token);
  if (!year) return previewPaper(["A notebook on Mahayuddh."], "Learn DSA from zero, with your friends");
  const picture = await coverPicture(yearPlate(year, "link", siteHost()), lookOf(year), "link");
  // A link's picture never changes, so browsers and Vercel (s-maxage) keep it a year.
  return new Response(new Uint8Array(picture), {
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
  });
}
