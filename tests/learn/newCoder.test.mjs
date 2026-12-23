/** Who gets sent to the beginning by default. */
import { it } from "node:test";
import assert from "node:assert/strict";
import { newCoder } from "../../lib/newCoder.ts";

const nobody = { start: null, solvedAny: false, linkedLeetCode: false, lessonsRead: 0, finishedBasics: false };
const who = (signs) => newCoder({ ...nobody, ...signs });

it("asks when there is nothing to go on", () => {
  assert.equal(who({}), "unsure");
  assert.equal(who({ lessonsRead: 1 }), "unsure");
});

it("believes what people say over what we can guess", () => {
  assert.equal(who({ start: "zero", solvedAny: true }), "yes");
  assert.equal(who({ start: "coder", lessonsRead: 5 }), "no");
  assert.equal(who({ start: "solver" }), "no");
});

it("guesses from what they've done", () => {
  assert.equal(who({ lessonsRead: 2 }), "yes");
  assert.equal(who({ solvedAny: true, lessonsRead: 2 }), "no");
  assert.equal(who({ linkedLeetCode: true }), "no");
});

it("lets go once the basics are finished", () => {
  assert.equal(who({ start: "zero", lessonsRead: 27, finishedBasics: true }), "no");
});
