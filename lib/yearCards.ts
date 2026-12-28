import { DAYS, dayName, listed, MONTHS, parts, sayDays } from "@/components/rewind/words";
import { cut, graphemes } from "./pictureText.ts";
import { solvedCount, type Rewind } from "./rewind.ts";
import { squadDayKeyFromMs } from "./squadDays.ts";
import { subjectsOf } from "./yearTitle.ts";

/** What a cricket scoreboard says about a year. */
export interface BoardWords {
  name: string;
  /** Questions solved in the year, or days of practice when the solves we know of are only a few of many. */
  runs: number;
  /** What the runs are: "questions solved" or "days of practice". */
  counts: string;
  /** Two to four, the best first. `plain` says it for someone who doesn't follow cricket. */
  rows: { label: string; plain: string; value: number }[];
  /** "mahayuddh.vercel.app/2026" */
  address: string;
  /** What the boards are painted. Left out, they are green, as in the photo. */
  paint?: string;
}

/** What a newspaper's front page says about a year. */
export interface NewsWords {
  /** "Saturday, 26 December 2026" */
  date: string;
  headline: string;
  /** One sentence under the headline. */
  under: string;
  /** Two or three, the best first. `number` is the part to set large. */
  stories: { number: string; head: string; text: string }[];
  /** How many days of each of the 52 weeks had practice. */
  weeks: number[];
  address: string;
  /** What the table under the paper is like. Left out, it is yellow, as in the photo. */
  table?: string;
}

