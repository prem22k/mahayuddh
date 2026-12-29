/** Sites whose questions can be logged by hand. The ids match the check in the external_solves migration. */
export const PLATFORMS = [
  { id: "geeksforgeeks", name: "GeeksforGeeks", host: "geeksforgeeks.org" },
  { id: "codeforces", name: "Codeforces", host: "codeforces.com" },
  { id: "codechef", name: "CodeChef", host: "codechef.com" },
  { id: "hackerrank", name: "HackerRank", host: "hackerrank.com" },
  { id: "hackerearth", name: "HackerEarth", host: "hackerearth.com" },
  { id: "atcoder", name: "AtCoder", host: "atcoder.jp" },
  { id: "cses", name: "CSES", host: "cses.fi" },
  { id: "spoj", name: "SPOJ", host: "spoj.com" },
  { id: "interviewbit", name: "InterviewBit", host: "interviewbit.com" },
  { id: "code360", name: "Code360", host: "naukri.com" },
  { id: "other", name: "Another site", host: "" },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]["id"];

export const platformName = (id: string) => PLATFORMS.find((p) => p.id === id)?.name ?? "Another site";

/** The question's address on HackerRank, and the key its solves are filed under next to LeetCode slugs. */
export const hackerRankUrl = (slug: string) => `https://www.hackerrank.com/challenges/${slug}/problem`;
export const hackerRankKey = (slug: string) => `hackerrank-${slug}`;

export const csesKey = (id: string) => `cses-${id}`;

export const codeforcesKey = (contest: number, index: string) => `codeforces-${contest}-${index.toLowerCase()}`;
export const atcoderKey = (task: string) => `atcoder-${task.toLowerCase().replaceAll("_", "-")}`;

/** Sites whose questions people can mark by hand. Codeforces and AtCoder also tick themselves once connected (lib/siteAccounts.ts). */
export const MARKED_SITES = ["hackerrank", "codeforces", "atcoder", "cses"] as const;
export type MarkedSite = (typeof MARKED_SITES)[number];

/** Which site a question key belongs to. LeetCode keys are bare slugs, every other site's has its name in front. */
export const siteOfKey = (key: string): MarkedSite | "leetcode" | "link" => (key.startsWith("link-") ? "link" : (MARKED_SITES.find((s) => key.startsWith(`${s}-`)) ?? "leetcode"));

