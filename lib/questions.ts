/**
 * The question library: what a row is, which topic each site label feeds, and
 * how the list is filtered, searched and ordered. No data and no database
 * here, so the browser and the node tests can both import it.
 */
import { ROADMAP } from "../content/primers/roadmap.ts";
import { platformName, readQuestionLink, siteKeyOf, siteOfKey, type PlatformId } from "./platforms.ts";

export const SITES = { leetcode: "LeetCode", hackerrank: "HackerRank", codeforces: "Codeforces", atcoder: "AtCoder", cses: "CSES" } as const;
export type Site = keyof typeof SITES;

export const LEVELS = ["Easy", "Medium", "Hard"] as const;
export type Level = (typeof LEVELS)[number];

export interface QuestionRow {
  /** What solves are filed under. */
  key: string;
  site: Site;
  title: string;
  url: string;
  level: Level | null;
  topics: string[];
  number?: number;
  /** What the site itself calls it: "4A", "ABC086 A". */
  code?: string;
}

/** A question in a list someone made: one of the library's, or any link they pasted. */
export type ListQuestion = Omit<QuestionRow, "site"> & { site: Site | PlatformId };

/** The site's name, or its address when it's one we don't know, so people see where a link goes. */
export const siteName = (q: Pick<ListQuestion, "site" | "url">) =>
  q.site === "leetcode" ? SITES.leetcode : q.site === "other" ? new URL(q.url).hostname.replace(/^www\./, "") : platformName(q.site);

export interface Topic {
  id: string;
  name: string;
  /** One of our patterns, with its own practice page. */
  pattern: boolean;
  /** LeetCode labels that feed it, on their own. Rules that need two labels are in leetcodeTopics. */
  leetcode?: string[];
  /** HackerRank subdomains, or the track for the language ones. */
  hackerrank?: string[];
  /** Codeforces tags. Graphs need two tags, so they are in topicsOf. */
  codeforces?: string[];
  /** AtCoder has no labels; its one topic is worked out in atcoderRow. */
  atcoder?: never;
  /** CSES groups. */
  cses?: string[];
  /** Said on the pattern page where the match is loose. */
  note?: string;
}

const PATTERN_FEEDS: Record<string, Omit<Topic, "id" | "name" | "pattern">> = {
  "arrays-hashing": { leetcode: ["Hash Table"], hackerrank: ["arrays"] },
  "prefix-sum": { leetcode: ["Prefix Sum"], cses: ["Range Queries"], note: "CSES's range questions get hard quickly." },
  "two-pointers": { leetcode: ["Two Pointers"], codeforces: ["two pointers"] },
  "sliding-window": { leetcode: ["Sliding Window"], cses: ["Sliding Window Problems"] },
  "binary-search": { leetcode: ["Binary Search"], hackerrank: ["search"], codeforces: ["binary search"], note: "HackerRank's search questions don't all need binary search." },
  stack: { hackerrank: ["stacks", "queues"] },
  "monotonic-stack": { leetcode: ["Monotonic Stack"] },
  "linked-list": { leetcode: ["Linked List", "Doubly-Linked List"], hackerrank: ["linked-lists"] },
  intervals: { note: "LeetCode has no label for these, so we found them by name." },
  "heap-top-k": { leetcode: ["Heap (Priority Queue)"], hackerrank: ["heap"] },
  greedy: { leetcode: ["Greedy"], hackerrank: ["greedy"], codeforces: ["greedy"] },
  "tree-dfs": { hackerrank: ["trees"], cses: ["Tree Algorithms"], codeforces: ["trees"], note: "Codeforces calls any tree a tree, not only binary ones." },
  "tree-bfs": {},
  bst: { leetcode: ["Binary Search Tree"], hackerrank: ["balanced-trees"] },
  trie: { leetcode: ["Trie"], hackerrank: ["trie"] },
  "graphs-bfs": { hackerrank: ["graph-theory"], cses: ["Graph Algorithms", "Advanced Graph Problems"] },
  "topological-sort": { leetcode: ["Topological Sort"] },
  "union-find": { leetcode: ["Union-Find", "Union Find"], hackerrank: ["disjoint-set"], codeforces: ["dsu"] },
  "shortest-path": { leetcode: ["Shortest Path"], codeforces: ["shortest paths"] },
  backtracking: { leetcode: ["Backtracking"], hackerrank: ["recursion"], note: "HackerRank files these under recursion, so not all of them undo a choice." },
  "dp-1d": { hackerrank: ["dynamic-programming"], cses: ["Dynamic Programming"], codeforces: ["dp"], note: "LeetCode and Codeforces have one label for all dynamic programming, so a few of these need a table." },
  "dp-2d": {},
  "bit-manipulation": { leetcode: ["Bit Manipulation"], hackerrank: ["bit-manipulation"], cses: ["Bitwise Operations"], codeforces: ["bitmasks"] },
};