const DAY_MS = 86_400_000;
/** Days from one to the other, both counted. */
const span = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / DAY_MS + 1;
const dayAfter = (day: string) => new Date(Date.parse(day) + DAY_MS).toISOString().slice(0, 10);
const weekdayOf = (day: string) => DAYS[(new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7];
const figures = (n: number) => n.toLocaleString("en-IN");
const fits = (text: string, max: number) => graphemes(text).length <= max;
const s = (n: number) => (n === 1 ? "" : "s");

/** The last time they came back from a month or more away, and stayed: `days` of practice since then, with no such break again. */
function comebackOf(r: Rewind) {
  // LeetCode didn't answer this time, so a day that isn't here proves nothing.
  if (r.leetcode === "failed") return null;
  const days = Object.keys(r.days).sort();
  const at = days.findLastIndex((day, i) => i > 0 && span(days[i - 1], day) >= 32);
  const since = days.length - at;
  if (at < 5 || since < 5 || span(days.at(-1)!, r.to) > 21) return null;
  return { gap: span(days[at - 1], days[at]) - 2, on: days[at], days: since };
}

/** The scoreboard: one question solved is one run, or one day of practice for `solvedCount` 0. Null when neither is a fair count. */
export function boardOf(r: Rewind, address: string): BoardWords | null {
  const solved = solvedCount(r);
  // LeetCode didn't answer this time, so its days are missing: the ones we have are no count of the year.
  const present = r.leetcode === "failed" ? 0 : r.present;
  const run = present && r.longestRun ? r.longestRun.days : 0;
  const runs = solved || present;
  if (!runs) return null;
  const { easy, medium, hard } = solved ? r.solved : { easy: 0, medium: 0, hard: 0 };
  // A fan adds it up: 19 sixes are 114 runs, and a few must be left for the rest. When it doesn't add up, name the bowling instead.
  const inSixes = hard * 6 + 5 <= runs ? hard * 6 : 0;
  const inFours = inSixes + medium * 4 <= runs ? medium * 4 : 0;
  // A try is a ball. An over has only six, so the most tries in one day are a session's.
  const balls = solved ? 0 : r.submissions || (r.longDay?.of ?? 0) - r.lessons;
  const session = solved || r.longDay?.count === 1 ? 0 : (r.longDay?.count ?? 0);
  const back = comebackOf(r);
  const sundays = r.weekdays[6];
  // LeetCode's day starts at 5:30 in India, so a count by our own days can be one more than theirs.
  const some = (n: number) => (n > 1 && n <= runs ? n : 0);

  /** `good` is the size at which a number is one to be proud of. The ones in thousands only fill a board that has nothing else. */
  const rows: [label: string, plain: string, value: number, good: number][] = [
    [inSixes ? "Sixes" : "Runs against pace", `hard question${s(hard)} solved`, hard, 3],
    ["Balls faced", `${balls === 1 ? "try" : "tries"}${r.submissions ? " on LeetCode" : ""}`, balls, 100],
    ["Longest stay", "days in a row", some(run), run > 2 ? 7 : 1e3],
    ["Longest session", `tries${r.lessons ? " and lessons" : ""} in one day`, session, 15],
    ["Second innings", `days after a ${back?.gap}-day break`, back?.days ?? 0, 15],
    ["Under lights", "nights after 10 pm", some(r.clock.night), 12],
    ["Morning sessions", "mornings before 9 am", some(r.clock.early), 8],
    ["Best partnership", "days with a squad friend", some(r.squad?.friends[0]?.together ?? 0), 10],
    // A number that is on the board already isn't said twice.
    ["Days at the crease", `day${s(present)} of practice`, solved ? present : 0, present === runs || present === run ? 1e3 : 30],
    ["Net sessions", `lesson${s(r.lessons)} read`, r.lessons, 10],
    [inFours ? "Fours" : "Runs against spin", `medium question${s(medium)} solved`, medium, 40],
    ["Sunday matches", "Sundays with practice", present && sundays >= present / 5 ? some(sundays) : 0, 12],
    ["Different shots", "kinds of question solved", solved && r.topics.length > 2 ? r.topics.length : 0, 15],
    ["Singles", `easy question${s(easy)} solved`, inSixes + inFours + easy <= runs ? easy : 0, 1e4],
    ["Off the mark", solved ? "first question solved" : "first day of practice", 1, runs === 1 ? 10 : 1e5],
  ];
  const best = rows
    // More than the questions solved would make them look small. Beside days, only tries and lessons can be more, and nobody compares those.
    .filter(([, , value]) => value > 0 && value < 1e5 && (value <= runs || !solved))
    .sort(([, , a, goodA], [, , b, goodB]) => b / goodB - a / goodA)
    .filter(([, , value, good], i) => i < 2 || value >= good * 0.7)
    .slice(0, 4);
  return {
    name: cut(r.name, 24),
    runs,
    counts: solved ? `question${s(runs)} solved` : `day${s(runs)} of practice`,
    rows: best.map(([label, plain, value]) => ({ label, plain, value })),
    address,
  };
}

/** The first word of a name that isn't an initial: "K. Ravi Kumar" is Ravi in a headline, and so is "MS Ravi". */
function firstName(name: string) {
  const words = name.trim().split(/\s+/);
  const initials = (word: string) => word.split(".").every((part) => graphemes(part).length < 2) || /^[b-df-hj-np-tv-xz]{2,3}\.?$/i.test(word);
  return cut(words.find((word) => !initials(word)) ?? words[0], 20);
}

const COUNT = ["a", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
/** 8 days or more as "two weeks" or "three months", never more than there were. */
function inWeeksOrMonths(days: number) {
  const [k, unit] = days > 31 ? [Math.floor(days / 30.6), "month"] : [Math.floor((days - 1) / 7), "week"];
  return `${COUNT[k - 1]} ${unit}${s(k)}`;
}

const DATES = new RegExp(`\\d+ (${MONTHS.map((month) => month.slice(0, 3)).join("|")})`, "g");
/** The numbers in a text, without the days of its dates. */
const numbersIn = (text: string): string[] => text.replace(DATES, "").match(/\d+(?:,\d+)*/g) ?? [];

/** The headlines, best first, and the sentence under them. A long name takes the first that fits. */
type Lead = [headlines: string[], under: string];
/** The texts, best first: the first that fits and has no number from the headline is used. */
type Story = [number: string, head: string, ...texts: string[]];

/** The front page: the biggest news of the year is the headline, and the next three are the small stories. Null only without a day of practice. */
export function newsOf(r: Rewind, weeks: number[], today: Date, address: string): NewsWords | null {
  const n = r.present;
  if (!n) return null;
  const who = firstName(r.name);
  const days = Object.keys(r.days).sort();
  const [first, last] = [days[0], days.at(-1)!];
  const when = n === 1 ? `on ${dayName(first)}` : `between ${dayName(first)} and ${dayName(last)}`;
  // LeetCode didn't answer this time, so a day that isn't here proves nothing.
  const whole = r.leetcode !== "failed";
  const done = r.longDay?.of ?? 0;
  const total = solvedCount(r);
  const { easy, medium, hard } = r.solved;

  const news: { size: number; lead: Lead | false; story?: Story }[] = [];
  /** `size` is how big the news is: 1 is worth a line in any paper. */
  const tell = (size: number, lead: Lead | false, story?: Story) => news.push({ size, lead, story });

  const run = r.longestRun;
  if (run && run.days >= 3) {
    // Today isn't over, so a run that reached yesterday is still going.
    const open = run.to === r.to || (r.soFar && dayAfter(run.to) === r.to);
    const row = `${run.days} days in a row`;
    const [from, to] = [dayName(run.from), dayName(run.to)];
    const headlines = [`${who} practises ${row}`];
    if (open && run.days === n && first === r.from) headlines.unshift(r.leetcode === "none" && n <= 45 ? `${who} has begun, and has not missed a day` : `${who} practises ${row}, misses none`);
    else if (open) headlines.unshift(r.soFar ? `${row}, and ${who} is still going` : `${who} ends ${r.year} on ${row}`);
    else if (whole) headlines.unshift(`${who} practises ${row}, rests on day ${run.days + 1}`);
    tell(
      run.days / 10,
      run.days >= 7 && [headlines, open && r.soFar ? `No day has gone by without coding practice since ${from}.` : `From ${from} to ${to}, no day went by without coding practice.`],
      [`${run.days}`, "days in a row", open && r.soFar ? `Since ${from}, and still going.` : `From ${from} to ${to}.${whole && !open ? " The next day was a day off." : ""}`]
    );
  }

  // The picture's weeks start on 1 January and a reader's on Monday. Neither may have an empty one, but the first and the last can be cut short.
  const dayNo = (day: string) => span(`${r.year}-01-01`, day) - 1;
  const came = new Set(days.map(dayNo));
  const wholeWeeks = (start: number) => {
    const counts: number[] = [];
    for (let day = start; day + 6 <= dayNo(r.to); day += 7) if (day >= dayNo(r.from)) counts.push([0, 1, 2, 3, 4, 5, 6].filter((i) => came.has(day + i)).length);
    return counts;
  };
  const counts = wholeWeeks(0);
  const [least, most] = [Math.min(...counts), Math.max(...counts)];
  const filled = weeks.filter((k) => k > 0).length;
  if (filled >= 8 && least < 7 && ![...counts, ...wholeWeeks(7 - DAYS.indexOf(weekdayOf(`${r.year}-01-01`)))].includes(0))
    tell(
      filled / 8,
      [[`${filled} weeks, and ${who} did not miss one`], `Even the quietest week had ${sayDays(least)} of coding practice, and the busiest had ${most === 7 ? "all 7" : most}.`],
      [`${filled}`, "weeks without a miss", `Even the quietest had ${sayDays(least)} of practice.`, "Not one of them was empty."]
    );

  const back = comebackOf(r);
  if (back) {
    const on = dayName(back.on);
    tell(
      back.days / 15,
      [[`After ${back.gap} days away, ${who} returns and stays`], `The break ended on ${on}, and ${r.soFar ? `there have been ${back.days} days of coding practice since` : `${back.days} days of coding practice followed`}.`],
      [`${back.days}`, "days since the comeback", `It began on ${on}, after ${back.gap} days away.`, `It began on ${on}.`]
    );
  }

  const q = r.question;
  if (q?.story.kind === "tries" && q.story.misses.length >= 2 && q.story.misses[0] < q.story.solvedOn) {
    const m = q.story.misses.length;
    const solvedOn = dayName(q.story.solvedOn);
    const no = `said no ${m === 2 ? "twice" : `${m} times`}, then yes on ${solvedOn}.`;
    tell(
      m / 2,
      m >= 3 && [[`${q.title} beats ${who} ${m} times, then loses`, `${who} misses ${m} times, then solves it`], `The coding question was first missed on ${dayName(q.story.misses[0])} and solved on ${solvedOn}.`],
      [`${m + 1}`, "tries at one question", `${q.title} ${no}`, `One question ${no}`, `The right one came on ${solvedOn}.`]
    );
  }
  if (q?.story.kind === "long" && q.story.sec <= 2 * 3600) {
    const solvedOn = dayName(q.story.solvedOn);
    tell(q.story.sec / 3600, false, [`${Math.round(q.story.sec / 60)} min`, "on one question", `${q.title} held out that long, on ${solvedOn}.`, `It was solved in the end, on ${solvedOn}.`]);
  }

  if (total) {
    const sum = figures(total);
    const allNamed = easy + medium + hard === total;
    const levels = [easy && `${figures(easy)} easy`, medium && `${figures(medium)} medium`, hard && `${figures(hard)} hard`].filter((x) => x !== 0);
    const headlines = [`${who} solves ${sum}, asks for more`];
    if (total >= 500) headlines.unshift(`${who} solves ${sum} questions, paper counts twice`, `${who} solves ${sum}, paper counts twice`);
    else if (total >= 200) headlines.unshift(`${who} meets ${sum} questions, leaves with ${sum} answers`);
    else if (total === 1) headlines.unshift(`${who} solves the first question, asks for more`);
    tell(
      Math.max(total / 50, 0.5),
      [headlines, `Every one was a coding question, ${allNamed && easy && easy <= total * 0.4 ? `and only ${figures(easy)} ${easy === 1 ? "was" : "were"} easy` : `solved ${when}`}.`],
      [
        sum,
        `coding question${s(total)} solved`,
        ...(allNamed && levels.length > 1 ? [`${listed(levels)}.`] : []),
        ...(medium === total && total > 1 ? ["All of them medium, none of them easy."] : []),
        total < 10 ? "Every big number starts here." : `All of them ${when}.`,
      ]
    );

    if (hard) {
      const k = figures(hard);
      const lead: Lead | false =
        hard === total
          ? [[`${who} solves ${hard === 1 ? "1 question, a hard one" : `${k} questions, all of them hard`}`, `${who} solves ${k} hard questions`], `Coding questions come in easy, medium and hard, and the choice was ${hard === 1 ? "" : "always "}hard.`]
          : hard >= 5 && hard >= total * 0.25 && [
              [`${who} picks the hard ones, solves ${k}`],
              allNamed && easy <= total * 0.4 ? `Of the ${sum} coding questions solved, ${easy ? `only ${figures(easy)}` : "none"} ${easy === 1 ? "was" : "were"} easy.` : "Coding questions come in easy, medium and hard, and nothing comes after hard.",
            ];
      const share = ["", "Most of the", "About half of the", "About one in every three", "About one in every four", "About one in every five"][Math.round(total / hard)];
      tell(hard === total ? 1 + hard / 5 : Math.max(hard / 5, 0.45), lead, [
        k,
        `hard question${s(hard)} solved`,
        ...(hard >= 3 && share ? [`${share} questions solved.`] : []),
        ...(q?.story.kind === "hard" ? [`${hard === 1 ? "It" : "The first"} was ${q.title}, on ${dayName(q.story.solvedOn)}.`] : []),
        "Easy ones were available.",
      ]);
    }

    if (r.sql >= 5) {
      const k = figures(r.sql);
      tell(
        r.sql / 12,
        r.sql >= total * 0.4 && [[`${who} asks databases ${k} questions, gets ${k} answers`, `${who} solves ${k} SQL questions`], `All of it in SQL, the language databases understand, ${when}.`],
        [k, "SQL questions solved", "SQL is how you ask a database for an answer."]
      );
    }

    const kinds = subjectsOf(r).map((x) => ({ ...x, name: x.name === x.name.toUpperCase() ? x.name : x.name.toLowerCase() }));
    const sentence = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}.`;
    const [top, next] = kinds;
    if (next && top.name !== "SQL" && top.solved >= 5 && top.solved > next.solved) {
      const k = figures(top.solved);
      const second = `${next.name} came next, with ${figures(next.solved)}`;
      tell(
        top.solved / 15,
        top.solved >= total * 0.3 && top.solved >= next.solved * 1.5 && [[`${who} keeps going back to ${top.name}, solves ${k}`, `${who} solves ${k} questions on ${top.name}`], `No other kind of coding question had as many, and ${second}.`],
        [k, `questions on ${top.name}`, sentence(second), "No other kind had as many."]
      );
    }
    if (kinds.length >= 4) tell(kinds.length / 15, false, [`${kinds.length}`, "kinds of question", sentence(`${listed(kinds.slice(0, 3).map((x) => x.name))} among them`)]);
  }

  // A day is made of everything done in it: tries, solved questions and lessons.
  const big = r.longDay;
  const usual = days.map((day) => r.days[day]).sort((a, b) => a - b)[(n - 1) >> 1];
  if (whole && big && big.count >= 8 && (n === 1 || big.count >= usual * 3)) {
    const k = figures(big.count);
    const did = `${who} ${r.lessons ? `practises ${k} times` : `makes ${k} tries`} in one day`;
    const on = `${dayName(big.on)}, a ${weekdayOf(big.on)}`;
    const next = dayAfter(big.on);
    tell(
      big.count / 15,
      [
        [...(r.days[next] ? [`${did}, is back the next`] : next < r.to ? [`${did}, takes the next day off`] : []), did],
        `That was ${on}, and ${n === 1 ? "all of it was coding practice" : `an ordinary day of coding practice had ${usual}`}.`,
      ],
      [k, `tries${r.lessons ? " and lessons" : ""} in one day`, ...(n > 1 ? [`On ${on}. An ordinary day had ${usual}.`] : []), `On ${on}.`]
    );
  }

  const { night, early } = r.clock;
  if (night >= 3)
    tell(
      night / 12,
      night >= 5 && night >= n * 0.4 && [[`${who} practises past 10 pm on ${night} nights, sleeps later`, `${who} practises past 10 pm on ${night} nights`], "That is when the coding questions come out."],
      [`${night}`, "nights after 10 pm", "Practice first, sleep second."]
    );
  if (early >= 3 && early <= n)
    tell(
      early / 8,
      early >= 5 && early >= n * 0.35 && [[`${who} practises before 9 am on ${early} days, by choice`, `${who} practises before 9 am on ${early} days`], "The coding questions come first, and the day comes after."],
      [`${early}`, "mornings before 9 am", "By choice, as far as this paper knows."]
    );

  const sundays = r.weekdays[6];
  const weekend = r.weekdays[5] + sundays;
  if (whole && weekend >= 7 && weekend >= n * 0.6)
    tell(weekend / 20, [
      [`${who} gives ${weekend} weekend days to practice`],
      weekend === n ? "Not one day of coding practice was on a weekday." : `Of ${n} days of coding practice, only ${n - weekend} ${n - weekend === 1 ? "was" : "were"} on a weekday.`,
    ]);
  if (sundays >= 5 && sundays >= n / 5) tell(sundays / 12, false, [`${sundays}`, "Sundays with practice", "Sunday is also known as the day of rest."]);
  if (["01-26", "08-15", "10-02"].every((day) => r.days[`${r.year}-${day}`])) tell(1.2, false, ["3", "national holidays", "26 January, 15 August and 2 October all had practice."]);

  const shared = r.squad?.friends[0]?.together ?? 0;
  if (shared >= 3 && shared <= n)
    tell(
      shared / 12,
      shared >= 10 && shared >= n / 4 && [[`${who} and a friend practise on the same ${shared} days`, `${who} and a friend share ${shared} days of practice`], "Both solved coding questions on those days, and both are in the same squad."],
      [`${shared}`, "days with a friend", "Two people, the same squad, the same days."]
    );

  if (r.lessons) {
    const reads = `${who} reads ${r.lessons} lessons`;
    const also = r.solved.total ? [`${reads}, finds time for questions`] : r.lessons >= done ? [`${reads}, questions to follow`] : [];
    tell(
      Math.max(r.lessons / 10, r.solved.total || r.lessons < 3 ? 0 : 1.1),
      r.lessons >= 3 && r.lessons * 2 > done && [[...also, reads], `Lessons explain the ideas behind coding questions, and these were read ${when}.`],
      [`${r.lessons}`, `lesson${s(r.lessons)} read`, "The theory behind the questions."]
    );
  }

  if (r.submissions >= 2) {
    const k = figures(r.submissions);
    tell(
      r.submissions / 300,
      r.submissions >= 200 && [[`${who} presses Submit ${k} times, button survives`, `${who} presses Submit ${k} times`], "Submit is the button that says if a coding answer is right, and this is how often it was asked."],
      [k, "tries on LeetCode", "Right and wrong answers both count."]
    );
  }

  const byMonth = MONTHS.map((name, i) => ({ name, days: days.filter((day) => parts(day)[1] === i + 1).length })).filter((month) => month.days);
  const [best, second] = [...byMonth].sort((a, b) => b.days - a.days);
  const month = whole && second && best.days > second.days && best;
  if (month && month.days >= 3) tell(month.days / 25, false, [`${month.days}`, `days in ${month.name}`, "No other month had as many."]);
  const joined = parts(r.from)[1];
  const months = parts(r.to)[1] - joined + 1;
  if (months >= 4 && byMonth.length === months) tell(months / 12, false, [`${months}`, "months with practice", months === 12 ? "Every month of the year." : `Every month since ${MONTHS[joined - 1]}.`]);

  tell(
    n / 50,
    (n > 7 || !whole) && [[whole ? `${n} times in ${r.year}, ${who} sat down to practise` : `${who} practises, and this paper has noticed`], `It was coding practice, ${month ? `and ${month.name} had the most of it, with ${sayDays(month.days)}` : when}.`],
    [`${n}`, `day${s(n)} of practice`, !whole ? `Counted since ${dayName(r.from)}.` : n <= 7 ? "Every one of them counts." : n > span(r.from, r.to) / 2 ? "More days with practice than days without." : `Put together, that is more than ${inWeeksOrMonths(n)}.`]
  );
  if (n <= 7 && whole)
    tell(0.9, [
      ["the front page", "page one"].map((page) => `${sayDays(n)} of practice put${n === 1 ? "s" : ""} ${who} on ${page}`),
      n === 1 ? `It was ${dayName(first)}, a ${weekdayOf(first)}, and all of it was coding practice.` : n <= 3 ? `The days were ${listed(days.map(dayName))}, and all of it was coding practice.` : `It was coding practice, ${when}.`,
    ]);
  // No LeetCode of theirs is known, and everything happened in the last weeks.
  if (r.leetcode === "none" && n <= 10 && span(first, r.to) <= 45) {
    const question = q?.story.kind === "first" && q.story.solvedOn === first && `It started with a coding question called ${q.title}.`;
    const lesson = r.lessons >= done && "It started with a lesson on the ideas behind coding questions.";
    tell(1, [[`${who} has begun`], (question && fits(question, 110) && question) || lesson || `The first day of coding practice was a ${weekdayOf(first)}, and there is more to follow.`]);
  }

  // Always true, so that even one day fills a page.
  const open = "It is open, and it is not going anywhere.";
  if (total) tell(0.35, false, [figures(total + 1), "the next question", open]);
  else if (r.leetcode === "none" && !r.solved.total) tell(0.35, false, ["1", "the first question", open]);
  tell(0.02, false, [`${parts(first)[2]} ${MONTHS[parts(first)[1] - 1].slice(0, 3)}`, whole ? "the first day" : "the first day on record", `It was a ${weekdayOf(first)}.${!whole ? "" : n === 1 ? " It is on record now." : " Every year needs one."}`]);
  tell(0.01, false, [`${n + 1}`, "the next day of practice", "It can be any day now."]);

  news.sort((a, b) => b.size - a.size);
  const headlineOf = (lead: Lead | false) => lead && lead[0].find((text) => fits(text, 60));
  const top = news.find(({ lead }) => headlineOf(lead))!;
  const headline = headlineOf(top.lead) as string;
  const under = (top.lead as Lead)[1];

  const told = numbersIn(headline);
  const isNew = (text: string) => !numbersIn(text).some((k) => told.includes(k));
  const stories: NewsWords["stories"] = [];
  for (const { story } of news) {
    if (!story || story === top.story || stories.length === 3) continue;
    const [number, head, ...texts] = story;
    const text = texts.find((t) => fits(t, 90) && isNew(t));
    if (text && fits(number, 7) && fits(head, 30) && isNew(number) && ![...numbersIn(under), ...stories.map((x) => x.number)].includes(number)) stories.push({ number, head, text });
  }
  // What is still to come reads best last.
  stories.sort((a, b) => Number(a.text === open) - Number(b.text === open));

  const issued = squadDayKeyFromMs(today.getTime());
  return { date: `${weekdayOf(issued)}, ${dayName(issued)} ${issued.slice(0, 4)}`, headline, under, stories, weeks, address };
}
