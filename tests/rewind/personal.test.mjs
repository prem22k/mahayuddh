/**
 * Two people with the same kind of year should not get the same picture, and
 * the other words must stay as true, and as short, as the first ones.
 *
 * Run: npm run test:rewind
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { coverOf, lookOf } from "../../components/cover/year.ts";
import { jobsFor } from "../../components/rewind/jobs.ts";
import { headlineFor, pickFor, titleFor } from "../../lib/personal.ts";
import { titleOf, yearTitles } from "../../lib/yearTitle.ts";
import { at, event, from, year } from "./_years.mjs";

const people = Array.from({ length: 400 }, (_, i) => ({ name: `${["Asha", "Ravi", "K. Meera", "Zoya", "రవి"][i % 5]} ${i.toString(36)}`, year: 2026 }));
const wordsFor = (say) => new Set(people.map(say));
const numbers = (text) => (text.match(/\d+(?:,\d+)*/g) ?? []).sort();

describe("what is picked for a person", () => {
  it("is the same every time, and uses all there is about equally", () => {
    const list = ["a", "b", "c", "d"];
    const counts = Object.fromEntries(list.map((x) => [x, 0]));
    for (const p of people) {
      assert.equal(pickFor(p, "cloth", list), pickFor({ ...p }, "cloth", list));
      counts[pickFor(p, "cloth", list)]++;
    }
    for (const x of list) assert.ok(counts[x] > 60 && counts[x] < 140, `${x}: ${counts[x]}`);
  });

  it("gives beginners with the same few days different covers and names", () => {
    const first = people.map((p) => year({ name: p.name, joinedAt: at("12-20"), events: from("12-20", 3).map((d, i) => event(`q${i}`, "solved", d)) }));
    const seen = new Set(first.map((r) => {
      const title = titleOf(r);
      const { cloth, foil } = lookOf(coverOf(r, title));
      return `${title.title} in ${cloth} and ${foil}`;
    }));
    assert.ok(first.every((r) => yearTitles(r)[0].title === "Chapter One"));
    assert.ok(seen.size >= 50, `${seen.size} kinds`);
  });

  it("keeps the proof and the mark of the year it renames", () => {
    const r = year({ name: "Zoya", joinedAt: at("12-20"), events: [event("q", "solved", "12-20")] });
    const [{ title: _, ...plain }] = yearTitles(r);
    const { title: __, ...mine } = titleOf(r);
    assert.deepEqual(mine, plain);
    assert.equal(titleOf(year()), undefined);
  });

  it("only uses names that fit the cover", () => {
    for (const title of ["Chapter One", "The Night Shift", "Before Breakfast", "Weekends Only", "The Weekend Edition", "Closed on Sundays", "Until It Worked", "Third Time Lucky", "The Hard Way", "Even on Holidays", "One Very Long Day", "All or Nothing", "The January Plan", "A Strong Start", "That Summer", "That Monsoon", "Better Late", "The Comeback", "Side by Side", "Theory First", "The Long Run", "Drop by Drop", "Whenever I Could", "Almost Every Day", "SQL and Other Stories"]) {
      const all = wordsFor((p) => titleFor(p, title));
      assert.ok(all.size > 1, title);
      for (const t of all) assert.match(t, /^[A-Z][A-Za-z '-]{0,27}$/);
    }
    assert.deepEqual([...wordsFor((p) => titleFor(p, "Thirty-Five Days"))], ["Thirty-Five Days"]);
  });

  it("says a headline in other words, with the same person and numbers, in 60 letters", () => {
    for (const headline of [
      "Ravi solves 1,156, asks for more", "Ravi solves the first question, asks for more", "1 day of practice puts Ravi on the front page", "3 days of practice put Ravi on page one",
      "Ravi has begun", "Ravi has begun, and has not missed a day", "Ravi picks the hard ones, solves 27", "41 times in 2026, Ravi sat down to practise", "24 days in a row, and Ravi is still going",
      "Ravi practises past 10 pm on 54 nights, sleeps later", "Ravi practises before 9 am on 34 days, by choice", "Ravi reads 6 lessons, questions to follow", "Ravi presses Submit 1,043 times, button survives",
    ]) {
      const all = wordsFor((p) => headlineFor(p, headline));
      assert.ok(all.size > 1, headline);
      for (const h of all) {
        assert.ok(h.length <= 60, h);
        assert.ok(h.includes("Ravi") && !h.includes("$"), h);
        assert.deepEqual(numbers(h), numbers(headline), h);
      }
    }
    // Too long in any other words, and one with none.
    const long = "Venkatanarasimharaj… solves 1,156, asks for more";
    for (const h of wordsFor((p) => headlineFor(p, long))) assert.ok(h.length <= 60, h);
    assert.equal(headlineFor(people[0], "52 weeks, and Ravi did not miss one"), "52 weeks, and Ravi did not miss one");
  });

  it("lists jobs that fit a phone, with their own numbers and no two lists alike", () => {
    const lists = new Set();
    for (const p of people) {
      const jobs = jobsFor(year({ name: p.name, events: from("12-20", 3).map((d, i) => event(`q${i}`, "solved", d)) }));
      assert.equal(jobs.length, 6);
      for (const job of jobs) assert.ok(job.length <= 30 && !/undefined|NaN/.test(job), job);
      assert.match(jobs[0], /3 days/);
      lists.add(jobs.join());
    }
    assert.ok(lists.size > 300, `${lists.size}`);
  });
});