export const TOPICS: Topic[] = [
  ...ROADMAP.map((p) => ({ id: p.slug, name: p.pattern, pattern: true, ...PATTERN_FEEDS[p.slug] })),
  ...(
    [
      { id: "easy-start", name: "Easy start" },
      { id: "strings", name: "Strings", leetcode: ["String"], hackerrank: ["strings"], codeforces: ["strings", "string suffix structures"], cses: ["String Algorithms"] },
      { id: "maths", name: "Maths", leetcode: ["Math", "Number Theory"], codeforces: ["math", "number theory", "combinatorics", "probabilities", "matrices", "fft", "chinese remainder theorem"], cses: ["Mathematics", "Counting Problems"] },
      { id: "sorting", name: "Sorting", leetcode: ["Sorting"], hackerrank: ["arrays-and-sorting"], codeforces: ["sortings"], cses: ["Sorting and Searching"] },
      { id: "grids", name: "Grids and simulation", leetcode: ["Matrix", "Simulation"], hackerrank: ["implementation", "warmup"], codeforces: ["implementation"] },
      { id: "design", name: "Design a class", leetcode: ["Design"] },
      { id: "sql", name: "SQL", leetcode: ["Database"], hackerrank: ["sql"] },
      { id: "games", name: "Games", leetcode: ["Game Theory"], hackerrank: ["game-theory"], codeforces: ["games"] },
      { id: "geometry", name: "Geometry", leetcode: ["Geometry"], codeforces: ["geometry"], cses: ["Geometry"] },
      { id: "cpp-basics", name: "C++ basics", hackerrank: ["cpp"] },
      { id: "java-basics", name: "Java basics", hackerrank: ["java"] },
      { id: "python-basics", name: "Python basics", hackerrank: ["python"] },
      { id: "c-basics", name: "C basics", hackerrank: ["c"] },
    ] satisfies Omit<Topic, "pattern">[]
  ).map((t) => ({ ...t, pattern: false })),
];

export const topicById = new Map(TOPICS.map((t) => [t.id, t]));

const TREE_LABELS = ["Tree", "Binary Tree", "Binary Search Tree"];

/** Topic ids for one question, patterns first, in the order they're learned. */
export function topicsOf(site: Site, labels: string[], title: string): string[] {
  const has = (l: string) => labels.includes(l);
  const extra = new Set<string>();
  if (site === "leetcode") {
    const tree = TREE_LABELS.some(has);
    const dfs = has("Depth-First Search");
    const bfs = has("Breadth-First Search");
    if (has("Stack") && !has("Monotonic Stack")) extra.add("stack");
    if (tree && dfs) extra.add("tree-dfs");
    if (tree && bfs) extra.add("tree-bfs");
    if (!tree && (dfs || bfs || has("Graph Theory"))) extra.add("graphs-bfs");
    if (has("Dynamic Programming")) extra.add(labels.some((l) => l === "Matrix" || l === "Longest Common Subsequence" || /knapsack/i.test(l)) ? "dp-2d" : "dp-1d");
    if (has("Sweep Line") || /\binterval/i.test(title)) extra.add("intervals");
  }
  // Their "trees" already feeds tree-dfs, so a graph search there is about a tree.
  if (site === "codeforces" && !has("trees") && (has("graphs") || has("dfs and similar"))) extra.add("graphs-bfs");
  return TOPICS.filter((t) => extra.has(t.id) || t[site]?.some(has)).map((t) => t.id);
}

