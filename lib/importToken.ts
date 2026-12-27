/**
 * SERVER-ONLY. The token inside the 1-click LeetCode bookmark. It runs on
 * leetcode.com, where other scripts can read it, so all it can do is add solved
 * questions for one person, for 15 minutes, while the sign-in that made it is open.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const IMPORT_TOKEN_MINUTES = 15;
/** Person and session as raw ids, then the end in seconds. */
const BODY = 16 + 16 + 4;
const MAC = 32;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function macOf(body: Buffer): Buffer | null {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  return secret ? createHmac("sha256", secret).update("solved-import|").update(body).digest() : null;
}

const raw = (id: string) => Buffer.from(id.replaceAll("-", ""), "hex");
const uuid = (bytes: Buffer) => bytes.toString("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");

/** Null when there is no server key to sign with, or an id isn't one. */
export function importToken(userId: string, sessionId: string, now = Date.now()): string | null {
  if (!UUID.test(userId) || !UUID.test(sessionId)) return null;
  const end = Buffer.alloc(4);
  end.writeUInt32BE(Math.floor(now / 1000) + IMPORT_TOKEN_MINUTES * 60);
  const body = Buffer.concat([raw(userId), raw(sessionId), end]);
  const mac = macOf(body);
  return mac && Buffer.concat([mac, body]).toString("base64url");
}

/** Whose import this is, or null unless this server signed it and it hasn't run out. */
export function readImportToken(token: string | null, now = Date.now()): { userId: string; sessionId: string } | null {
  if (!token || token.length > 200) return null;
  const bytes = Buffer.from(token, "base64url");
  // Decoding skips stray characters and spare bits, so only the one true spelling counts.
  if (bytes.length !== MAC + BODY || bytes.toString("base64url") !== token) return null;
  const body = bytes.subarray(MAC);
  const mac = macOf(body);
  if (!mac || !timingSafeEqual(mac, bytes.subarray(0, MAC))) return null;
  if (body.readUInt32BE(32) * 1000 <= now) return null;
  return { userId: uuid(body.subarray(0, 16)), sessionId: uuid(body.subarray(16, 32)) };
}
