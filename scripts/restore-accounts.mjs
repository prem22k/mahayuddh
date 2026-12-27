#!/usr/bin/env node
/**
 * Makes sign-in accounts again from the backup's account list (docs/RESTORE.md):
 *
 *   gzip -dc mahayuddh-accounts-<stamp>.csv.gz | node scripts/restore-accounts.mjs
 *
 * Same ids, so restored profiles belong to the same people. Accounts that are
 * already there are left alone, so it can run twice. No emails are sent.
 */
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to the target project's.");
  process.exit(1);
}
const { admin } = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } }).auth;

let csv = "";
for await (const chunk of process.stdin) csv += chunk;
const [header, ...rows] = csv.trim().split(/\r?\n/);
if (header !== "id,email") {
  console.error(`Expected the header "id,email".`);
  process.exit(1);
}

let made = 0;
let there = 0;
let failed = 0;
for (const row of rows) {
  // Postgres quotes an email only when it holds a comma or a quote.
  const id = row.slice(0, 36);
  const email = row.slice(37).replace(/^"(.*)"$/, "$1").replace(/""/g, '"');
  const { data } = await admin.getUserById(id);
  if (data?.user) {
    there++;
    continue;
  }
  const { error } = await admin.createUser({ id, email, email_confirm: true });
  if (error) {
    failed++;
    console.error(`${id}: ${error.message}`);
  } else made++;
}
console.log(`${made} made, ${there} already there, ${failed} failed.`);
process.exit(failed ? 1 : 0);
