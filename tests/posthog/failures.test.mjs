/**
 * Which failed requests are reported, and in which words.
 * Run: node --no-warnings --test tests/posthog/failures.test.mjs
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { failureOf } from "../../lib/posthog/failures.ts";

const db = "https://db.example/rest/v1/";
const says = (code, message) => JSON.stringify({ code, message });

describe("a failed request", () => {
  it("says which table or function, and why", () => {
    assert.equal(failureOf("GET", `${db}profiles?id=eq.5&select=name`, 403, says("42501", "permission denied for table profiles")), "GET profiles failed: 403 42501 permission denied for table profiles");
    assert.equal(failureOf("POST", `${db}rpc/get_year`, 404, says("PGRST202", "Could not find the function")), "POST rpc/get_year failed: 404 PGRST202 Could not find the function");
    assert.equal(failureOf("POST", "/api/battles", 500, "<html>"), "POST /api/battles failed: 500");
  });
  it("leaves out what a person typed, and ids, codes and names in an address", () => {
    assert.equal(failureOf("POST", `${db}rpc/join`, 400, says("22P02", 'invalid input syntax: "ravi@example.com"')), "POST rpc/join failed: 400 22P02");
    assert.equal(failureOf("GET", "/api/squads/preview/KVN4XM4J?ref=ravi", 503, ""), "GET /api/squads/preview/:id failed: 503");
    assert.equal(failureOf("GET", "/api/battle-cards/5b1c7f00-1111-4222-8333-444455556666", 500, ""), "GET /api/battle-cards/:id failed: 500");
  });
  it("is nothing to report when it worked, was expected, or isn't ours", () => {
    assert.equal(failureOf("GET", `${db}profiles`, 200, ""), null);
    assert.equal(failureOf("GET", `${db}profiles`, 401, says("PGRST301", "JWT expired")), null);
    for (const code of ["54000", "P0001", "23505", "PGRST116"]) assert.equal(failureOf("POST", `${db}rpc/x`, 400, says(code, "said on purpose")), null);
    assert.equal(failureOf("POST", "https://db.example/auth/v1/token", 400, "wrong password"), null);
    assert.equal(failureOf("POST", "https://eu.i.posthog.com/e/", 500, ""), null);
  });
});
