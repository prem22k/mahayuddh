import { squadDayKeyFromMs } from "./squadDays.ts";

/**
 * A year in review, worked out only from what was recorded. Every day is an
 * IST day written "2026-03-09". Nothing here is a score or a rank.
 */
export type RewindLevel = "Easy" | "Medium" | "Hard";

export type RewindStory =
  /** Missed at least once, then solved. */
  | { kind: "tries"; misses: string[]; solvedOn: string; sec: number | null }
  /** The longest timed solve, 20 minutes or more. */
  | { kind: "long"; sec: number; solvedOn: string }
  /** The first Hard one. */
  | { kind: "hard"; solvedOn: string }
  /** The first question solved this year. */
  | { kind: "first"; solvedOn: string };

export interface Rewind {
  year: number;
  name: string;
  /** The year isn't over, so the numbers can still change. */
  soFar: boolean;
  /**
   * `leetcode`: "yes" when the whole year came from a proven account, "prove"
   * when a name is linked but not proven, "none" when nothing is linked,
   * "failed" when LeetCode didn't answer this time.
   */
  leetcode: "yes" | "prove" | "none" | "failed";
  /** The first day the register can know about: 1 January with LeetCode, else the day they joined or their first solve on a connected site. */
  from: string;
  /** Every day something was done, and how much. */
  days: Record<string, number>;
  present: number;
  longestRun: { days: number; from: string; to: string } | null;
  /** The longest break they came back from, 14 days or more. */
  comeback: { gap: number; on: string } | null;
  busiest: { on: string; count: number } | null;
  /** Days present on each weekday, Monday first. */
  weekdays: [number, number, number, number, number, number, number];
  /** Different questions with a dated solve in the year, on Mahayuddh or logged from another site. */
  solved: { total: number; easy: number; medium: number; hard: number };
  /** Most solved first. A question counts once, under its main pattern. */
  topics: { name: string; solved: number }[];
  lessons: number;
  question: { title: string; slug: string; level: RewindLevel; story: RewindStory } | null;
  squad: { id: string; name: string; friends: { name: string; avatar: string | null; together: number }[] } | null;
  /** One line for the report card, chosen by rule from the facts above. */
  remark: string;
}

export interface SquadRewind {
  year: number;
  id: string;
  name: string;
  soFar: boolean;
  from: string;
  members: {
    name: string;
    avatar: string | null;
    you: boolean;
    days: Record<string, number>;
    present: number;
    solved: number;
    topTopic: string | null;
  }[];
  /** The month with the most ticks, "2026-11": the page of the register that is shown. */
  bestMonth: string | null;
  /** Days when everyone showed up. */
  allPresent: string[];
  /** The day most of the squad practised. */
  bestDay: { on: string; members: number } | null;
  solved: number;
  topics: { name: string; solved: number }[];
  /** The two people who challenged each other most. */
  duel: { a: string; b: string; sent: number; answered: number } | null;
  remark: string;
}

/** One `problem_events` row. */
export interface RewindEvent {
  slug: string;
  kind: string;
  at: string;
  sec: number | null;
  /** `metadata.imported`: an undated history import. */
  imported: boolean;
  battleId: string | null;
}

export interface RewindProblem {
  title: string;
  level: RewindLevel;
  topics: string[];
}

interface Catalogue {
  problems: Record<string, RewindProblem>;
  /** Slug to pattern name, for questions on a pattern's hand-picked path. */
  paths: Record<string, string>;
}

/** What we have on record of someone. LeetCode's own calendar comes on top. */
export interface DoneHere {
  events: RewindEvent[];
  /** Timed sessions that ended. */
  sessions: { id: string; endedAt: string }[];
  /** Questions of other sites, read from the site or marked by hand. */
  external: { at: string }[];
  lessonsReadAt: string[];
}

export interface RewindInput extends Catalogue, DoneHere {
  year: number;
  now: number;
  name: string;
  joinedAt: string;
  leetcode: Rewind["leetcode"];
  /** LeetCode's `{ "<unix seconds>": submissions }`, only when `leetcode` is "yes". */
  calendar: Record<string, number> | null;
  external: { key: string; difficulty: string | null; at: string }[];
  squad: { id: string; name: string; friends: { name: string; avatar: string | null; events: RewindEvent[] }[] } | null;
}

