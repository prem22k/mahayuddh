import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CONNECT_SITES, atcoderSolves, codeFrom, codeforcesSolves, countedContests, gfgStats, hackerrankStats, hasCode, interviewbitStats, isConnectSite, listedQuestions,
  parseAtcoderUser, parseCode360User, parseCodechefUser, parseGfgUser, parseHackerearthUser, parseKaggleUser, parseTensortonicUser, readHandle, siteInfo, statsTotal,
  tensortonicStats, TENSORTONIC_PARTS,
} from "../../lib/siteAccounts.ts";

test("a username is read from what people paste", () => {
  for (const [site, typed, want] of [
    ["codeforces", "tourist", "tourist"],
    ["codeforces", "  @tourist ", "tourist"],
    ["codeforces", "https://codeforces.com/profile/tourist", "tourist"],
    ["codeforces", "http://www.codeforces.com/profile/some.one_1-2?x=1", "some.one_1-2"],
    ["codeforces", "m1.codeforces.com/profile/tourist/", "tourist"],
    ["atcoder", "https://atcoder.jp/users/chokudai?lang=en", "chokudai"],
    ["atcoder", "atcoder.jp/users/chokudai/history", "chokudai"],
    ["atcoder", "abc_123", "abc_123"],
    ["codechef", "https://www.codechef.com/users/asha_1", "asha_1"],
    ["hackerrank", "https://www.hackerrank.com/profile/asha-1?x=1", "asha-1"],
    ["hackerrank", "https://www.hackerrank.com/asha", "asha"],
    ["gfg", "https://www.geeksforgeeks.org/user/asha/", "asha"],
    ["gfg", "auth.geeksforgeeks.org/user/asha/practice", "asha"],
    ["code360", "https://www.naukri.com/code360/profile/asha", "asha"],
    ["interviewbit", "https://www.interviewbit.com/profile/asha/", "asha"],
    ["hackerearth", "https://www.hackerearth.com/@asha.k/", "asha.k"],
    ["hackerearth", "@asha", "asha"],
    ["kaggle", "https://www.kaggle.com/asha-k/competitions", "asha-k"],
    ["tensortonic", "https://www.tensortonic.com/profile/asha", "asha"],
  ]) assert.equal(readHandle(site, typed), want, typed);

  for (const [site, typed] of [
    ["codeforces", ""], ["codeforces", "ab"], ["codeforces", "a".repeat(25)], ["codeforces", "two words"], ["codeforces", "a;b&c=d"],
    ["codeforces", "https://atcoder.jp/users/chokudai"], ["codeforces", "https://evil.com/codeforces.com/profile/tourist"],
    ["codeforces", null], ["codeforces", ["tourist"]], ["codeforces", { toString: () => "tourist" }],
    ["atcoder", "a.b.c"], ["atcoder", "a-b-c"], ["atcoder", "../../etc"], ["atcoder", "a".repeat(17)],
    ["hackerearth", ".."], ["hackerearth", "https://www.hackerearth.com/practice/"], ["kaggle", "asha.k"], ["kaggle", "a".repeat(41)],
  ]) assert.equal(readHandle(site, typed), null, String(typed));
});

test("only the sites we can read can be connected", () => {
  assert.deepEqual(Object.keys(CONNECT_SITES), ["codeforces", "atcoder", "codechef", "hackerrank", "gfg", "code360", "interviewbit", "hackerearth", "kaggle", "tensortonic"]);
  for (const x of ["github", "leetcode", "constructor", "__proto__", "", null, 1]) assert.equal(isConnectSite(x), false, String(x));
});

test("a code is ten capital letters with none that look alike, and is found however it was saved", () => {
  const code = codeFrom(Uint8Array.from({ length: 32 }, (_, i) => i * 31));
  assert.match(code, /^MY[A-HJKMNP-Z]{8}$/);
  for (let i = 0; i < 256; i++) assert.match(codeFrom(new Uint8Array(8).fill(i)), /^MY[A-HJKMNP-Z]{8}$/);
  const [a, b] = [code.slice(0, 5), code.slice(5)];
  for (const saved of [[code], [code.toLowerCase()], [` ${a} ${b} `], ["Some University", `${code}, India`]]) assert.ok(hasCode(saved, code), saved.join());
  for (const saved of [[], [""], [a], [a, b], [code.slice(0, -1)]]) assert.equal(hasCode(saved, code), false, saved.join());
});

