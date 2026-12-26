import { NextResponse } from "next/server";
import { getMyRewind } from "@/lib/data/rewind.server";
import { rewindPicture } from "@/lib/data/rewindPicture.server";
import { rewindYear } from "@/lib/rewindSeason";
import { requireUser } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

/** GET /api/rewind/picture?shape=story|post: the signed-in person's own year, as a PNG. */
export async function GET(request: Request) {
  const auth = await requireUser(request, "/api/rewind/picture");
  if (auth.response) return auth.response;
  const shape = new URL(request.url).searchParams.get("shape") === "post" ? "post" : "story";
  try {
    const data = await getMyRewind(rewindYear());
    if (!data) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return await rewindPicture(data, shape);
  } catch {
    return NextResponse.json({ error: "Couldn't draw the picture. Try again." }, { status: 503 });
  }
}