/** Finds the question in any link to one of those sites, so one pasted by hand counts too. */
export function siteKeyOf(url: string | null): string | null {
  const slug = url?.match(/^https:\/\/(?:www\.)?hackerrank\.com\/(?:[^?#]*\/)?challenges\/([a-z0-9-]+)(?=[/?#]|$)/)?.[1];
  if (slug) return hackerRankKey(slug);
  const cf = url?.match(/^https:\/\/(?:(?:www|m[123]|mirror)\.)?codeforces\.com\/(?:problemset\/problem\/(\d{1,6})\/|contest\/(\d{1,6})\/problem\/)([A-Za-z0-9]{1,3})(?=[/?#]|$)/);
  if (cf) return codeforcesKey(Number(cf[1] ?? cf[2]), cf[3]);
  const task = url?.match(/^https:\/\/atcoder\.jp\/contests\/[A-Za-z0-9_-]+\/tasks\/([A-Za-z0-9_]{1,40})(?=[/?#]|$)/)?.[1];
  if (task) return atcoderKey(task);
  const id = url?.match(/^https:\/\/(?:www\.)?cses\.fi\/problemset\/task\/(\d+)(?=[/?#]|$)/)?.[1];
  return id ? csesKey(id) : null;
}

/**
 * The key for any https link outside LeetCode. One the library couldn't hold gets a short code worked out from its address.
 * The code isn't a secret or a proof: if two links ever shared one, they would only share a tick.
 */
export function linkKeyOf(url: string): string {
  const known = siteKeyOf(url);
  if (known) return known;
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (const ch of readQuestionLink(url)?.url ?? url) {
    a = Math.imul(a ^ ch.codePointAt(0)!, 2654435761);
    b = Math.imul(b ^ ch.codePointAt(0)!, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `link-${((b & 0x1fffff) * 0x100000000 + (a >>> 0)).toString(36)}`;
}

export interface PastedLink {
  /** As it was written. */
  link: string;
  /** Null for a LeetCode page that isn't a question. */
  key: string | null;
  /** What to call it and where it is, if the library doesn't have it. LeetCode's own are always looked up. */
  other: { url: string; platform: PlatformId; title: string } | null;
  /** The address is a question's on a site we know. Otherwise it could be anything: a video, a form, a group invite. */
  sure: boolean;
}

/** Every link in a pasted message that could be a question, in order and once each. */
export function readQuestionLinks(text: string): PastedLink[] {
  const seen = new Set<string>();
  // Chats and sheets wrap links in brackets, stars and commas, and often drop the https.
  return text.split(/[\s<>"'`,()[\]|]+/).flatMap((word) => {
    const link = word.slice(Math.max(0, word.search(/https?:\/\//i))).replace(/^[*_~]+|[.;:!?*_~]+$/g, "");
    if (!/^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}\/./i.test(link)) return [];
    const url = `https://${link.replace(/^https?:\/\//i, "")}`;
    const slug = url.match(/^https:\/\/(?:www\.)?leetcode\.(?:com|cn)\/(?:[^?#]*\/)?problems\/([a-z0-9-]+)(?=[/?#]|$)/i)?.[1].toLowerCase();
    const at = slug ? null : readQuestionLink(url);
    // The database takes links up to 500 letters.
    const other = at && at.platform !== "leetcode" && at.url.length <= 500 ? { url: at.url, platform: at.platform, title: at.title || nameFrom(at.url) } : null;
    const key = slug ?? (other && linkKeyOf(url));
    if (seen.has(key ?? link)) return [];
    seen.add(key ?? link);
    return { link, key, other, sure: !!at?.title };
  });
}

/** A name for a page we can't read one from: the last words in its address, or the site. */
function nameFrom(url: string): string {
  const { hostname, pathname } = new URL(url);
  const last = pathname.split("/").findLast((p) => /[a-z]{3}/i.test(p));
  return (last && words(last)) || hostname.replace(/^www\./, "");
}

const onHost = (hostname: string, host: string) => hostname === host || hostname.endsWith(`.${host}`);

/** Fills in the site and a first guess at the name from a pasted question link. Null when it isn't an https link. */
export function readQuestionLink(input: string): { url: string; platform: PlatformId | "leetcode"; title: string } | null {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  // Tracking parameters would let the same question be logged twice.
  const clean = `${u.origin}${u.pathname.replace(/\/+$/, "")}`;
  if (onHost(u.hostname, "leetcode.com")) return { url: clean, platform: "leetcode", title: "" };
  const platform = PLATFORMS.find((p) => p.host && onHost(u.hostname, p.host))?.id ?? "other";
  // A site we don't know may tell its questions apart by what follows the ?.
  const url = platform === "other" ? `${clean}${u.search}${u.hash}` : clean;
  return { url, platform, title: titleFrom(platform, u.pathname.split("/").filter(Boolean)) };
}

function titleFrom(platform: PlatformId, parts: string[]): string {
  if (platform === "codeforces") {
    // /problemset/problem/4/A and /contest/4/problem/A are both 4A.
    const i = parts.indexOf("problem");
    const [contest, letter] = parts[0] === "problemset" ? [parts[i + 1], parts[i + 2]] : [parts[i - 1], parts[i + 1]];
    return i >= 0 && contest && letter ? `${contest}${letter}` : "";
  }
  const at = parts.findIndex((p) => ["problems", "challenges", "tasks", "task", "algorithm"].includes(p));
  const slug = at >= 0 ? parts[at + 1] : undefined;
  if (!slug) return "";
  if (platform === "cses") return `Task ${slug}`;
  if (platform === "codechef" || platform === "spoj") return slug;
  if (platform === "atcoder") return slug.replace("_", " ").toUpperCase();
  return words(slug);
}

function words(slug: string): string {
  let words = slug;
  try {
    words = decodeURIComponent(slug);
  } catch {
    // A stray % in the link; use it as it is.
  }
  // GeeksforGeeks, HackerEarth and Code360 end the name with an id.
  words = words.replace(/([-_](\d{4,}|(?=[a-f]*\d)[a-f0-9]{6,}))+$/, "").replace(/[-_]+/g, " ").trim();
  return (words.charAt(0).toUpperCase() + words.slice(1)).slice(0, 120);
}