export function leetcodeRow(r: { title_slug: string; title: string; difficulty: string; question_id: string; topics: string[] | null }): QuestionRow {
  return {
    key: r.title_slug,
    site: "leetcode",
    title: r.title,
    url: `https://leetcode.com/problems/${r.title_slug}/`,
    level: LEVELS.find((l) => l === r.difficulty) ?? null,
    topics: topicsOf("leetcode", r.topics ?? [], r.title),
    number: Number(r.question_id) || undefined,
  };
}

/** A row of content/practice/hackerrank.json or cses.json: title, link, level, the site's own groups. */
export type FileRow = [title: string, url: string, level: string | null, groups: string[]];

export function fileRow(site: "hackerrank" | "cses", [title, url, level, groups]: FileRow): QuestionRow {
  const key = siteKeyOf(url);
  if (!key?.startsWith(`${site}-`)) throw new Error(`not a ${site} question link: ${url}`);
  return { key, site, title, url, level: LEVELS.find((l) => l === level) ?? null, topics: topicsOf(site, groups, title) };
}

/** A row of content/practice/codeforces.json: name, "contest/index", rating, the tags that feed a topic. */
export type CodeforcesRow = [name: string, path: string, rating: number | null, tags: string[]];

export const codeforcesLevel = (rating: number | null): Level | null => (rating === null ? null : rating <= 1000 ? "Easy" : rating <= 1600 ? "Medium" : "Hard");

export function codeforcesRow([title, path, rating, tags]: CodeforcesRow): QuestionRow {
  const url = `https://codeforces.com/problemset/problem/${path}`;
  const key = siteKeyOf(url);
  if (!key) throw new Error(`not a Codeforces question: ${path}`);
  return { key, site: "codeforces", title, url, level: codeforcesLevel(rating), topics: topicsOf("codeforces", tags, title), code: path.replace("/", "") };
}

/** A row of content/practice/atcoder.json: name, "contest/task", estimated difficulty, and the letter when the task's own name doesn't end in it. */
export type AtcoderRow = [name: string, path: string, difficulty: number | null, letter?: string];

export function atcoderRow([title, path, difficulty, borrowed]: AtcoderRow): QuestionRow {
  const [contest, task] = path.split("/");
  const url = `https://atcoder.jp/contests/${contest}/tasks/${task}?lang=en`;
  const key = siteKeyOf(url);
  if (!key) throw new Error(`not an AtCoder question: ${path}`);
  const letter = borrowed ?? task.slice(task.lastIndexOf("_") + 1).toUpperCase();
  const beginner = contest.startsWith("abc") && (letter === "A" || letter === "B");
  const level = difficulty === null ? (beginner ? "Easy" : null) : difficulty < 400 ? "Easy" : difficulty < 1200 ? "Medium" : "Hard";
  return { key, site: "atcoder", title, url, level, topics: beginner && level === "Easy" ? ["easy-start"] : [], code: `${contest.toUpperCase()} ${letter}` };
}

const rank = (level: Level | null) => (level ? LEVELS.indexOf(level) : LEVELS.length);
const siteRank = Object.keys(SITES);

/** Easiest first; inside a level LeetCode by number, then the other sites in their own order. */
export const sortRows = (rows: QuestionRow[]) =>
  [...rows].sort((a, b) => rank(a.level) - rank(b.level) || siteRank.indexOf(a.site) - siteRank.indexOf(b.site) || (a.number ?? 0) - (b.number ?? 0));