export interface SquadRewindInput extends Catalogue {
  year: number;
  now: number;
  id: string;
  name: string;
  members: { id: string; name: string; avatar: string | null; you: boolean; joinedAt: string; events: RewindEvent[] }[];
  challenges: { from: string; to: string; status: string; at: string }[];
}

const DAY_MS = 86_400_000;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Most specific first: a question tagged Array and Sliding Window is a window question.
const TOPIC_PATTERNS: [string, string[]][] = [
  ["Union-Find", ["Union Find", "Union-Find"]],
  ["Topological Sort", ["Topological Sort"]],
  ["Shortest Path", ["Shortest Path", "Advanced Graphs"]],
  ["Trie", ["Trie", "Tries"]],
  ["Monotonic Stack", ["Monotonic Stack"]],
  ["Sliding Window", ["Sliding Window"]],
  ["Binary Search Tree", ["Binary Search Tree", "BST"]],
  ["Binary Search", ["Binary Search"]],
  ["Two Pointers", ["Two Pointers"]],
  ["Prefix Sum", ["Prefix Sum"]],
  ["Heap / Top-K", ["Heap (Priority Queue)", "Heap / Priority Queue", "Heaps"]],
  ["Intervals", ["Intervals"]],
  ["Bit Manipulation", ["Bit Manipulation"]],
  ["Backtracking", ["Backtracking"]],
  ["2D Dynamic Programming", ["2-D Dynamic Programming"]],
  ["1D Dynamic Programming", ["1-D Dynamic Programming", "Dynamic Programming"]],
  ["Greedy", ["Greedy"]],
  ["Linked List", ["Linked List"]],
];
const LATER_PATTERNS: [string, string[]][] = [
  ["Graph BFS / DFS", ["Graph", "Graph Theory", "Graphs", "Breadth-First Search", "Depth-First Search"]],
  ["Stack", ["Stack", "Stack and Queue"]],
  ["Arrays & Hashing", ["Hash Table", "Arrays & Hashing", "Array", "Arrays"]],
];

function patternOf(topics: string[]): string | null {
  const has = (names: string[]) => names.some((n) => topics.includes(n));
  const first = TOPIC_PATTERNS.find(([, names]) => has(names));
  if (first) return first[0];
  // BFS and DFS alone mean a graph; with a tree tag they mean a tree.
  if (has(["Tree", "Trees", "Binary Tree"])) return has(["Breadth-First Search"]) ? "Tree BFS" : "Tree DFS";
  return LATER_PATTERNS.find(([, names]) => has(names))?.[0] ?? topics[0] ?? null;
}

const dayOf = (at: string) => squadDayKeyFromMs(Date.parse(at));
const dayNum = (day: string) => Date.parse(`${day}T00:00:00Z`) / DAY_MS;
const isSolve = (e: RewindEvent) => e.kind === "solved" || e.kind === "revisited";
const isMiss = (e: RewindEvent) => e.kind === "failed" || e.kind === "attempted";

/** The year's first day, its last day so far, and whether it is still running. */
function yearRange(year: number, now: number) {
  const today = squadDayKeyFromMs(now);
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  return { start, last: today < end ? today : end, soFar: today <= end };
}

const inRange = (day: string, r: { start: string; last: string }) => day >= r.start && day <= r.last;

