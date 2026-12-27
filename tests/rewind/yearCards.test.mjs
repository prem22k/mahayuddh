/**
 * The scoreboard and the front page are pictures people share, so every number
 * has to be true, every line has to fit, and a cricket fan must find nothing
 * that doesn't add up.
 *
 * Run: npm run test:rewind
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { weeksOf } from "../../components/cover/year.ts";
import { solvedCount } from "../../lib/rewind.ts";
import { boardOf, newsOf } from "../../lib/yearCards.ts";
import { all, at, event, from, lc, NEW_YEARS_EVE, NOW, problems as named, randomFrom, weekdayOf, year } from "./_years.mjs";

const HOST = "mahayuddh.vercel.app/2026";
const LEVELS = ["Easy", "Medium", "Hard"];
const TOPICS = ["Array", "Tree", "Stack", "Greedy", "Math"];
/** 1,500 questions of each level, as "Hard-7". Every fifth one has the same topic. */
const problems = { ...named, ...Object.fromEntries(LEVELS.flatMap((level) => Array.from({ length: 1500 }, (_, i) => [`${level}-${i}`, { title: "Coin Change", level, topics: [TOPICS[i % 5]] }]))) };
for (let i = 0; i < 60; i++) {
  problems[`Tree-${i}`] = { title: "Path Sum", level: "Medium", topics: ["Tree"] };
  problems[`SQL-${i}`] = { title: "Big Orders", level: "Easy", topics: ["Database"] };
}
const clock = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:00`;
/** Different questions solved, so many of each kind, one a day in turn and then again, five minutes apart. */
const solves = (days, kinds, hour = 12) =>
  Object.entries(kinds)
    .flatMap(([kind, n]) => Array.from({ length: n }, (_, i) => `${kind}-${i}`))
    .map((slug, i) => event(slug, "solved", days[i % days.length], clock(hour * 60 + 5 * Math.floor(i / days.length))));
const ravi = (over) => year({ name: "Ravi Kumar", problems, ...over });
/** Practice here, from the day they joined. */
const here = (joined, days, kinds, over) => ravi({ joinedAt: at(joined, "09:00:00"), events: solves(days, kinds), ...over });
/** LeetCode's year of so many tries on each day, and the solves we hold. */
const linked = (days, tries, events = []) => lc(days, tries, { name: "Ravi Kumar", problems, events });
/** Every `step`th day of the year, between two days of it. */
const every = (step, first = "01-01", last = "12-26") => all.filter((d, i) => d >= first && d <= last && i % step === 0);

const board = (r) => boardOf(r, HOST);
const rows = (r) => Object.fromEntries(board(r).rows.map((row) => [row.label, row.value]));
const news = (r) => newsOf(r, weeksOf(r), new Date(NOW), HOST);
const headline = (r) => news(r).headline;
const said = (r) => {
  const { headline: top, under, stories } = news(r);
  return [top, under, ...stories.map((x) => `${x.number} ${x.head}: ${x.text}`)].join("\n");
};
const length = (text) => [...new Intl.Segmenter().segment(text)].length;

describe("a fair count of questions", () => {
  it("is a fifth of the tries or more, and lessons are not tries", () => {
    const known = (n) => solvedCount(linked(every(2).slice(0, 100), 1, solves(every(2).slice(60, 80), { Easy: n })));
    assert.deepEqual([known(20), known(19)], [20, 0]);
    assert.equal(solvedCount(here("11-01", ["11-02", "11-03", "11-05"], { Easy: 3 }, { lessonsReadAt: from("11-01", 20).map((d) => at(d)) })), 3);
    assert.equal(solvedCount(year()), 0);
  });

  it("needs our own record of half the year when LeetCode didn't answer", () => {
    const failed = (joined) => solvedCount(here(joined, ["12-01", "12-04"], { Easy: 9 }, { leetcode: "failed" }));
    assert.deepEqual([failed("06-30"), failed("07-01")], [9, 0]);
  });
});

describe("the scoreboard", () => {
  it("counts days of practice for someone whose solves we mostly don't know", () => {
    const r = linked(every(2).slice(0, 100), 10, solves(every(2).slice(80, 100), { Easy: 10, Medium: 6, Hard: 4 }));
    assert.deepEqual([r.submissions, r.solved.total], [1000, 20]);
    const b = board(r);
    assert.deepEqual([b.runs, b.counts], [100, "days of practice"]);
    assert.deepEqual(b.rows[0], { label: "Balls faced", plain: "tries on LeetCode", value: 1000 });
    assert.doesNotMatch(JSON.stringify(b), /Sixes|Fours|Singles|Runs against|Different shots|Days at the crease|question/);
  });

  it("counts questions when the solves are most of the tries", () => {
    const days = every(2).slice(0, 25);
    const b = board(linked(days, 1, solves(days.slice(0, 20), { Easy: 10, Medium: 7, Hard: 3 })));
    assert.deepEqual([b.runs, b.counts], [20, "questions solved"]);
    assert.deepEqual(b.rows[0], { label: "Runs against pace", plain: "hard questions solved", value: 3 });
    assert.doesNotMatch(JSON.stringify(b), /Balls faced|session/);
  });

  it("never counts days when LeetCode didn't answer", () => {
    const failed = (joined) => board(here(joined, from("12-01", 12), { Easy: 9, Hard: 3 }, { leetcode: "failed" }));
    assert.equal(failed("11-20"), null);
    const b = failed("03-01");
    assert.deepEqual([b.runs, b.counts], [12, "questions solved"]);
    assert.doesNotMatch(JSON.stringify(b), /days/);
    assert.equal(board(ravi({ leetcode: "failed", lessonsReadAt: [at("03-01")] })), null);
  });

  it("is there for one day or one question, and not for nothing", () => {
    assert.equal(board(year()), null);
    const one = board(here("12-26", ["12-26"], { Easy: 1 }));
    assert.deepEqual([one.runs, one.counts, one.rows.length], [1, "question solved", 2]);
    const read = board(ravi({ lessonsReadAt: [at("12-26")] }));
    assert.deepEqual([read.runs, read.counts], [1, "day of practice"]);
    assert.deepEqual(read.rows.map((x) => [x.label, x.plain]), [["Net sessions", "lesson read"], ["Off the mark", "first day of practice"]]);
  });

  it("adds up for a fan: sixes and fours fit in the runs, with some left for the rest", () => {
    const runs = (kinds) => Object.keys(rows(here("03-01", every(2, "03-01"), kinds)));
    assert.ok(runs({ Easy: 30, Hard: 5 }).includes("Sixes"));
    assert.ok(runs({ Easy: 29, Hard: 5 }).includes("Runs against pace"));
    // All 120 in fours, or one too few for it.
    const few = (kinds) => Object.keys(rows(here("03-01", every(9, "03-01"), kinds)));
    assert.ok(few({ Easy: 90, Medium: 30 }).includes("Fours"));
    assert.ok(few({ Easy: 89, Medium: 30 }).includes("Runs against spin"));
    assert.ok(few({ Easy: 95, Medium: 30, Hard: 1 }).includes("Fours"));
    assert.ok(few({ Easy: 94, Medium: 30, Hard: 1 }).includes("Runs against spin"));
  });

  it("puts what they would be proudest of first", () => {
    const nights = every(2, "04-01", "09-30");
    const owl = here("04-01", nights, {}, { events: solves(nights, { Easy: 60, Medium: 40, Hard: 4 }, 22) });
    assert.deepEqual(Object.entries(rows(owl)), [["Under lights", 92], ["Days at the crease", 92], ["Sixes", 4], ["Runs against spin", 40]]);
  });

  it("keeps a long name to 24 letters, counted as a reader does", () => {
    const shown = (name) => board(here("12-26", ["12-26"], { Easy: 1 }, { name })).name;
    assert.equal(shown("Venkatanarasimharaju Chinnaswamy"), "Venkatanarasimharaju Ch…");
    // 20 letters, though a computer counts 39.
    const telugu = "వెంకటనరసింహరాజు చిన్నస్వామి రెడ్డి గారు";
    assert.equal(shown(telugu), telugu);
  });
});

describe("the front page", () => {
  const says = (expected, r) => it(expected, () => assert.equal(headline(r), expected));
  /** Some weeks have none. */
  const spread = every(9, "03-01", "12-20");
  const weekends = all.filter((d) => weekdayOf(d) % 6 === 0);
  const evenings = every(3, "06-01", "12-20");
  const asha = { id: "s", name: "Hostel 4", friends: [{ name: "Asha", avatar: null, events: solves(evenings.slice(0, 46), { Easy: 46 }) }] };

  says("Ravi has begun", here("12-26", ["12-26"], { Easy: 1 }));
  says("Ravi has begun, and has not missed a day", here("12-15", from("12-15", 12), { Easy: 12 }));
  says("1 day of practice puts Ravi on the front page", here("05-01", ["05-01"], { Easy: 1 }));
  says("3 days of practice put Ravi on the front page", here("08-10", ["08-10", "08-11", "08-14"], { Medium: 3 }));
  says("Ravi solves the first question, asks for more", ravi({ events: [...["ladder", "orders", "Easy-1", "Easy-2"].map((slug, i) => event(slug, "failed", `05-0${i + 1}`)), event("Easy-3", "solved", "06-01")], lessonsReadAt: every(9, "07-01", "08-10").map((d) => at(d)) }));
  says("Ravi solves 1 question, a hard one", here("05-02", ["05-09"], { Hard: 1 }));
  says("Ravi solves 137, asks for more", here("03-01", spread, { Easy: 70, Medium: 62, Hard: 5 }));
  says("Ravi meets 272 questions, leaves with 272 answers", here("03-01", spread, { Easy: 140, Medium: 122, Hard: 10 }));
  says("Ravi solves 1,156 questions, paper counts twice", here("03-01", spread, { Easy: 600, Medium: 500, Hard: 56 }));
  says("Ravi picks the hard ones, solves 27", here("05-01", every(4, "05-01", "12-10"), { Easy: 4, Medium: 25, Hard: 27 }));
  says("Ravi asks databases 14 questions, gets 14 answers", here("08-01", every(9, "08-01", "12-10"), { SQL: 14 }));
  says("Ravi keeps going back to trees, solves 35", here("05-01", every(5, "05-01", "12-10"), { Tree: 30, Easy: 24 }));
  says("Ravi and a friend practise on the same 46 days", here("06-01", evenings, { Easy: 68 }, { squad: asha }));
  says("After 74 days away, Ravi returns and stays", linked([...every(3, "03-01", "05-09"), ...every(3, "07-21", "12-26")], 1));
  says("Word Ladder beats Ravi 4 times, then loses", ravi({ events: [...["06-09", "06-20", "07-18", "08-02"].map((d) => event("ladder", "failed", d)), event("ladder", "solved", "08-21")] }));
  says("Ravi practises 24 days in a row, rests on day 25", here("03-01", [...from("06-02", 24), "06-27", "07-09"], { Easy: 26 }));
  says("24 days in a row, and Ravi is still going", here("03-01", ["03-04", ...from("12-03", 24)], { Easy: 25 }));
  says("Ravi ends 2026 on 22 days in a row", here("09-01", ["09-05", ...from("12-10", 22)], { Easy: 23 }, { now: Date.parse("2027-01-04T10:00:00+05:30") }));
  says("Ravi practises 22 days in a row, rests on day 23", here("09-01", ["09-05", ...from("12-09", 22)], { Easy: 23 }, { now: Date.parse("2027-01-04T10:00:00+05:30") }));
  says("Ravi practises 360 days in a row, misses none", linked(all, 1));
  says("52 weeks, and Ravi did not miss one", linked(every(3), 1));
  says("Ravi makes 60 tries in one day, is back the next", linked({ ...Object.fromEntries(every(30).map((d) => [d, 2])), "09-14": 60, "09-15": 1 }));
  says("Ravi makes 60 tries in one day, takes the next day off", linked({ ...Object.fromEntries(every(30).map((d) => [d, 2])), "09-14": 60 }));
  says("Ravi practises past 10 pm on 54 nights, sleeps later", here("04-01", [], {}, { events: solves(every(4, "04-01").slice(0, 54), { Easy: 54 }, 22) }));
  says("Ravi practises before 9 am on 34 days, by choice", here("06-15", [], {}, { events: solves(every(5, "06-15").slice(0, 34), { Easy: 34 }, 6) }));
  says("Ravi gives 53 weekend days to practice", linked([...weekends.filter((_, i) => i % 8 < 6).slice(-53), "11-04"], 1));
  says("Ravi reads 6 lessons, questions to follow", here("12-01", [], {}, { lessonsReadAt: ["12-02", "12-03", "12-03", "12-09", "12-15", "12-16"].map((d) => at(d)) }));
  says("Ravi reads 14 lessons, finds time for questions", here("10-01", ["12-01", "12-09", "12-18"], { Easy: 3 }, { lessonsReadAt: every(5, "10-01", "12-20").slice(0, 14).map((d) => at(d)) }));
  says("Ravi presses Submit 1,043 times, button survives", linked({ ...Object.fromEntries(every(4, "02-01", "09-30").map((d) => [d, 17])), "10-05": 6 }));
  says("Ravi practises, and this paper has noticed", here("12-10", ["12-12", "12-15"], { Easy: 2 }, { leetcode: "failed" }));

  it("says no day was missed only while that is so", () => {
    const since = (n) => headline(here("12-10", from("12-10", n), { Easy: n }));
    assert.match(since(17), /has not missed a day$/);
    // Today can still come.
    assert.match(since(16), /has not missed a day$/);
    assert.doesNotMatch(since(15), /missed|misses|still/);
    assert.doesNotMatch(headline(here("12-09", from("12-10", 17), { Easy: 17 })), /missed|misses/);
  });

  it("says no week was missed only when none was, counted from 1 January or from Monday", () => {
    const none = /did not miss one|weeks without a miss/;
    const without = (a, b) => said(linked(all.filter((d) => d < a || d > b), 1));
    // Monday 1 June to Sunday 7 June, then 28 May to 3 June: the 22nd week of the year when it starts on 1 January.
    assert.doesNotMatch(without("06-01", "06-07"), none);
    assert.doesNotMatch(without("05-28", "06-03"), none);
    assert.match(without("06-02", "06-07"), none);
  });

  it("says someone returned and stayed only when they did", () => {
    const march = ["03-04", "03-06", "03-08", "03-10", "03-12"];
    const december = ["12-08", "12-10", "12-12", "12-14", "12-16"];
    const away = (...days) => Number(/^After (\d+) days away, Ravi returns and stays$/.exec(headline(linked(days.flat(), 1)))?.[1] ?? 0);
    assert.equal(away(march, december), 270);
    // Five days before the break and five after it.
    assert.deepEqual([away(march.slice(1), december), away(march, december.slice(1))], [0, 0]);
    // Thirty days or more, and it is the last such break that counts.
    const often = every(9, "04-14");
    assert.deepEqual([away(march, "04-12", often), away(march, "04-11", often)], [30, 0]);
    assert.equal(away(march, from("06-01", 5), december), 185);
    // The last practice is less than three weeks old.
    const autumn = ["11-28", "11-30", "12-02", "12-04"];
    assert.deepEqual([away(march, autumn, "12-06") > 0, away(march, autumn, "12-05") > 0], [true, false]);
  });

  it("tells the first question of someone new, when its name fits", () => {
    const first = (title, over) => news(here("12-20", ["12-20", "12-22"], { Easy: 2 }, { problems: { ...problems, "Easy-0": { title, level: "Easy", topics: ["Array"] } }, ...over })).under;
    assert.equal(first("Two Sum"), "It started with a coding question called Two Sum.");
    assert.equal(first("T".repeat(68)).length, 110);
    const plain = "The first day of coding practice was a Sunday, and there is more to follow.";
    assert.equal(first("T".repeat(69)), plain);
    // A lesson came before it.
    assert.equal(first("Two Sum", { joinedAt: at("12-19"), lessonsReadAt: [at("12-19")] }), plain.replace("Sunday", "Saturday"));
  });

  it("claims nothing from a missing day when LeetCode didn't answer", () => {
    const failed = { leetcode: "failed" };
    const gap = here("03-01", [...from("03-01", 9), ...from("07-01", 9), ...from("12-10", 9)], { Easy: 27 }, failed);
    assert.doesNotMatch(said(gap), /away|rests|day off|comeback|No other month|times in 2026|than days without|Put together/);
    assert.match(said(gap), /days in a row/);
    const oneBigDay = ravi({ ...failed, events: [...solves(["05-01"], { Medium: 20 }), ...solves(["04-04", "04-08", "04-13"], { Easy: 3 })] });
    assert.doesNotMatch(said(oneBigDay), /ordinary|day off|in one day/);
    assert.doesNotMatch(said(ravi({ ...failed, events: solves(weekends.slice(0, 30), { Easy: 30 }) })), /weekend days|weekday/);
  });

  it("uses the first name, never an initial", () => {
    const who = (name) => /^3 days of practice put (.+) on /.exec(headline(here("08-10", ["08-10", "08-11", "08-14"], { Medium: 3 }, { name })))?.[1];
    const names = { "Ravi Kumar": "Ravi", "K. Ravi Kumar": "Ravi", "K Ravi": "Ravi", "K.R. Ravi": "Ravi", "MS Ravi": "Ravi", "Md Irfan": "Irfan", A: "A", prem22k: "prem22k", "రవి కుమార్": "రవి", "  Asha  ": "Asha", "Jo Li": "Jo", Venkatanarasimharajugaru: "Venkatanarasimharaj…" };
    assert.deepEqual(Object.fromEntries(Object.keys(names).map((name) => [name, who(name)])), names);
  });

  it("has the day in India on it", () => {
    const r = here("12-26", ["12-26"], { Easy: 1 });
    const date = (iso) => newsOf(r, weeksOf(r), new Date(iso), HOST).date;
    assert.deepEqual([date("2026-12-26T12:00:00+05:30"), date("2026-12-31T18:29:59Z"), date("2026-12-31T18:30:00Z")], ["Saturday, 26 December 2026", "Thursday, 31 December 2026", "Friday, 1 January 2027"]);
  });

  it("is there for one day, and not for none", () => {
    assert.equal(news(year()), null);
    const read = (n) => news(ravi({ lessonsReadAt: Array.from({ length: n }, () => at("05-01")) })).under;
    assert.deepEqual([read(1), read(3)], ["It was 1 May, a Friday, and all of it was coding practice.", "Lessons explain the ideas behind coding questions, and these were read on 1 May."]);
    assert.equal(news(linked({ "05-01": 41 })).under, "That was 1 May, a Friday, and all of it was coding practice.");
    assert.equal(news(linked([...weekends.slice(0, 20), "11-04"], 1)).under, "Of 21 days of coding practice, only 1 was on a weekday.");
  });

  it("is a whole page, the biggest news first", () => {
    const r = here("03-01", spread, { Easy: 50, Medium: 80, Hard: 11 });
    assert.deepEqual(news(r), {
      date: "Saturday, 26 December 2026",
      headline: "Ravi solves 141, asks for more",
      under: "Every one was a coding question, and only 50 were easy.",
      stories: [
        { number: "11", head: "hard questions solved", text: "The first was Coin Change, on 5 March." },
        { number: "29", head: "questions on arrays", text: "Greedy came next, with 28." },
        { number: "10", head: "months with practice", text: "Every month since March." },
      ],
      weeks: weeksOf(r),
      address: HOST,
    });
  });

  it("writes thousands the Indian way", () => {
    const lakh = news(linked({ "03-01": 1, "03-09": 100_202, "03-20": 1 }));
    assert.match(lakh.headline, /1,00,202/);
    assert.ok(lakh.stories.every((x) => x.number.length <= 7));
    assert.match(said(linked({ ...Object.fromEntries(all.map((d) => [d, 7])) }, 7)), /2,520 tries on LeetCode/);
  });
});

describe("any year at all", () => {
  const random = randomFrom(5);
  const upTo = (n) => Math.floor(random() * (n + 1));
  const one = (list) => list[upTo(list.length - 1)];
  const names = ["Ravi Kumar", "A", "prem22k", "Venkatanarasimharaju", "Mohammed Abdul Wahab", "రవి కుమార్", "K. Ravi"];
  const titles = ["Coin Change", "Word Ladder", "3Sum", "Longest Substring Without Repeating Characters", "Minimum Number of Flips to Convert Binary Matrix to Zero Matrix"];
  const topics = [...TOPICS, "Database", "Probability and Statistics"];
  const catalogue = Object.fromEntries(topics.flatMap((topic) => LEVELS.flatMap((level) => Array.from({ length: 100 }, (_, i) => [`${topic}-${level}-${i}`, { title: titles[i % 5], level, topics: [topic] }]))));
  const person = () => {
    const kind = one(["linked", "linked", "all", "here", "here", "new", "learner", "weekend"]);
    const [start, often] = [kind === "new" ? 315 + upTo(43) : kind === "here" || kind === "learner" ? upTo(330) : 0, kind === "new" ? 0.2 + random() : random() ** 1.5];
    const gap = upTo(700);
    const days = all.filter((d, i) => i >= start && (random() < often || i === 359) && !(i > gap && i < gap + 45) && (often < 0.9 || i !== 200) && (kind !== "weekend" || weekdayOf(d) % 6 === 0 || random() < 0.05));
    if (!days.length) return null;
    const [hardest, easiest, luck, love, hour] = [random() ** 3, random() < 0.15 ? 0 : random(), random() < 0.1 ? 0.1 : 0.8, one(topics), one([6, 12, 18, 22])];
    const external = random() < 0.15 ? days.slice(0, 1 + upTo(60)).map((d, i) => ({ key: `cf-${i}`, difficulty: null, at: at(d, "13:00:00") })) : [];
    const mine = kind === "linked" ? days.slice(-1 - upTo(20)) : days;
    const events = (kind === "learner" && random() < 0.5 ? [] : mine).flatMap((d) =>
      Array.from({ length: 1 + upTo(2) }, (_, i) => {
        const level = random() < hardest ? "Hard" : random() < easiest ? "Easy" : "Medium";
        return { ...event(`${one([love, one(TOPICS)])}-${level}-${upTo(99)}`, random() < luck ? "solved" : "failed", d, clock(hour * 60 + 40 * i)), sec: random() < 0.1 ? 600 + upTo(6000) : null };
      })
    );
    const lessons = days.filter(() => random() < (kind === "learner" ? 0.8 : 0.05)).map((d) => at(d, "17:00:00"));
    const leetcode = random() < 0.05 ? "failed" : kind === "linked" || kind === "all" ? "yes" : one(["none", "none", "prove"]);
    const tries = days.map((d) => [String(Date.parse(`2026-${d}T00:00:00Z`) / 1000), random() < 0.01 ? 20 + upTo(60) : upTo(one([1, 3, 9])) + 1]);
    return year({
      name: one(names), problems: catalogue, joinedAt: at(all[start], "09:00:00"), now: random() < 0.1 ? NEW_YEARS_EVE + 86_400_000 : NOW,
      events, external, lessonsReadAt: lessons.length || events.length ? lessons : [at(days[0])],
      leetcode, calendar: leetcode === "yes" ? Object.fromEntries(tries) : null,
      squad: random() < 0.4 ? { id: "s", name: "Hostel 4", friends: [{ name: "Asha", avatar: null, events: events.filter(() => random() < 0.5) }] } : null,
    });
  };
  const people = Array.from({ length: 1500 }, person).filter(Boolean);

  it("has a board of two to four rows that fit, none of them too much for the runs", () => {
    const seen = new Set();
    for (const r of people) {
      const before = JSON.stringify(r);
      const b = board(r);
      assert.equal(JSON.stringify(r), before);
      const solved = solvedCount(r);
      if (!b) {
        assert.ok(!solved && (r.leetcode === "failed" || !r.present));
        continue;
      }
      assert.equal(b.runs, solved || r.present);
      assert.equal(b.counts, `${solved ? "question" : "day"}${b.runs === 1 ? "" : "s"} ${solved ? "solved" : "of practice"}`);
      assert.ok(length(b.name) <= 24);
      const values = Object.fromEntries(b.rows.map((x) => [x.label, x.value]));
      assert.ok(b.rows.length >= 2 && b.rows.length <= 4 && Object.keys(values).length === b.rows.length, JSON.stringify(b));
      for (const { label, plain, value } of b.rows) {
        seen.add(label);
        assert.ok(label.length <= 20 && plain.length <= 28, `${label}: ${plain}`);
        assert.ok(Number.isInteger(value) && value > 0 && value < 1e5);
        assert.equal(/^(first|try|day|lesson|\w+ question)\b/.test(plain), value === 1, `${value} ${plain}`);
        if (!solved) assert.doesNotMatch(label, /Sixes|Fours|Singles|Runs against|Different shots|Days at the crease/);
        // LeetCode's days are missing.
        if (r.leetcode === "failed") assert.doesNotMatch(label, /Longest stay|Second innings|Sunday matches|Days at the crease/);
        if (solved || !/^(Balls faced|Longest session|Net sessions)$/.test(label)) assert.ok(value <= b.runs, `${label} ${value} of ${b.runs}`);
      }
      if (values.Sixes) assert.ok(values.Sixes * 6 < b.runs);
      if (values.Fours) assert.ok(values.Fours * 4 + (values.Sixes ?? 0) * 6 <= b.runs);
      if (values["Longest session"] && values["Balls faced"] && !r.lessons) assert.ok(values["Longest session"] <= values["Balls faced"]);
    }
    // Every row had its turn, so the checks above mean something.
    assert.equal(seen.size, 17, [...seen].join(", "));
  });

  it("has a front page that fits, says each number once and stays polite", () => {
    const seen = new Set();
    // The days of a date are not numbers anyone would call a repeat.
    const numbers = (text) => text.replace(/\d+ (January|February|March|April|May|June|July|August|September|October|November|December)/g, "").match(/\d+(?:,\d+)*/g) ?? [];
    for (const r of people) {
      const n = news(r);
      const text = said(r);
      assert.ok(length(n.headline) <= 60, n.headline);
      assert.ok(length(n.under) <= 110, n.under);
      assert.match(n.under, /^[A-Z].*\.$/);
      assert.match(`${n.headline} ${n.under}`, /coding|SQL/i);
      assert.ok(n.stories.length === 2 || n.stories.length === 3, text);
      for (const { number, head, text: story } of n.stories) {
        assert.ok(length(number) <= 7 && length(head) <= 30 && length(story) <= 90, `${number} ${head}: ${story}`);
        assert.match(story, /^[^a-z].*\.$/);
        assert.ok(![number, ...numbers(story)].some((k) => numbers(n.headline).includes(k)), text);
      }
      assert.equal(new Set(n.stories.map((x) => x.number)).size, n.stories.length, text);
      assert.doesNotMatch(text, /[!—–]|\b(he|she|his|her|hers|him|undefined|null|NaN)\b|(?<![\d,])0\b/i);
      assert.doesNotMatch(text, /(?<![\d,])1 (coding |hard )?(questions|days|lessons|tries|times|were)\b|(?<![\d,])(?!1\b)[\d,]+ (coding |hard )?(question|day|lesson|try|was)\b/);
      seen.add(n.headline.replace(/\d[\d,]*/g, "#").replace(/^.* beats/, "Q beats").replace(/back to .*,/, "back to T,").replaceAll(/(Ravi|prem#k|Venkatanarasimharaju|Mohammed|రవి|\bA\b(?!f))/g, "R"));
    }
    assert.ok(seen.size >= 25, [...seen].join("\n"));
  });

  const key = (day, by) => new Date(Date.parse(day) + by * 86_400_000).toISOString().slice(0, 10);
  const daysOf = (r) => Object.keys(r.days).sort();
  const between = (a, b) => (Date.parse(b) - Date.parse(a)) / 86_400_000 - 1;
  const missing = (r, a, b) => Array.from({ length: between(a, b) + 2 }, (_, i) => key(a, i)).filter((day) => !r.days[day]);
  const lastBreak = (r) => {
    const days = daysOf(r);
    const at = days.findLastIndex((day, i) => i > 0 && between(days[i - 1], day) >= 30);
    return { away: between(days[at - 1], days[at]), since: days.length - at };
  };
  const monthOf = (day) => new Date(day).toLocaleString("en", { month: "long", timeZone: "UTC" });
  /** Days of practice in each month that had any, by its name. */
  const months = (r) => daysOf(r).map(monthOf).reduce((all, month) => ({ ...all, [month]: (all[month] ?? 0) + 1 }), {});

  /** What each number counts, by the words beside it on either card. */
  const COUNTED = [
    [/^first (question solved|day of practice)/, () => 1],
    [/^(coding )?questions? solved/, (r) => r.solved.total],
    [/^(easy|medium|hard) questions? solved/, (r, [, level]) => r.solved[level]],
    [/^SQL questions solved/, (r) => r.sql],
    [/^kinds of question/, (r) => new Set(r.topics.map((t) => (t.name === "Math" ? "Maths" : t.name))).size],
    [/^questions on /, (r) => r.topics[0].solved],
    [/^the next question/, (r) => r.solved.total + 1],
    [/^the first question/, (r) => (r.leetcode === "none" ? r.solved.total + 1 : "not known")],
    [/^days? of practice/, (r) => r.present],
    [/^the next day of practice/, (r) => r.present + 1],
    [/^the first day/, (r) => new Date(daysOf(r)[0]).toLocaleString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).replace("Sept", "Sep")],
    [/^days in a row/, (r) => r.longestRun.days],
    [/^days in (\w+)/, (r, [, month]) => months(r)[month]],
    [/^days since the comeback|^days after a/, (r) => lastBreak(r).since],
    [/^weeks without a miss/, (r) => weeksOf(r).filter(Boolean).length],
    [/^months with practice/, (r) => Object.keys(months(r)).length],
    [/^Sundays with practice/, (r) => daysOf(r).filter((day) => new Date(day).getUTCDay() === 0).length],
    [/^nights after 10 pm/, (r) => r.clock.night],
    [/^mornings before 9 am/, (r) => r.clock.early],
    [/^days with a (squad )?friend/, (r) => r.squad.friends[0].together],
    [/^lessons? read/, (r) => r.lessons],
    [/^(tries|try) on LeetCode/, (r) => r.submissions],
    [/^tries and lessons in one day|^tries in one day/, (r) => r.longDay.count],
    [/^(tries|try)$/, (r) => r.longDay.of - r.lessons],
    [/^tries at one question/, (r) => r.question.story.misses.length + 1],
    [/^on one question/, (r) => `${Math.round(r.question.story.sec / 60)} min`],
    [/^national holidays/, () => 3],
  ];
  /** Whether every solved question has a level: other sites don't always give one. */
  const levelled = (r) => r.solved.easy + r.solved.medium + r.solved.hard === r.solved.total;
  /** What has to be true for a sentence to be on the page. */
  const CLAIMED = [
    [/not missed a day|misses none/, (r) => !missing(r, r.from, r.soFar ? key(r.to, -1) : r.to).length],
    [/still going|has gone by without|ends 2026 on/, (r) => !missing(r, r.longestRun.from, r.soFar ? key(r.to, -1) : r.to).length],
    [/rests on|next day was a day off/, (r) => !r.days[key(r.longestRun.to, 1)] && r.longestRun.to < r.to],
    [/is back the next/, (r) => r.days[key(r.longDay.on, 1)]],
    [/takes the next day off/, (r) => !r.days[key(r.longDay.on, 1)] && r.longDay.on < key(r.to, -1)],
    [/After (\d+) days away|, after (\d+) days away/, (r, [, a, b]) => lastBreak(r).away === Number(a ?? b)],
    [/quietest (?:week )?had (\d+)/, (r, [, least]) => weeksOf(r).slice(1, -1).every((n, i) => n >= Number(least) || key("2026-01-01", 7 * (i + 1)) < r.from || key("2026-01-01", 7 * (i + 2)) > r.to)],
    [/No other month had|and (\w+) had the most of it/, (r, [, month]) => {
      const [[best, most], [, second]] = Object.entries(months(r)).sort(([, a], [, b]) => b - a);
      return most > second && best === (month ?? best);
    }],
    [/Every month since (\w+)/, (r, [, month]) => monthOf(r.from) === month && Object.keys(months(r)).length === Number(r.to.slice(5, 7)) - Number(r.from.slice(5, 7)) + 1],
    [/Every month of the year/, (r) => Object.keys(months(r)).length === 12],
    [/More days with practice/, (r) => r.present > missing(r, r.from, r.to).length],
    [/more than (\w+) (month|week)/, (r, [, k, unit]) => r.present > (["a", "two", "three", "four", "five", "six"].indexOf(k) + 1) * (unit === "week" ? 7 : 30.5)],
    [/About (?:half|one in every (\w+))/, (r, [, k]) => Math.abs(r.solved.total / r.solved.hard - (k ? ["three", "four", "five"].indexOf(k) + 3 : 2)) <= 0.5],
    [/Most of the/, (r) => r.solved.hard > r.solved.total / 2],
    [/none (of them|were) easy/, (r) => levelled(r) && r.solved.easy === 0],
    [/only (\d+) (?:was|were) easy/, (r, [, n]) => levelled(r) && r.solved.easy === Number(n) && r.solved.easy <= r.solved.total * 0.4],
    [/came next, with (\d+)/, (r, [, n]) => r.topics[1].solved === Number(n)],
    [/^(\d+) easy,? (?:and )?(\d+) medium/, (r, [, easy, medium]) => levelled(r) && r.solved.easy === Number(easy) && r.solved.medium === Number(medium)],
    [/only (\d+) (?:was|were) on a weekday/, (r, [, n]) => r.weekdays.slice(0, 5).reduce((a, b) => a + b) === Number(n)],
    [/ordinary day (?:of coding practice )?had (\d+)/, (r, [, n]) => [">", "<"].every((way) => Object.values(r.days).filter((k) => (way === ">" ? k > n : k < n)).length <= r.present / 2)],
    [/^It was (?!solved|coding).+, on \d/, (r) => r.solved.hard === 1],
    [/^The first was /, (r) => r.solved.hard > 1],
    [/has begun/, (r) => r.leetcode === "none"],
    [/It started with a lesson/, (r) => r.lessons && !r.solved.total],
  ];

  it("has only numbers and claims that are so", () => {
    const [counted, claimed] = [new Set(), new Set()];
    for (const r of people) {
      const [n, b] = [news(r), board(r)];
      const facts = [...n.stories.map((x) => [x.head, x.number]), ...(b ? [[b.counts, b.runs], ...b.rows.map((x) => [x.plain, x.value])] : [])];
      for (const [words, value] of facts) {
        const i = COUNTED.findIndex(([says]) => says.test(words));
        assert.ok(i >= 0, `what does "${words}" count?`);
        counted.add(i);
        const is = COUNTED[i][1](r, COUNTED[i][0].exec(words));
        assert.equal(String(value).replaceAll(",", ""), String(is), `${value} ${words}`);
      }
      for (const text of [n.headline, n.under, ...n.stories.map((x) => x.text)])
        CLAIMED.forEach(([says, so], i) => {
          const match = says.exec(text);
          if (match) assert.ok(so(r, match), `${text} (${JSON.stringify({ ...r, days: Object.keys(r.days).length })})`);
          if (match) claimed.add(i);
        });
      if (r.leetcode === "failed") assert.doesNotMatch(said(r), /away|rests|day off|No other month|had the most|times in 2026|days without|Put together|weekday|weekend days|ordinary day/);
    }
    const unseen = [...COUNTED.filter((_, i) => !counted.has(i)), ...CLAIMED.filter((_, i) => !claimed.has(i))].map(([says]) => String(says));
    assert.deepEqual(unseen, []);
  });
});

it("a phone without the stand-in font still gets its pictures", async () => {
  const { loadFace } = await import("../../components/cards/photo.ts");
  const asked = [];
  const was = globalThis.document;
  // As on Android: anything that names the stand-in fails as a whole.
  globalThis.document = { fonts: { load: (font) => (asked.push(font), /Fallback/.test(font) ? Promise.reject(new Error("NetworkError")) : Promise.resolve([{}])) } };
  try {
    assert.equal((await loadFace("700 72px", '"display", "display Fallback", "Literata", Georgia, serif')).length, 1);
    assert.deepEqual(asked, ['700 72px "display"']);
    assert.deepEqual(await loadFace("700 72px", '"display Fallback"'), [], "a font that fails must not stop the picture");
  } finally {
    globalThis.document = was;
  }
});
