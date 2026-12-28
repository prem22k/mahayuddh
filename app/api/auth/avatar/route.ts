import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { loginPicture } from "@/lib/auth/loginPicture";
import { deletePicture, PICTURES } from "@/lib/data/pictures.server";
import { readJsonBounded } from "@/lib/security/body";
import { jpegSize, PICTURE_SIDE } from "@/lib/security/jpeg";
import { redactForLog } from "@/lib/security/log";
import { rateLimit, rateLimitKey, RATE_RULES } from "@/lib/security/rateLimit";
import { getServiceClient, requireUser } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

const say = (status: number, error: string) => NextResponse.json({ error }, { status });

/**
 * POST /api/auth/avatar: change the caller's own picture.
 *   { picture }        a square JPEG in base64, made by the page (components/profile/MyPicture.tsx)
 *   { use: "login" }   the one that came with Google or GitHub
 *   { use: "none" }    no picture
 */
export async function POST(request: Request) {
  const supabase = getServiceClient();
  if (!supabase) return say(500, "Server misconfigured");
  const auth = await requireUser(request, "/api/auth/avatar");
  if (auth.response) return auth.response;
  const { user } = auth;

  const limit = rateLimit({ ...RATE_RULES.write, key: rateLimitKey("write", { userId: user.id }) });
  if (!limit.ok) return say(429, "Too many changes. Wait a minute, then try again.");

  const parsed = await readJsonBounded<{ picture?: unknown; use?: unknown }>(request);
  if (!parsed.ok) return say(413, "That picture is too large.");
  const { picture, use } = parsed.value ?? {};

  const { data: before } = await supabase.from("profiles").select("avatar_url").eq("id", user.id).maybeSingle();
  if (!before) return say(404, "No profile yet.");

  let url: string | null = null;
  if (typeof picture === "string") {
    const bytes = Buffer.from(picture, "base64");
    const size = jpegSize(bytes);
    if (size?.width !== PICTURE_SIDE || size.height !== PICTURE_SIDE) return say(400, "That isn't a picture we can use. Try another one.");
    const file = `${randomUUID()}.jpg`;
    const { error } = await supabase.storage.from(PICTURES).upload(file, bytes, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) {
      console.error("[avatar] upload failed:", redactForLog({ message: error.message }));
      return say(503, "Couldn't save your picture. Try again.");
    }
    url = supabase.storage.from(PICTURES).getPublicUrl(file).data.publicUrl;
  } else if (use === "login") {
    url = loginPicture(user)?.url ?? null;
    if (!url) return say(400, "Your sign-in has no picture.");
  } else if (use !== "none") return say(400, "Nothing to change.");

  const { error } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", user.id);
  if (error) {
    console.error("[avatar] save failed:", redactForLog({ message: error.message }));
    await deletePicture(supabase, url);
    return say(503, "Couldn't save your picture. Try again.");
  }
  await deletePicture(supabase, before.avatar_url);
  return NextResponse.json({ avatar_url: url });
}
