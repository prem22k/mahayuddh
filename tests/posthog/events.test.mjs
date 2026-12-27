/**
 * What the copy for PostHog may carry.
 * Run: node --no-warnings --test tests/posthog/events.test.mjs
 */
import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { copyToPostHog, SIGNED_IN_FROM } from "../../lib/posthog/events.ts";

const USER = "5b1c7b1e-0000-4000-8000-000000000001";
const at = "2027-01-05T10:00:00.000Z";
const row = (event, props = {}, user_id = USER) => ({ user_id, event, props, occurred_at: at });
const realFetch = globalThis.fetch;
const env = { ...process.env };
let sent;

beforeEach(() => {
  sent = [];
  globalThis.fetch = async (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return new Response("{}"); };
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN = "phc_test";
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://eu.i.posthog.com/";
  process.env.SUPABASE_SECRET_KEY = "a-secret";
});
afterEach(() => { globalThis.fetch = realFetch; process.env = { ...env }; });

describe("copyToPostHog", () => {
  it("sends one request, with a steady code in place of the account", async () => {
    await copyToPostHog([row("signup_completed"), row("primer_read", { primer_slug: "sliding-window" })], SIGNED_IN_FROM);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].url, "https://eu.i.posthog.com/batch/");
    const [a, b] = sent[0].body.batch;
    assert.equal(a.properties.distinct_id, b.properties.distinct_id);
    assert.equal(b.properties.primer_slug, "sliding-window");
    assert.equal(a.properties.$process_person_profile, false);
    assert.doesNotMatch(JSON.stringify(sent), new RegExp(USER));
  });

  it("leaves out ids, invite codes, usernames and addresses, and keeps only the kind of a shared thing", async () => {
    await copyToPostHog([
      row("invite_opened", { invite_code: "ABCD2345", referred: true, via: "battle:9f1c", artifact: "battle:9f1c" }),
      row("user_followed", { via_username: "someone" }),
      row("signup_completed", { via: "google", next: "/u/someone?ref=1", source: "cover:2026", squad_id: "s-1" }),
      row("sync_completed", { userId: USER }),
    ], SIGNED_IN_FROM);
    const text = JSON.stringify(sent[0].body.batch);
    for (const bad of ["ABCD2345", "9f1c", "someone", "2026\"", "s-1", USER]) assert.ok(!text.includes(bad), bad);
    assert.equal(sent[0].body.batch[0].properties.via, "battle");
    assert.equal(sent[0].body.batch[2].properties.source, "cover");
  });

  it("says which of our own posts a visit came from", async () => {
    await copyToPostHog([row("invite_opened", { via: "post:linkedin", artifact: "post:someone-9f1c" }, null)]);
    assert.equal(sent[0].body.batch[0].properties.via, "post:linkedin");
    assert.equal(sent[0].body.batch[0].properties.artifact, "post");
  });

  it("gives every visit before sign-in a new number", async () => {
    await copyToPostHog([row("front_page_seen", { app: "Instagram" }, null), row("front_page_seen", {}, null)]);
    const [a, b] = sent[0].body.batch;
    assert.notEqual(a.properties.distinct_id, b.properties.distinct_id);
    assert.equal(a.properties.app, "Instagram");
  });

  it("holds signed-in events back until the day the privacy page names", async () => {
    await copyToPostHog([row("battle_started"), row("signup_seen", {}, null)], SIGNED_IN_FROM - 1);
    assert.deepEqual(sent[0].body.batch.map((e) => e.event), ["signup_seen"]);
    await copyToPostHog([row("battle_started")], SIGNED_IN_FROM - 1);
    assert.equal(sent.length, 1);
  });

  it("does nothing without its settings, and never throws", async () => {
    globalThis.fetch = async () => { throw new Error("down"); };
    await copyToPostHog([row("battle_started")], SIGNED_IN_FROM);
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    globalThis.fetch = async () => assert.fail("must not be called");
    await copyToPostHog([row("battle_started")], SIGNED_IN_FROM);
  });
});