/** Lower case, no accents or punctuation. */
export const plain = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** 0 the exact number or code, 1 starts with it, 2 a word starts with it, 3 it's in there somewhere, null no match. */
function matchRank(row: QuestionRow, q: string): number | null {
  if (row.number !== undefined && String(row.number) === q) return 0;
  if (row.code && row.code.replaceAll(" ", "").toLowerCase() === q.replaceAll(" ", "")) return 0;
  const title = plain(row.title);
  if (title.startsWith(q)) return 1;
  if (title.includes(` ${q}`)) return 2;
  return title.includes(q) ? 3 : null;
}

export interface Query {
  q: string;
  site?: Site;
  topic?: string;
  /** "none" is for a pattern page: the questions whose site doesn't rate them. */
  level?: Level | "none";
  todo: boolean;
  /** A pattern page's "More questions": its topic, without the questions already on its path. */
  pattern?: string;
  page: number;
}

export const MAX_KEYS = 100;

/** Reads ?keys=a,b,c. Returns the keys, or what's wrong with them in plain words. */
export function parseKeys(value: string): string[] | string {
  const keys = value.split(",");
  if (keys.length > MAX_KEYS) return `Ask for at most ${MAX_KEYS} questions at a time.`;
  if (!keys.every((k) => /^[a-z0-9-]{1,80}$/.test(k))) return "One of those questions isn't right.";
  return keys;
}

/** The rows for these keys in the order asked, leaving out any we don't know. */
export function rowsByKeys(rows: QuestionRow[], keys: string[]): QuestionRow[] {
  const byKey = new Map(rows.map((r) => [r.key, r]));
  return keys.flatMap((k) => byKey.get(k) ?? []);
}

/** A chosen question as it's stored in a list someone made. */
export const listRow = (q: ListQuestion, index: number) => ({
  title: q.title,
  title_slug: q.key,
  // shortcut: the column can't be empty, so no level is stored as Medium and never shown for other sites; make it nullable at the next schema change.
  difficulty: q.level ?? ("Medium" as const),
  category: topicById.get(q.topics[0])?.name ?? siteName(q),
  order_index: index + 1,
  url: q.site === "leetcode" ? null : q.url,
});

/**
 * A stored list as rows to draw, in its own order. A question the library doesn't know is drawn from what was
 * stored. One from another site saved before links were kept can't be linked from its key, so it's only counted.
 */
export function ownRows(stored: { title: string; title_slug: string; difficulty: Level; url?: string | null }[], found: QuestionRow[]) {
  const byKey = new Map(found.map((r) => [r.key, r]));
  const rows = stored.flatMap((p): ListQuestion | [] => {
    const known = byKey.get(p.title_slug);
    if (known) return known;
    // Someone else may have written it: an address no browser can read is left out like an unknown question.
    const at = p.url ? readQuestionLink(p.url) : null;
    if (p.url && at) return { key: p.title_slug, site: at.platform === "leetcode" ? "other" : at.platform, title: p.title, url: p.url, level: null, topics: [] };
    if (siteOfKey(p.title_slug) !== "leetcode") return [];
    return { key: p.title_slug, site: "leetcode", title: p.title, url: `https://leetcode.com/problems/${p.title_slug}/`, level: p.difficulty, topics: [] };
  });
  return { rows, unknown: stored.length - rows.length };
}

/** Reads the query string. Returns the query, or what's wrong with it in plain words. */
export function parseQuery(params: URLSearchParams): Query | string {
  const q = (params.get("q") ?? "").trim();
  if (q.length > 100) return "That search is too long. Try fewer words.";
  const site = params.get("site") || undefined;
  if (site && !Object.hasOwn(SITES, site)) return "We don't have that site. Pick one from the list.";
  const topic = params.get("topic") || undefined;
  if (topic && !topicById.has(topic)) return "We don't have that topic. Pick one from the list.";
  const rawLevel = params.get("level") || undefined;
  const pattern = params.get("pattern") || undefined;
  const level = pattern && rawLevel === "none" ? "none" : LEVELS.find((l) => l.toLowerCase() === rawLevel?.toLowerCase());
  if (rawLevel && !level) return "Level can be Easy, Medium or Hard.";
  const todo = params.get("todo") || undefined;
  if (todo && todo !== "1") return "To hide solved questions, send todo=1.";
  if (pattern && !topicById.get(pattern)?.pattern) return "We don't have that pattern.";
  const page = params.get("page") ?? "1";
  if (!/^[1-9]\d{0,3}$/.test(page)) return "That page number isn't right.";
  return { q, site: site as Site | undefined, topic, level, todo: !!todo, pattern, page: Number(page) };
}

