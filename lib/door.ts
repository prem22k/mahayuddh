/**
 * What is behind the login page, worked out from ?next= alone: no database, so
 * nothing private can be named. Server only (the content files are large).
 */
import { companyBySlug } from "@/content/companies";
import { ROADMAP } from "@/content/primers/roadmap";
import { SQL_PRACTICE } from "@/content/learn/sql/practice";
import { titleFromSlug } from "@/lib/format";
import { courses } from "@/lib/learn";
import { chapterId } from "@/lib/learnProgress";
import { legible } from "@/lib/pictureText";
import { readRewindLink } from "@/lib/rewindLink";
import { safeNext } from "@/lib/safeNext";

export interface Door {
  title: string;
  line: string;
}

/** The path of a safe ?next=, or null. Query and hash don't change what's behind it. */
function pathOf(next: string | null | undefined): string | null {
  const safe = safeNext(next);
  if (!safe || safe.length > 300) return null;
  const path = safe.split(/[?#]/)[0].replace(/\/+$/, "");
  const parts = path.split("/").slice(1);
  // "." and ".." would resolve to somewhere else.
  return parts.some((p) => p === "." || p === "..") ? null : path;
}

const ID = "[A-Za-z0-9_-]{1,80}";
const pattern = (slug: string) => ROADMAP.find((p) => p.slug === slug)?.pattern;
const lesson = (track: string, slug?: string) => {
  const course = courses().find((c) => c.slug === track);
  return slug ? course?.parts.flatMap((p) => p.lessons).find((l) => l.slug === slug)?.title : course?.title;
};
const sqlSet = (group: string) => SQL_PRACTICE.find((g) => chapterId(g.title) === group)?.title;

function username(segment: string): string | undefined {
  try {
    const name = decodeURIComponent(segment);
    if (/^(?=.*[\p{L}\p{N}])[\p{L}\p{M}\p{N}_. -]{1,40}$/u.test(name)) return `@${name}'s profile`;
  } catch {
    // A broken escape names nobody.
  }
}

// A shared year is named only when its signature holds.
const SHARED_YEAR = /^\/r\/([A-Za-z0-9_-]+)$/;

function sharedYear(segment: string): string | undefined {
  const year = readRewindLink(segment);
  if (!year) return;
  const name = legible(year.name);
  return `${name ? `${name}'s` : "a friend's"} year, called “${year.title}”`;
}

// First match wins, so fixed paths come before the ones with a slug.
const DOORS: [RegExp, (...m: string[]) => string | undefined][] = [
  [/^\/learn$/, () => "Learn"],
  [/^\/learn\/start$/, () => "your first lesson"],
  [/^\/learn\/([^/]+)$/, (track) => lesson(track)],
  [/^\/learn\/([^/]+)\/([^/]+)$/, (track, slug) => lesson(track, slug)],
  [/^\/primers\/([^/]+)$/, pattern],
  [/^\/companies$/, () => "Company tests"],
  [/^\/companies\/([^/]+)$/, (slug) => companyBySlug(slug) && `what the ${companyBySlug(slug)!.name} test looks like`],
  [/^\/practice$/, () => "Practice"],
  [/^\/contests$/, () => "the contest timetable"],
  [/^\/practice\/sql$/, () => "SQL practice"],
  [/^\/practice\/all$/, () => "All questions"],
  [/^\/practice\/patterns\/([^/]+)$/, (slug) => pattern(slug) && `${pattern(slug)} practice`],
  [/^\/practice\/sql\/([^/]+)$/, (group) => sqlSet(group) && `SQL practice: ${sqlSet(group)}`],
  [/^\/practice\/(?:review|sheets|patterns)$/, () => undefined],
  [new RegExp("^/practice/([a-z0-9-]{1,80})(?:/compare)?$"), titleFromSlug],
  [/^\/u\/([^/]+)$/, username],
  [new RegExp(`^/c/${ID}$`), () => "a challenge"],
  [new RegExp(`^/b/${ID}$`), () => "a solve"],
  [new RegExp(`^/a/${ID}$`), () => "an approach"],
  [/^\/rewind$/, () => "what your year is called"],
  [SHARED_YEAR, sharedYear],
  [new RegExp(`^/squad/${ID}/rewind$`), () => "a squad's year in a notebook"],
  [new RegExp(`^/squad/${ID}/recaps/${ID}$`), () => "a squad recap"],
  [new RegExp(`^/squad/${ID}/seasons/${ID}$`), () => "a season result"],
];

/** Null for /home, unknown paths and squad invites (the invite banner names those). */
export function door(next: string | null | undefined): Door | null {
  const path = pathOf(next);
  if (!path) return null;
  for (const [re, name] of DOORS) {
    const m = path.match(re);
    if (!m) continue;
    const title = name(...m.slice(1));
    return title ? { title, line: "It's free, you just need an account." } : null;
  }
  return null;
}

// Pages that draw their own link preview picture (app/**/opengraph-image.tsx).
const PICTURED = [
  /^\/rewind$/,
  /^\/u\/[^/]+$/,
  new RegExp(`^/[bc]/${ID}$`),
  new RegExp(`^/squad/join/${ID}$`),
  new RegExp(`^/squad/${ID}/(?:recaps|seasons)/${ID}$`),
  new RegExp(`^/primers/${ID}$`),
];

/** The preview picture for ?next=, always a path on this site. */
export function previewImage(next: string | null | undefined): string | null {
  const path = pathOf(next);
  if (!path) return null;
  const segment = path.match(SHARED_YEAR)?.[1];
  const pictured = segment ? readRewindLink(segment) !== null : PICTURED.some((re) => re.test(path));
  return pictured ? `${path}/opengraph-image` : null;
}