test("an AtCoder profile page gives the name, ratings and affiliation", () => {
  const page = (rows) => `<h3><a href="/users/some_one" class="username"><span class="user-green">some_one</span></a></h3><table>${rows}</table>`;
  const full = page(`
    <tr><th class="no-break">Birth Year</th><td>2003</td></tr>
    <tr><th class="no-break">Affiliation</th><td class="break-all">A &amp; B &#39;College&#39; MYABCDEFGH</td></tr>
    <tr><th class="no-break">Rating</th><td><span class='user-green'>812</span> <span class="bold small">(Provisional)</span></td></tr>
    <tr><th class="no-break">Highest Rating</th>
      <td><span class='user-green'>954</span> <span class="gray">&rsaquo;</span></td></tr>`);
  assert.deepEqual(parseAtcoderUser(full), { handle: "some_one", rating: 812, maxRating: 954, texts: ["A & B 'College' MYABCDEFGH"] });
  assert.deepEqual(parseAtcoderUser(page("")), { handle: "some_one", rating: null, maxRating: null, texts: [] });
  for (const html of ["", "<html>Just a moment...</html>", '<a href="/users/<script>" class="username">']) assert.equal(parseAtcoderUser(html), null);
});

const listed = listedQuestions(
  [["Two Rounds One Question", "1500/A", 900, []], ["Later Question", "1501/B", null, []], ["Same Name", "100/A", 1700, []]],
  [["Placing Marbles", "abc081/abc081_a", 10], ["Frog 1", "dp/dp_a", 500]]
);
const T = 1_700_000_000;
const cf = (contestId, index, more = {}) => ({
  verdict: "OK", creationTimeSeconds: T, author: { members: [{}] },
  ...more, problem: { contestId, index, name: "x", type: "PROGRAMMING", ...more.problem },
});

test("Codeforces: only a person's own accepted answers to real questions", () => {
  const none = [
    cf(4, "A", { verdict: "WRONG_ANSWER" }),
    cf(4, "A", { verdict: undefined }),
    cf(100_001, "A"),
    cf(undefined, "A"),
    cf(4, "A", { problem: { type: "QUESTION" } }),
    cf(4, "A", { problem: { tags: ["*special"] } }),
    cf(4, "A", { author: { members: [{}, {}] } }),
  ];
  assert.deepEqual(codeforcesSolves(none, listed), []);
  // A special round can have an ordinary question in it, and then it has a rating.
  assert.equal(codeforcesSolves([cf(158, "A", { problem: { tags: ["*special"], rating: 800 } })], listed).length, 1);
  assert.deepEqual(codeforcesSolves([cf(4, "A", { problem: { rating: 1200 } })], listed), [{ key: "codeforces-4-a", level: "Medium", at: new Date(T * 1000).toISOString() }]);
});

test("Codeforces: a question counts once, on the first day, with the level we list", () => {
  const twin = (contestId, index, seconds) => cf(contestId, index, { creationTimeSeconds: seconds, problem: { name: "Two Rounds One Question", rating: 3000 } });
  // The same question in the Div. 2 round next door, then again under its listed number.
  assert.deepEqual(codeforcesSolves([twin(1500, "A", T + 90), twin(1499, "C", T + 5), twin(1499, "C", T + 60)], listed), [
    { key: "codeforces-1500-a", level: "Easy", at: new Date((T + 5) * 1000).toISOString() },
  ]);
  // A different question that only shares its name, years apart.
  assert.equal(codeforcesSolves([cf(1400, "A", { problem: { name: "Same Name" } })], listed)[0].key, "codeforces-1400-a");
  // Not rated yet, whether we list it or not.
  assert.deepEqual(codeforcesSolves([cf(1501, "B"), cf(2222, "F1")], listed).map((s) => [s.key, s.level]), [["codeforces-1501-b", null], ["codeforces-2222-f1", null]]);
});

