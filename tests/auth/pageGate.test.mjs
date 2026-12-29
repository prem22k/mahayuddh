/**
 * Who gets past the front door (lib/supabase/middleware.ts), with real signed sessions.
 * Run: npm run test:auth
 */
import { beforeEach, it } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server.js";

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://door.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "public-key";
const { updateSession } = await import("../../lib/supabase/middleware.ts");

const EC = { name: "ECDSA", namedCurve: "P-256" };
const [ours, theirs] = await Promise.all([1, 2].map(() => crypto.subtle.generateKey(EC, true, ["sign", "verify"])));
const jwk = { ...(await crypto.subtle.exportKey("jwk", ours.publicKey)), kid: "k1", alg: "ES256", use: "sig" };

// The sign-in server: hands out its public key, and says whether a session is still on.
let asked, signedOut;
globalThis.fetch = async (url) => {
  const { pathname } = new URL(url);
  asked.push(pathname.replace("/auth/v1/", ""));
  if (pathname.endsWith("jwks.json")) return Response.json({ keys: [jwk] });
  if (pathname.endsWith("/user") && !signedOut) return Response.json({ id: "u1", aud: "authenticated" });
  return Response.json({ code: "session_not_found", message: "gone" }, { status: 403 });
};
beforeEach(() => {
  asked = [];
  signedOut = false;
});

const b64 = (x) => Buffer.from(x).toString("base64url");
async function session({ key = ours.privateKey, exp = Date.now() / 1000 + 3600, alg = "ES256" } = {}) {
  const body = `${b64(JSON.stringify({ alg, kid: "k1", typ: "JWT" }))}.${b64(JSON.stringify({ sub: "u1", exp: Math.floor(exp), aud: "authenticated" }))}`;
  const signature = b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(body)));
  // The cookie is the visitor's to edit, so it always claims to be fresh.
  return { access_token: `${body}.${signature}`, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: "u1" } };
}
const door = async (dest, value) => {
  const headers = { "sec-fetch-dest": dest };
  if (value) headers.cookie = `sb-door-auth-token=base64-${b64(JSON.stringify(value))}`;
  const res = await updateSession(new NextRequest("https://mahayuddh.vercel.app/learn/start", { headers }));
  return res.headers.get("location") ? "sent to login" : "in";
};

it("asks the sign-in server when a page is opened, so signing out everywhere works at once", async () => {
  const mine = await session();
  assert.equal(await door("document", mine), "in");
  assert.deepEqual(asked, ["user"]);
  signedOut = true;
  assert.equal(await door("document", mine), "sent to login");
});

it("doesn't ask it about each link a page preloads", async () => {
  const mine = await session();
  for (let i = 0; i < 5; i++) assert.equal(await door("empty", mine), "in");
  assert.ok(!asked.includes("user"), asked.join());
});

it("lets nobody in without a real, current session, whatever they say they're fetching", async () => {
  for (const dest of ["empty", "document"]) {
    signedOut = true;
    assert.equal(await door(dest), "sent to login", `${dest}: no session`);
    assert.equal(await door(dest, await session({ key: theirs.privateKey })), "sent to login", `${dest}: forged`);
    assert.equal(await door(dest, await session({ exp: Date.now() / 1000 - 60 })), "sent to login", `${dest}: expired`);
    assert.equal(await door(dest, await session({ alg: "none" })), "sent to login", `${dest}: unsigned`);
  }
});