/** This year's dated events, oldest first. */
function dated(events: RewindEvent[], r: { start: string; last: string }) {
  const atOnce = new Map<string, number>();
  for (const e of events) if (e.kind === "solved") atOnce.set(e.at, (atOnce.get(e.at) ?? 0) + 1);
  // Old syncs stamped a whole history with one instant and no `imported` flag.
  // Nobody solves five questions in the same microsecond.
  return events
    .filter((e) => !e.imported && !(e.kind === "solved" && atOnce.get(e.at)! >= 5) && inRange(dayOf(e.at), r))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

const add = (days: Record<string, number>, day: string, n = 1) => {
  days[day] = (days[day] ?? 0) + n;
};

/** LeetCode's calendar on our days. Its keys are UTC midnights: the UTC date is the day they name. */
export function leetcodeDays(calendar: Record<string, number>, r: { start: string; last: string }): Record<string, number> {
  const days = Object.entries(calendar).map(([seconds, n]) => [new Date(Number(seconds) * 1000).toISOString().slice(0, 10), n] as const);
  return Object.fromEntries(days.filter(([day]) => inRange(day, r)));
}

/**
 * How many of these things fall on each day of a stretch. The recap and the profile both count days with this.
 *
 * `beside`: LeetCode's calendar, when it is counted too. Its day starts at 5:30 in the morning in India,
 * so what was done here on its questions goes by the same clock. Otherwise one solve at night is two days.
 */
export function daysHere(done: DoneHere, r: { start: string; last: string }, beside: Record<string, number> | null): Record<string, number> {
  const days: Record<string, number> = {};
  const count = (day: string) => {
    if (inRange(day, r)) add(days, day);
  };
  const questionDay = beside ? (at: string) => new Date(at).toISOString().slice(0, 10) : dayOf;
  const sessions = done.sessions.filter((s) => inRange(dayOf(s.endedAt), r));
  const timed = new Set(sessions.map((s) => s.id));
  for (const s of sessions) count(questionDay(s.endedAt));
  // A timed session and the event it wrote are one thing done, not two.
  for (const e of dated(done.events, r)) if ((isSolve(e) || isMiss(e)) && !timed.has(e.battleId ?? "")) count(questionDay(e.at));
  for (const at of [...done.external.map((x) => x.at), ...done.lessonsReadAt]) count(dayOf(at));
  return days;
}

const tally = (map: Map<string, number>, key: string, n = 1) => map.set(key, (map.get(key) ?? 0) + n);

/** One topic per different solved question. */
function topicCounts(slugs: Iterable<string>, c: Catalogue, counts = new Map<string, number>()) {
  for (const slug of slugs) {
    const name = c.paths[slug] ?? patternOf(c.problems[slug]?.topics ?? []);
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
}

const topicList = (counts: Map<string, number>) =>
  [...counts].map(([name, solved]) => ({ name, solved })).sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name));

function longestRunOf(days: string[]): Rewind["longestRun"] {
  let best: Rewind["longestRun"] = null;
  let from = "";
  let length = 0;
  days.forEach((day, i) => {
    if (i > 0 && dayNum(day) - dayNum(days[i - 1]) === 1) length += 1;
    else [from, length] = [day, 1];
    if (!best || length >= best.days) best = { days: length, from, to: day };
  });
  return best;
}

function comebackOf(days: string[]): Rewind["comeback"] {
  let best: Rewind["comeback"] = null;
  for (let i = 1; i < days.length; i++) {
    const gap = dayNum(days[i]) - dayNum(days[i - 1]) - 1;
    if (gap >= 14 && (!best || gap >= best.gap)) best = { gap, on: days[i] };
  }
  return best;
}

function questionOf(events: RewindEvent[], c: Catalogue): Rewind["question"] {
  const known = events.filter((e) => c.problems[e.slug]);
  const card = (slug: string, story: RewindStory) => ({ title: c.problems[slug].title, slug, level: c.problems[slug].level, story });
  const time = (sec: number | null) => (sec !== null && sec <= 6 * 3600 ? sec : null);
  const rank = { Easy: 0, Medium: 1, Hard: 2 };

  const misses = new Map<string, string[]>();
  const tried: { slug: string; misses: string[]; solvedOn: string; sec: number | null }[] = [];
  const done = new Set<string>();
  for (const e of known) {
    if (done.has(e.slug)) continue;
    if (isMiss(e)) misses.set(e.slug, [...(misses.get(e.slug) ?? []), dayOf(e.at)]);
    else if (isSolve(e) && misses.has(e.slug)) {
      tried.push({ slug: e.slug, misses: misses.get(e.slug)!, solvedOn: dayOf(e.at), sec: time(e.sec) });
      done.add(e.slug);
    }
  }
  const hardest = tried.sort((a, b) => b.misses.length - a.misses.length || rank[c.problems[b.slug].level] - rank[c.problems[a.slug].level])[0];
  if (hardest) {
    const { slug, ...story } = hardest;
    return card(slug, { kind: "tries", ...story });
  }

  const long = known.filter((e) => isSolve(e) && (time(e.sec) ?? 0) >= 20 * 60).sort((a, b) => b.sec! - a.sec!)[0];
  if (long) return card(long.slug, { kind: "long", sec: long.sec!, solvedOn: dayOf(long.at) });

  const solves = known.filter((e) => e.kind === "solved");
  const hard = solves.find((e) => c.problems[e.slug].level === "Hard");
  if (hard) return card(hard.slug, { kind: "hard", solvedOn: dayOf(hard.at) });
  return solves[0] ? card(solves[0].slug, { kind: "first", solvedOn: dayOf(solves[0].at) }) : null;
}

