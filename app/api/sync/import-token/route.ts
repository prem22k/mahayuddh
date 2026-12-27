import { NextResponse, type NextRequest } from "next/server";
import { decodeJwtClaims } from "@/lib/auth/jwtClaims";
import { importToken, IMPORT_TOKEN_MINUTES } from "@/lib/importToken";
import { normalizeOrigin } from "@/lib/security/crossOrigin";
import { rateLimit, rateLimitKey, RATE_RULES } from "@/lib/security/rateLimit";
import { extractBearerToken, requireUser } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

/**
 * POST /api/sync/import-token: a token for the 1-click LeetCode bookmark.
 *
 * Our own pages only. leetcode.com is an allowed origin for the import itself
 * (proxy.ts), and must not be able to ask for a new token.
 */
export async function POST(request: NextRequest) {
  // Browsers always set Sec-Fetch-Site, and a page can't change it.
  const site = request.headers.get("sec-fetch-site");
  const own = site ? site === "same-origin" : normalizeOrigin(request.headers.get("origin") ?? "") === request.nextUrl.origin;
  if (!own) return NextResponse.json({ error: "Open this in Mahayuddh." }, { status: 403 });

  const auth = await requireUser(request, "/api/sync/import-token");
  if (auth.response) return auth.response;

  const limit = rateLimit({ ...RATE_RULES.write, key: rateLimitKey("write", { userId: auth.user.id }) });
  if (!limit.ok) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });

  // The session id is only a claim here. The import checks it against this person's open sign-ins.
  const sessionId = decodeJwtClaims(extractBearerToken(request))?.session_id;
  const token = sessionId ? importToken(auth.user.id, sessionId) : null;
  if (!token) return NextResponse.json({ error: "Couldn't make the bookmark. Try again." }, { status: 500 });
  return NextResponse.json({ token, minutes: IMPORT_TOKEN_MINUTES }, { headers: { "Cache-Control": "no-store" } });
}
