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

/** Finds the question in any HackerRank or CSES link, so one pasted by hand counts too. */
export function siteKeyOf(url: string | null): string | null {
  const slug = url?.match(/^https:\/\/(?:www\.)?hackerrank\.com\/(?:[^?#]*\/)?challenges\/([a-z0-9-]+)(?=[/?#]|$)/)?.[1];
  if (slug) return hackerRankKey(slug);
  const id = url?.match(/^https:\/\/(?:www\.)?cses\.fi\/problemset\/task\/(\d+)(?=[/?#]|$)/)?.[1];
  return id ? csesKey(id) : null;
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
