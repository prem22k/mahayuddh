import { NextResponse } from "next/server";
import { lookOf, yearPlate } from "@/components/cover/year";
import { coverPicture } from "@/lib/data/coverPicture.server";
import { readRewindLink } from "@/lib/rewindLink";
import { siteHost } from "@/lib/siteUrl";
import { requireUser } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

/**
 * GET /api/rewind/picture?link=<the end of a /r/ address>: that cover as a story,
 * a JPEG. Phones make it themselves; this is for browsers that won't let a page
 * read its own drawing.
 */
export async function GET(request: Request) {
  const auth = await requireUser(request, "/api/rewind/picture");
  if (auth.response) return auth.response;
  const year = readRewindLink(new URL(request.url).searchParams.get("link") ?? "");
  if (!year) return NextResponse.json({ error: "This cover's link isn't one of ours." }, { status: 400 });
  const picture = await coverPicture(yearPlate(year, "story", siteHost()), lookOf(year), "story");
  return new Response(new Uint8Array(picture), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store", "Content-Disposition": `inline; filename="mahayuddh-${year.year}.jpg"` },
  });
}