test("AtCoder: accepted answers in the contests we know, never the heuristic ones", () => {
  const ac = (problem_id, epoch_second = T, result = "AC") => ({ problem_id, epoch_second, result });
  const got = atcoderSolves(
    [ac("abc081_a", T + 9), ac("abc081_a", T), ac("abc081_a", T - 5, "WA"), ac("dp_a"), ac("abc400_b"), ac("abc400_f"), ac("arc200_a"), ac("abc401_a", T, "WJ"), ac("ahc001_a"), ac("future_contest_2022_a"), ac("abc400_a; drop")],
    listed
  );
  assert.deepEqual(got.map((s) => [s.key, s.level]), [["atcoder-abc081-a", "Easy"], ["atcoder-dp-a", "Medium"], ["atcoder-abc400-b", "Easy"], ["atcoder-abc400-f", null], ["atcoder-arc200-a", null]]);
  assert.equal(got[0].at, new Date(T * 1000).toISOString());
});

test("every question in our lists keeps its own key and level when a site reports it", () => {
  const json = (name) => JSON.parse(readFileSync(new URL(`../../content/practice/${name}.json`, import.meta.url), "utf8"));
  const [codeforces, atcoder] = [json("codeforces"), json("atcoder")];
  const real = listedQuestions(codeforces, atcoder);
  const solvedCf = codeforcesSolves(codeforces.map(([name, path]) => cf(parseInt(path, 10), path.split("/").pop(), { problem: { name } })), real);
  const solvedAc = atcoderSolves(atcoder.map(([, path]) => ({ problem_id: path.split("/").pop(), epoch_second: T, result: "AC" })), real);
  assert.equal(solvedCf.length + solvedAc.length, real.level.size);
  for (const s of [...solvedCf, ...solvedAc]) assert.equal(s.level, real.level.get(s.key), s.key);
  // The database refuses any other shape of key.
  for (const s of [...solvedCf, ...solvedAc]) assert.match(s.key, /^[a-z0-9-]{1,80}$/);
});

test("CodeChef: the numbers, contests and badges off a profile page", () => {
  const page = `<title>asha_1 | CodeChef User Profile for Asha &amp; Co | CodeChef</title><h1 class="h2-style">Asha &amp; Co MYABCDEFGH</h1>
    <h3>Total Problems Solved: 117</h3><div class='badge'> <div class='badge__image'> <img src='https://cdn.codechef.com/images/badges/contest/bronze.svg' alt='x'/> </div>
    <div> <p class='badge__title'>Contest Contender - Bronze Badge</p></div></div><img src='https://evil.test/x.svg'/> </div> <div> <p class='badge__title'>No</p>
    <script>var all_rating = [{"code":"A","rating":"1198","rank":"900","name":"Starters 1 [Rated]","end_date":"2025-04-30 22:00:06"},{"code":"B","rating":"1299","rank":"608","name":"Starters 2","end_date":"2025-05-07 22:00:06"}]; var x = [1];</script>`;
  const { profile, stats } = parseCodechefUser(page);
  assert.deepEqual([profile.handle, profile.rating, profile.maxRating, hasCode(profile.texts, "MYABCDEFGH")], ["asha_1", 1299, 1299, true]);
  assert.equal(statsTotal(stats), 117);
  assert.deepEqual(stats.contests.map((c) => [c.change, c.place, c.at]), [[null, 900, "2025-04-30T16:30:06.000Z"], [101, 608, "2025-05-07T16:30:06.000Z"]]);
  assert.deepEqual(stats.badges, [{ name: "Contest Contender, bronze", icon: "https://cdn.codechef.com/images/badges/contest/bronze.svg" }]);

  const bare = parseCodechefUser("<title>new | CodeChef User Profile for New | CodeChef</title> all_rating = [broken];");
  assert.deepEqual([bare.profile.rating, statsTotal(bare.stats), bare.stats.contests], [null, 0, []]);
  assert.equal(parseCodechefUser("<title>CodeChef - Learn and Practice Coding with Problems</title>"), null);
});