function remarkOf(r: Omit<Rewind, "remark">): string {
  if (r.comeback) return `Took a ${r.comeback.gap}-day break, then came back. Coming back is the hard part.`;
  const q = r.question;
  if (q?.story.kind === "tries" && q.story.misses.length >= 2) {
    const n = q.story.misses.length;
    return `Missed ${q.title} ${n === 2 ? "twice" : `${n} times`}, then solved it. Keep that habit.`;
  }
  const run = r.longestRun;
  if (run && run.days >= 7) {
    const [a, b] = [run.from, run.to].map((d) => Number(d.slice(5, 7)) - 1);
    const when = a === b ? `in ${MONTHS[a]}` : b - a === 1 ? `in ${MONTHS[a]} and ${MONTHS[b]}` : `from ${MONTHS[a]} to ${MONTHS[b]}`;
    return `Practised ${run.days} days in a row ${when}. Regular work shows.`;
  }
  if (r.present >= 6 && (r.weekdays[5] + r.weekdays[6]) / r.present >= 0.6) return "Most of the work was done on weekends. It still counts.";
  if (r.lessons >= 3 && r.solved.total < 10) return `Read ${r.lessons} lessons. The next step is one question a day.`;
  if (r.present > 0) return "Made a start this year. The next page is blank and ready.";
  return "A new notebook. The first page is blank and ready.";
}

export function buildRewind(input: RewindInput): Rewind {
  const range = yearRange(input.year, input.now);
  const events = dated(input.events, range);
  const thisYear = (at: string) => inRange(dayOf(at), range);

  const days = daysHere(input, range, input.calendar);
  const external = input.external.filter((x) => thisYear(x.at));
  const lessons = input.lessonsReadAt.filter(thisYear);
  // The larger, not the sum: our events are often the same submissions.
  for (const [day, count] of Object.entries(leetcodeDays(input.calendar ?? {}, range))) days[day] = Math.max(days[day] ?? 0, count);

  const keys = Object.keys(days).sort();
  const weekdays: Rewind["weekdays"] = [0, 0, 0, 0, 0, 0, 0];
  let busiest: Rewind["busiest"] = null;
  for (const on of keys) {
    weekdays[(new Date(`${on}T00:00:00Z`).getUTCDay() + 6) % 7] += 1;
    if (!busiest || days[on] >= busiest.count) busiest = { on, count: days[on] };
  }

  const solvedSlugs = new Set(events.filter((e) => e.kind === "solved").map((e) => e.slug));
  const levels = new Map<string, string | null | undefined>();
  for (const slug of solvedSlugs) levels.set(slug, input.problems[slug]?.level);
  // A slug and a link never collide, so one map holds both.
  for (const x of external) levels.set(x.key, x.difficulty);
  const count = (level: RewindLevel) => [...levels.values()].filter((l) => l === level).length;

  // What a squadmate can see of each of us: solves and revisits.
  const mine = new Set(events.filter(isSolve).map((e) => dayOf(e.at)));
  const squad = input.squad && {
    id: input.squad.id,
    name: input.squad.name,
    friends: input.squad.friends
      .map((f) => ({
        name: f.name,
        avatar: f.avatar,
        together: new Set(dated(f.events, range).filter(isSolve).map((e) => dayOf(e.at)).filter((d) => mine.has(d))).size,
      }))
      .filter((f) => f.together > 0)
      .sort((a, b) => b.together - a.together || a.name.localeCompare(b.name)),
  };

  // Connected sites also hold what someone did before they joined.
  const first = [dayOf(input.joinedAt), keys[0] ?? range.last, range.last].sort()[0];
  const rewind: Omit<Rewind, "remark"> = {
    year: input.year,
    name: input.name,
    soFar: range.soFar,
    leetcode: input.leetcode,
    from: input.leetcode === "yes" || first < range.start ? range.start : first,
    days,
    present: keys.length,
    longestRun: longestRunOf(keys),
    comeback: comebackOf(keys),
    busiest,
    weekdays,
    solved: { total: levels.size, easy: count("Easy"), medium: count("Medium"), hard: count("Hard") },
    topics: topicList(topicCounts(solvedSlugs, input)),
    lessons: lessons.length,
    question: questionOf(events, input),
    squad,
  };
  return { ...rewind, remark: remarkOf(rewind) };
}