export const PAGE_SIZE = 50;
export const PATTERN_PAGE_SIZE = 10;

export interface QuestionPage {
  rows: QuestionRow[];
  total: number;
  /** How many of the matches this person has solved, whether or not they're hidden. */
  solved: number;
  /** Each facet counts what you'd get by changing only that filter. */
  counts: { site: Record<string, number>; level: Record<string, number>; topic: Record<string, number> };
  /** The level the rows are from, when a pattern page didn't ask for one. */
  level: Level | "none" | null;
  /** With `pattern`: the sites that have something beyond the path. */
  sites: Site[];
  /** With `pattern`: everything in the topic, path questions too. */
  topicTotal: number;
}

/** `rows` must already be in sortRows order. `exclude` is the pattern's hand-picked path. */
export function findQuestions(rows: QuestionRow[], query: Query, solved: ReadonlySet<string>, exclude: ReadonlySet<string> = new Set()): QuestionPage {
  const q = plain(query.q);
  const topic = query.pattern ?? query.topic;
  let topicTotal = 0;
  const sites = new Set<Site>();
  let pool: { row: QuestionRow; match: number }[] = [];
  // A search that is only punctuation matches nothing, not everything.
  for (const row of query.q && !q ? [] : rows) {
    const match = q ? matchRank(row, q) : 0;
    if (match === null) continue;
    if (query.pattern) {
      if (!row.topics.includes(query.pattern)) continue;
      topicTotal++;
      if (exclude.has(row.key)) continue;
      sites.add(row.site);
    }
    pool.push({ row, match });
  }
  // Stable, so equal matches keep the easiest-first order.
  if (q) pool = pool.sort((a, b) => a.match - b.match);

  const siteOk = (r: QuestionRow) => !query.site || r.site === query.site;
  const levelName = (r: QuestionRow) => r.level ?? "none";
  const levelOk = (r: QuestionRow) => !query.level || levelName(r) === query.level;
  const topicOk = (r: QuestionRow) => !topic || r.topics.includes(topic);
  const todoOk = (r: QuestionRow) => !query.todo || !solved.has(r.key);

  const counts: QuestionPage["counts"] = { site: {}, level: {}, topic: {} };
  const add = (into: Record<string, number>, k: string) => (into[k] = (into[k] ?? 0) + 1);
  let matched: QuestionRow[] = [];
  let done = 0;
  for (const { row } of pool) {
    if (todoOk(row)) {
      if (levelOk(row) && topicOk(row)) add(counts.site, row.site);
      if (siteOk(row) && topicOk(row)) add(counts.level, levelName(row));
      if (siteOk(row) && levelOk(row)) row.topics.forEach((t) => add(counts.topic, t));
    }
    if (siteOk(row) && levelOk(row) && topicOk(row)) {
      if (solved.has(row.key)) done++;
      if (todoOk(row)) matched.push(row);
    }
  }

  let level: QuestionPage["level"] = query.level ?? null;
  if (query.pattern && !level) {
    const order = [...LEVELS, "none" as const];
    const at = (l: string) => matched.filter((r) => levelName(r) === l);
    level = order.find((l) => at(l).some((r) => !solved.has(r.key))) ?? order.find((l) => at(l).length) ?? null;
    if (level) {
      matched = at(level);
      done = matched.filter((r) => solved.has(r.key)).length;
    }
  }

  const size = query.pattern ? PATTERN_PAGE_SIZE : PAGE_SIZE;
  return { rows: matched.slice((query.page - 1) * size, query.page * size), total: matched.length, solved: done, counts, level, sites: [...sites], topicTotal };
}
