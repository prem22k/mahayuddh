/**
 * SERVER-ONLY. A shared link to someone's year carries the cover itself, signed,
 * so nothing is stored: /r/<token>.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { MARKS } from "../components/cover/marks.ts";
import { coverOf, type CoverYear } from "../components/cover/year.ts";
import type { Rewind } from "./rewind.ts";
import type { YearTitle } from "./yearTitle.ts";

const VERSION = 1;
const MAC = 12;
/** 52 counts from 0 to 7, three bits each. */
const WEEKS = 20;
/** Far more than a real one: a name of 24 letters, each many bytes. */
const LONGEST = 900;

function macOf(body: Buffer): Buffer | null {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  return secret ? createHmac("sha256", secret).update("rewind|").update(body).digest().subarray(0, MAC) : null;
}

/** The last part of the address, or null when there is no server key to sign with. */
export function rewindToken(y: CoverYear): string | null {
  const weeks = BigInt(`0o${y.weeks.join("")}`).toString(16).padStart(WEEKS * 2, "0");
  const rest = [VERSION, y.year, y.present, y.solved, y.title, y.mark, y.name];
  const body = Buffer.concat([Buffer.from(weeks, "hex"), Buffer.from(JSON.stringify(rest))]);
  const mac = macOf(body);
  return mac && Buffer.concat([mac, body]).toString("base64url");
}

/** The address of someone's year, or null for a year nobody has proven is theirs. */
export const yearToken = (r: Rewind, title: YearTitle) => (r.leetcode === "unproven" ? null : rewindToken(coverOf(r, title)));

/** What an address says, or null unless this server wrote it. */
export function readRewindLink(token: string): CoverYear | null {
  if (token.length > LONGEST) return null;
  const bytes = Buffer.from(token, "base64url");
  // Decoding skips stray characters and spare bits, so only the one true spelling counts.
  if (bytes.length <= MAC + WEEKS || bytes.toString("base64url") !== token) return null;
  const body = bytes.subarray(MAC);
  const mac = macOf(body);
  if (!mac || !timingSafeEqual(mac, bytes.subarray(0, MAC))) return null;

  // From here on it is our own writing, though maybe an older version's.
  const [version, year, present, solved, title, mark, name] = JSON.parse(body.subarray(WEEKS).toString());
  if (version !== VERSION) return null;
  const weeks = Array.from(BigInt(`0x${body.subarray(0, WEEKS).toString("hex")}`).toString(8).padStart(52, "0"), Number);
  return { year, name, title, mark: mark in MARKS ? mark : "tick", weeks, present, solved };
}
