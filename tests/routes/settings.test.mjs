/**
 * Settings moved from /profile to /settings. Links to the old address are in
 * chats, bookmarks and old notifications, so every one of them must still open
 * the right tab, and nothing in the app may add new ones.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { settingsTab } from "../../lib/settingsTabs.ts";
import { GET as authCallback } from "../../app/auth/callback/route.ts";

const tabOf = (address) => {
  const { search, hash } = new URL(address, "https://m.test/profile");
  return settingsTab(search, hash);
};

it("opens the tab an address names", () => {
  const opens = {
    "?tab=you": "you", "#overview": "you", "#squads": "you",
    "?tab=practice": "practice", "#practice": "practice", "#leetcode": "practice", "#sites": "practice",
    "?tab=notifications": "notifications", "#notifications": "notifications",
    "?tab=privacy": "privacy", "#privacy": "privacy",
    "?tab=account": "account", "#account": "account", "?delete=1": "account", "?linked=github": "account", "?link_error=taken": "account",
    // The tab that is open is in the address, and wins over where the link first pointed.
    "?tab=privacy#leetcode": "privacy",
  };
  for (const [address, tab] of Object.entries(opens)) assert.equal(tabOf(address), tab, address);
});

it("leaves every other address on the profile", () => {
  for (const address of ["", "?ref=x", "?tab=nope", "#", "#year", "#constructor"]) assert.equal(tabOf(address), null, address);
});

it("brings a failed connect back to the account tab, also for a page opened before the move", async () => {
  for (const from of ["/settings", "/profile"]) {
    const next = encodeURIComponent(`${from}?linked=github`);
    const res = await authCallback(new Request(`https://m.test/auth/callback?error=access_denied&next=${next}`));
    assert.equal(res.headers.get("location"), "https://m.test/settings?link_error=cancelled", from);
  }
});

it("has no link left to the old address", () => {
  const files = ["app", "components", "lib", "content", "hooks"].flatMap((dir) =>
    readdirSync(dir, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`)
  );
  assert.deepEqual(files.filter((f) => /["'`]\/profile[?#]/.test(readFileSync(f, "utf8"))), []);
});