test("HackerRank: solves add up over its domains, and a badge needs a star", () => {
  const stats = hackerrankStats({ models: [{ badge_name: "Problem Solving", stars: 3, solved: 21 }, { badge_name: "Java", stars: 0, solved: 1 }, { badge_name: "Sql", stars: 2, solved: 20 }] });
  assert.equal(stats.unrated, 42);
  assert.deepEqual(stats.badges, [{ name: "Problem Solving", icon: null, stars: 3 }, { name: "SQL", icon: null, stars: 2 }]);
  assert.equal(hackerrankStats({ error: "Not Found" }), null);
});

test("GeeksforGeeks, Code360 and InterviewBit: each site's levels become ours", () => {
  const page = String.raw`{\"mentor\":{\"handle\":\"asha\",\"name\":\"MYABCDEFGH\"},\"username\":\"Asha\",\"isMentor\":false,\"articleCount\":{\"name\":\"Asha K\",\"total_problems_solved\":3}}`;
  assert.deepEqual(parseGfgUser(page), { handle: "Asha", rating: null, maxRating: null, texts: ["Asha K", "MYABCDEFGH"] });
  assert.deepEqual(parseGfgUser(page.replace(String.raw`MYABCDEFGH\"`, String.raw`Asha\",\"bio\":\"MYABCDEFGH\"`)).texts, ["Asha K", "Asha", "MYABCDEFGH"]);
  assert.equal(parseGfgUser("<title>undefined | GeeksforGeeks Profile</title>"), null);
  const levels = (s) => [s.easy, s.medium, s.hard, s.unrated];
  assert.deepEqual(levels(gfgStats({ status: "success", result: { School: { 9: {} }, Basic: { 1: {}, 2: {} }, Easy: { 3: {} }, Hard: { 4: {} } } })), [4, 0, 1, 0]);
  assert.equal(gfgStats({ status: "error" }), null);
  const count = (level, n) => ({ level, count: n });
  const c = parseCode360User({ data: { name: "Asha", dsa_domain_data: { problem_count_data: { difficulty_data: [count("Easy", 22), count("Moderate", 3), count("Hard", 1), count("Ninja", 2)] } } } }, "asha");
  assert.deepEqual([levels(c.stats), c.profile.texts], [[22, 3, 3, 0], ["Asha"]]);
  assert.equal(parseCode360User({ data: null }, "asha"), null);
  const about = parseCode360User({ data: { name: "Asha", about: "I like graphs and long walks, and I am learning Java this year. MYABCDEFGH\n" } }, "asha").profile.texts;
  assert.ok(hasCode(about, "MYABCDEFGH"));
  assert.equal(hasCode(parseCode360User({ data: { name: "Asha", about: null } }, "asha").profile.texts, "MYABCDEFGH"), false);
  const ib = (difficulty_level, solved_problems_count) => ({ difficulty_level, solved_problems_count });
  assert.deepEqual(levels(interviewbitStats({ difficulty_problems_solved: [ib("easy", 10), ib("medium", 1)] })), [10, 1, 0, 0]);
  assert.equal(interviewbitStats(null), null);
});

test("HackerEarth: the bio and the numbers come from two answers", () => {
  const user = { full_name: "Asha K", miniresume: "I like graphs. MYABCDEFGH", location: null };
  const full = parseHackerearthUser(user, { solutions_submitted: 90, problem_solved: 41, points: 700, contest_rating: 1310 }, "asha");
  assert.deepEqual([full.profile.handle, full.profile.rating, full.profile.maxRating, statsTotal(full.stats), full.stats.unrated], ["asha", 1310, null, 41, 41]);
  assert.ok(hasCode(full.profile.texts, "MYABCDEFGH"));
  const fresh = parseHackerearthUser({ full_name: "", miniresume: null }, { problem_solved: 0, contest_rating: 0 }, "asha");
  assert.deepEqual([fresh.profile.rating, fresh.profile.texts, statsTotal(fresh.stats)], [null, [], 0]);
  // Numbers that couldn't be read aren't noughts.
  for (const numbers of [null, {}]) assert.equal(parseHackerearthUser(user, numbers, "asha").stats, null);
  for (const broken of [null, {}, { detail: "Not found" }]) assert.equal(parseHackerearthUser(broken, null, "asha"), null);
});