export function buildSquadRewind(input: SquadRewindInput): SquadRewind {
  const range = yearRange(input.year, input.now);
  const topics = new Map<string, number>();
  const members = input.members.map((m) => {
    // Only what the squad page already shows: solves and revisits on Mahayuddh.
    const events = dated(m.events, range).filter(isSolve);
    const days: Record<string, number> = {};
    for (const e of events) add(days, dayOf(e.at));
    const slugs = new Set(events.filter((e) => e.kind === "solved").map((e) => e.slug));
    topicCounts(slugs, input, topics);
    return {
      name: m.name,
      avatar: m.avatar,
      you: m.you,
      days,
      present: Object.keys(days).length,
      solved: slugs.size,
      topTopic: topicList(topicCounts(slugs, input))[0]?.name ?? null,
    };
  });

  const came = new Map<string, number>();
  for (const m of members) for (const day of Object.keys(m.days)) tally(came, day);
  const allDays = [...came.keys()].sort();
  const months = new Map<string, number>();
  for (const day of allDays) tally(months, day.slice(0, 7), came.get(day));
  const best = <K>(map: Map<K, number>, keys: K[]) =>
    keys.reduce<K | null>((top, k) => (top === null || map.get(k)! >= map.get(top)! ? k : top), null);
  const bestOn = best(came, allDays);
  const allPresent = allDays.filter((d) => came.get(d) === members.length);

  const names = new Map(input.members.map((m) => [m.id, m.name]));
  const pairs = new Map<string, { ids: [string, string]; sent: [number, number]; answered: number }>();
  for (const c of input.challenges) {
    if (c.from === c.to || !names.has(c.from) || !names.has(c.to) || !inRange(dayOf(c.at), range)) continue;
    const ids = [c.from, c.to].sort() as [string, string];
    const pair = pairs.get(ids.join()) ?? { ids, sent: [0, 0], answered: 0 };
    pair.sent[c.from === ids[0] ? 0 : 1] += 1;
    if (c.status === "completed") pair.answered += 1;
    pairs.set(ids.join(), pair);
  }
  // Left out until one was answered: "0 answered" would single someone out.
  const top = [...pairs.values()].filter((p) => p.answered > 0).sort((a, b) => b.sent[0] + b.sent[1] - a.sent[0] - a.sent[1])[0];
  let duel: SquadRewind["duel"] = null;
  if (top) {
    const [a, b] = top.sent[0] >= top.sent[1] ? top.ids : [top.ids[1], top.ids[0]];
    duel = { a: names.get(a)!, b: names.get(b)!, sent: top.sent[0] + top.sent[1], answered: top.answered };
  }

  const joined = input.members.map((m) => dayOf(m.joinedAt)).sort()[0] ?? range.start;
  const bestDay = bestOn === null ? null : { on: bestOn, members: came.get(bestOn)! };
  const together = members.length > 1 ? allPresent.length : 0;
  const remark = together
    ? `Everyone showed up on ${together} ${together === 1 ? "day" : "days"}. That's how a squad stays.`
    : bestDay && bestDay.members > 1
      ? `${bestDay.members} of you practised on the same day. Make that a habit.`
      : bestDay
        ? "The register has its first ticks. The next page is blank and ready."
        : "A new register. The first page is blank and ready.";

  return {
    year: input.year,
    id: input.id,
    name: input.name,
    soFar: range.soFar,
    from: joined < range.start ? range.start : joined > range.last ? range.last : joined,
    members,
    bestMonth: best(months, [...months.keys()]),
    allPresent,
    bestDay,
    solved: members.reduce((n, m) => n + m.solved, 0),
    topics: topicList(topics),
    duel,
    remark,
  };
}
