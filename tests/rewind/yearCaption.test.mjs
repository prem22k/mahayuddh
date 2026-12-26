/**
 * The words posted beside a shared card are the person's own, so they say "I"
 * and nothing that isn't on the card.
 *
 * Run: npm run test:rewind
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { boardCaption, bookCaption, inFirstPerson, newsCaption } from "../../lib/yearCaption.ts";

describe("a caption", () => {
  it("is written as the person who posts it", () => {
    assert.equal(bookCaption(2026, { title: "The Night Shift", why: "You practised after 10 pm on 5 nights." }), "My 2026 is called “The Night Shift”. I practised after 10 pm on 5 nights. What would yours be called?");
    assert.equal(inFirstPerson("You and one friend practised on the same 12 days."), "A friend and I practised on the same 12 days.");
    assert.equal(inFirstPerson("On most of your 9 days you made 14 tries or more."), "On most of my 9 days I made 14 tries or more.");
    assert.equal(inFirstPerson("Your book has its first 3 days in it."), "My book has its first 3 days in it.");
  });

  it("says what the card counts", () => {
    assert.equal(boardCaption(2026, { runs: 1204, counts: "questions solved" }), "1,204 not out: every question I solved in 2026 is a run. What's your score?");
    assert.equal(boardCaption(2026, { runs: 1, counts: "day of practice" }), "1 not out: every day I practised in 2026 is a run. What's your score?");
    assert.equal(newsCaption(2026, { headline: "Ravi solves 35, asks for more" }), "My 2026 made the front page: “Ravi solves 35, asks for more”. What would yours say?");
  });
});