test("Kaggle: medals and badges, and never a question", () => {
  const medals = (part, tier, gold, silver) => ({ tier, summaryType: `USER_ACHIEVEMENT_TYPE_${part}`, totalGoldMedals: gold, totalSilverMedals: silver });
  const picture = "https://www.googleapis.com/download/storage/v1/b/kaggle-user-content/a.png";
  const user = {
    userName: "asha-k", bio: "MYABCDEFGH", totalCompetitions: 7,
    achievementSummaries: [medals("COMPETITIONS", "MASTER", 2, 3), medals("NOTEBOOKS", "CONTRIBUTOR", undefined, 1), medals("DATASETS", "CONTRIBUTOR"), medals("SOMETHING_NEW", "EXPERT", 4)],
    badges: [{ badge: { name: "Python Coder", imageUrl: picture } }, { badge: { name: "Odd", imageUrl: "https://example.com/a.png" } }],
  };
  const { profile, stats } = parseKaggleUser(user);
  assert.deepEqual(profile, { handle: "asha-k", rating: null, maxRating: null, texts: ["MYABCDEFGH"] });
  assert.deepEqual(stats.badges, [
    { name: "competition medals, master", icon: null, count: 5 },
    { name: "notebook medal, contributor", icon: null, count: 1 },
    { name: "competitions", icon: null, count: 7 },
    { name: "Python Coder", icon: picture },
    { name: "Odd", icon: null },
  ]);
  assert.equal(statsTotal(stats), 0);
  assert.equal(siteInfo("kaggle").apart, true);
  assert.deepEqual(parseKaggleUser({ ...user, progressionOptOut: true }).stats.badges.map((b) => b.name), ["competitions", "Python Coder", "Odd"]);
  const fresh = parseKaggleUser({ userName: "new", bio: "" });
  assert.deepEqual([fresh.profile.texts, fresh.stats.badges], [[], []]);
  for (const broken of [null, {}, { error: { code: 404 } }]) assert.equal(parseKaggleUser(broken), null);
});

test("TensorTonic: every part or no total, and never among the coding questions", () => {
  const user = { status: "success", data: { id: "x1", username: "asha", bio: "MYABCDEFGH" } };
  assert.deepEqual(parseTensortonicUser(user), { id: "x1", profile: { handle: "asha", rating: null, maxRating: null, texts: ["MYABCDEFGH"] } });
  assert.deepEqual(parseTensortonicUser({ data: { ...user.data, bio: null } }).profile.texts, []);
  for (const broken of [null, {}, { status: "error", code: "NOT_FOUND" }]) assert.equal(parseTensortonicUser(broken), null);

  const parts = (...totals) => totals.map((total) => ({ data: { easy: total, medium: 0, hard: 0, total } }));
  const stats = tensortonicStats(parts(5, 0, 2));
  assert.deepEqual([stats.badges, statsTotal(stats)], [[{ name: "machine learning problems", icon: null, count: 7 }], 0]);
  assert.deepEqual(tensortonicStats(parts(...TENSORTONIC_PARTS.map(() => 0))).badges, []);
  for (const missing of [null, {}, { status: "error" }]) assert.equal(tensortonicStats([...parts(5), missing]), null);
  assert.equal(siteInfo("tensortonic").apart, true);
});

test("contests are counted only when every site that rated someone says which they were", () => {
  const site = (rating, contests) => ({ rating, stats: contests === null ? null : { contests: Array(contests).fill({}) } });
  assert.equal(countedContests([]), 0);
  assert.equal(countedContests([site(1299, 4), site(null, 0), site(null, null)]), 4);
  // HackerEarth gives a rating and no list.
  assert.equal(countedContests([site(1299, 4), site(1310, 0)]), null);
  assert.equal(countedContests([site(1310, null)]), null);
});
