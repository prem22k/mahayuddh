/**
 * Who can write what: squad posts come from members, names are changed through
 * the server, and a person sends at most 30 challenges a day
 * (20261230000001_squad_writes.sql).
 *
 * Signed-in people through the API, so policies, grants and triggers apply as
 * they do in the browser. Everyday saves call the app's own data functions.
 *
 * LOCAL DATABASE ONLY, and it makes throwaway people. Run:
 *   SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_SERVICE_ROLE_KEY=... SUPABASE_ANON_KEY=... \
 *   BASE_URL=http://localhost:3000 npm run test:integration:squad-writes
 */
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL: url = "", SUPABASE_SERVICE_ROLE_KEY: serviceKey, SUPABASE_ANON_KEY: anonKey, BASE_URL } = process.env;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("set SUPABASE_URL to the local stack");
if (!BASE_URL) throw new Error("set BASE_URL to the running app: names are changed through its API");
const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
const db = createClient(url, serviceKey, quiet);
const tag = `sw${Date.now().toString(36)}`;
const people = [];
const squads = [];

const { createApproach, setApproachVisibility } = await import("@/lib/data/approaches");
const { createNote, updateNoteContent } = await import("@/lib/data/notebook");
const { acceptStuckReply, createStuckRequest, replyToStuckRequest, setStuckRequestStatus } = await import("@/lib/data/stuck");
const { createSuggestion } = await import("@/lib/data/suggestions");

let pass = 0, fail = 0;
function check(label, cond, detail) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  if (!cond && detail !== undefined) console.log(`        got ${JSON.stringify(detail)}`);
  cond ? pass++ : fail++;
}
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const refused = (res) => res.error?.code === "42501";
const got = (res) => res.error?.code ?? res.data;
/** Run the app's data functions as this person. */
const as = (who, run) => { globalThis.__testSupabase = who.client; return run(); };
const outcome = (promise) => promise.then(() => "saved", (err) => err.message);

async function person(name) {
  const email = `${tag}-${name}@example.invalid`;
  const { user } = must(await db.auth.admin.createUser({ email, password: "probe-pw-123", email_confirm: true }));
  people.push(user.id);
  must(await db.from("profiles").upsert({ id: user.id, username: `${tag}${name}` }));
  const client = createClient(url, anonKey, quiet);
  const { session } = must(await client.auth.signInWithPassword({ email, password: "probe-pw-123" }));
  return { id: user.id, client, token: session.access_token };
}

async function squadOf(name, ...members) {
  const row = must(await db.from("squads").insert({ name: `${tag} ${name}`, created_by: members[0].id, invite_code: `${tag}${name}`.slice(-8).toUpperCase() }).select("id").single());
  squads.push(row.id);
  must(await db.from("squad_members").insert(members.map((m) => ({ squad_id: row.id, user_id: m.id }))));
  return row.id;
}

/** The five kinds of post: whose it is, what it needs, one edit, and how it looks with no squad. */
let n = 0;
const POSTS = {
  approaches: { by: "user_id", row: () => ({ problem_slug: "two-sum", core_idea: "first" }), edit: { core_idea: "second" }, alone: "private" },
  stuck_requests: { by: "user_id", row: () => ({ problem_slug: "two-sum", level: "nudge" }), edit: { level: "pattern" }, alone: "squad" },
  shared_resources: { by: "author_id", row: () => ({ title: "first", category: "Article", content: "text" }), edit: { title: "second" }, alone: "public" },
  notebook_notes: { by: "owner_id", row: () => ({ title: "first", body_md: "text" }), edit: { title: "second" }, alone: "private" },
};
const add = (who, table, squad_id, visibility = "squad") =>
  who.client.from(table).insert({ ...POSTS[table].row(), [POSTS[table].by]: who.id, visibility, squad_id }).select("*").maybeSingle();
const answer = (who, request_id) =>
  who.client.from("stuck_replies").insert({ request_id, author_id: who.id, level: "nudge", body_md: "try a map" }).select("*").maybeSingle();
const change = (who, table, id, patch) => who.client.from(table).update(patch).eq("id", id).select("*").maybeSingle();
const stored = async (table, id) => must(await db.from(table).select("*").eq("id", id).maybeSingle());

const challenge = (from, to) => ({ from_user: from.id, to_user: to.id, problem_slug: `${tag}-${n++}`, problem_title: "Two Sum", difficulty: "Easy" });

try {
  const [mate, gone, out] = [await person("mate"), await person("gone"), await person("out")];
  const squad = await squadOf("aa", mate, gone);

  // Written while they were a member. Then they leave, the way the app does it.
  const old = {};
  for (const table of Object.keys(POSTS)) old[table] = [must(await add(gone, table, squad)), must(await add(gone, table, squad))];
  const squadAsk = must(await add(mate, "stuck_requests", squad));
  const oldAnswer = await answer(gone, squadAsk.id);
  check("answers: a member can answer a squad request", oldAnswer.data?.request_id === squadAsk.id, got(oldAnswer));
  must(await gone.client.from("squad_members").delete().eq("squad_id", squad).eq("user_id", gone.id));

  for (const [table, { edit, alone }] of Object.entries(POSTS)) {
    const mine = await add(mate, table, squad);
    check(`${table}: a member can post to their squad`, mine.data?.squad_id === squad, got(mine));
    const mineEdited = await change(mate, table, mine.data.id, edit);
    check(`${table}: a member can edit that post`, !mineEdited.error && !!mineEdited.data, got(mineEdited));

    let res = await add(out, table, squad);
    check(`${table}: someone outside the squad cannot post to it`, refused(res), got(res));
    res = await add(out, table, squad, "public");
    check(`${table}: nor with a public post that names the squad`, refused(res), got(res));

    const own = await add(out, table, null, alone);
    check(`${table}: a post without a squad saves as before`, own.data?.squad_id === null, got(own));
    const ownEdited = await change(out, table, own.data.id, edit);
    check(`${table}: and can be edited`, !ownEdited.error && !!ownEdited.data, got(ownEdited));
    res = await change(out, table, own.data.id, { visibility: "squad", squad_id: squad });
    check(`${table}: and cannot be moved into a squad they are not in`, refused(res), got(res));

    const [first, second] = old[table];
    res = await add(gone, table, squad);
    check(`${table}: someone who left cannot add`, refused(res), got(res));
    if (res.data) must(await db.from(table).delete().eq("id", res.data.id));
    res = await change(gone, table, first.id, edit);
    const kept = await stored(table, first.id);
    check(`${table}: someone who left cannot edit an old post`, refused(res) && Object.keys(edit).every((k) => kept[k] === first[k]), got(res));
    must(await gone.client.from(table).delete().eq("id", first.id));
    check(`${table}: but can delete it`, (await stored(table, first.id)) === null);
    res = await change(gone, table, second.id, { visibility: alone, squad_id: null });
    check(`${table}: or take it out of the squad`, !res.error && (await stored(table, second.id)).squad_id === null, got(res));
  }

  // A note shared for editing stays editable by that person, squad or not.
  const shared = must(await add(mate, "notebook_notes", squad));
  must(await mate.client.from("note_shares").insert({ note_id: shared.id, shared_with: out.id, can_edit: true }));
  const byEditor = await change(out, "notebook_notes", shared.id, { body_md: "from an editor" });
  check("a person you gave edit access can still edit a squad note", byEditor.data?.body_md === "from an editor", got(byEditor));
  const movedByEditor = await change(out, "notebook_notes", shared.id, { squad_id: null });
  check("and cannot move it out of the squad", !!movedByEditor.error && (await stored("notebook_notes", shared.id)).squad_id === squad, got(movedByEditor));

  // An answer goes to a help request its writer can see.
  const openAsk = must(await add(mate, "stuck_requests", null, "public"));
  const openAnswer = await answer(out, openAsk.id);
  check("answers: anyone can answer a public request", openAnswer.data?.request_id === openAsk.id, got(openAnswer));
  const outside = await answer(out, squadAsk.id);
  check("answers: someone outside the squad cannot answer its request", refused(outside), got(outside));
  const slipped = await change(out, "stuck_replies", openAnswer.data.id, { request_id: squadAsk.id });
  check("answers: nor move an answer onto it", refused(slipped) && (await stored("stuck_replies", openAnswer.data.id)).request_id === openAsk.id, got(slipped));
  const late = await answer(gone, squadAsk.id);
  check("answers: nor can someone who left", refused(late), got(late));
  const told = await as(gone, () => replyToStuckRequest({ requestId: squadAsk.id, level: "nudge", bodyMd: "try a map" }));
  check("app: and it says why", told.error === "You are no longer in this squad, so you can't answer here.", told);
  must(await gone.client.from("stuck_replies").delete().eq("id", oldAnswer.data.id));
  check("answers: but they can delete an old one", (await stored("stuck_replies", oldAnswer.data.id)) === null);
  check("app: the asker accepts an answer", (await as(mate, () => acceptStuckReply(openAsk.id, openAnswer.data.id))) === true
    && (await stored("stuck_replies", openAnswer.data.id)).accepted === true);

  // The app's own saves, for someone in the squad.
  for (const p of [mate, out]) must(await db.from("stuck_requests").delete().eq("user_id", p.id));
  const writeUp = await as(mate, () => createApproach({ problemSlug: "two-sum", coreIdea: "use a map", visibility: "squad", squadId: squad }));
  check("app: a member's write-up is shared with the squad", writeUp.squad_id === squad, writeUp);
  check("app: it can go private and back", await as(mate, async () => {
    await setApproachVisibility(writeUp.id, "private", squad);
    await setApproachVisibility(writeUp.id, "squad", squad);
    return (await stored("approaches", writeUp.id)).squad_id === squad;
  }));
  const ask = await as(mate, () => createStuckRequest({ problemSlug: "two-sum", level: "nudge", squadId: squad }));
  check("app: a member can ask the squad for help", ask.request?.squad_id === squad, ask);
  check("app: and close the request", (await as(mate, () => outcome(setStuckRequestStatus(ask.request.id, "resolved")))) === "saved");
  const askAlone = await as(out, () => createStuckRequest({ problemSlug: "two-sum", level: "nudge" }));
  check("app: someone with no squad can still ask", askAlone.ok === true, askAlone);

  // The app's own saves, for someone who left.
  must(await db.from("squad_members").insert({ squad_id: squad, user_id: gone.id }));
  must(await db.from("stuck_requests").delete().eq("user_id", gone.id));
  const note = await as(gone, () => createNote({ title: "mine", bodyMd: "one", visibility: "squad", squadId: squad }));
  const oldAsk = await as(gone, () => createStuckRequest({ problemSlug: "two-sum", level: "nudge", squadId: squad }));
  must(await gone.client.from("squad_members").delete().eq("squad_id", squad).eq("user_id", gone.id));
  let said = await as(gone, () => outcome(updateNoteContent(note.id, "mine", "two")));
  check("app: editing an old squad note says what to do", said === "You are no longer in this squad. Choose Private or Public, then save.", said);
  said = await as(gone, () => outcome(updateNoteContent(note.id, "mine", "two", { visibility: "private", squadId: null })));
  const saved = await stored("notebook_notes", note.id);
  check("app: making it private saves the new text too", said === "saved" && saved.body_md === "two" && saved.squad_id === null && saved.visibility === "private", said);
  said = await as(gone, () => outcome(setStuckRequestStatus(oldAsk.request.id, "resolved")));
  check("app: closing an old squad request says what to do", said === "You are no longer in this squad. Delete the request instead.", said);

  // Names and pictures.
  let res = await mate.client.from("profiles").update({ username: `${tag}direct` }).eq("id", mate.id);
  check("a name is not changed from the browser", refused(res), got(res));
  res = await mate.client.from("profiles").update({ avatar_url: "https://assets.leetcode.com/a.png" }).eq("id", mate.id);
  check("nor is a picture", refused(res), got(res));
  const viaServer = await fetch(`${BASE_URL}/api/auth/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${mate.token}` },
    body: JSON.stringify({ username: `${tag}new` }),
  });
  const renamed = must(await db.from("profiles").select("username, avatar_url").eq("id", mate.id).single());
  check("the server changes the name", viaServer.status === 200 && renamed.username === `${tag}new` && renamed.avatar_url === null, [viaServer.status, renamed]);

  // Challenges. `gone` shares no squad with `mate` now: a challenge can go to anyone.
  const sent = async (who) => must(await db.from("suggestions").select("id").eq("from_user", who.id)).length;
  const send = () => as(mate, () => createSuggestion({ fromUser: mate.id, toUser: gone.id, problemSlug: `${tag}-${n++}`, problemTitle: "Two Sum", difficulty: "Easy" }));
  const one = await send();
  check("a challenge reaches someone outside your squad", one.ok === true, one);
  res = await mate.client.from("suggestions").insert(Array.from({ length: 29 }, () => challenge(mate, gone)));
  check("30 in a day all go", !res.error && (await sent(mate)) === 30, got(res));
  let next = await send();
  check("the 31st is refused, and the app can say why", next.reason === "limit" && (await sent(mate)) === 30, next);
  must(await mate.client.from("suggestions").delete().eq("from_user", mate.id));
  next = await send();
  check("deleting sent ones does not start the day again", next.reason === "limit", next);
  res = await out.client.from("suggestions").insert(Array.from({ length: 31 }, () => challenge(out, gone)));
  check("31 in one request are refused together", res.error?.code === "54000" && (await sent(out)) === 0, got(res));
  must(await db.from("notifications").insert(Array.from({ length: 30 }, (_, i) => ({ user_id: gone.id, actor_id: out.id, kind: "challenge", title: "Challenge reminder", dedupe_key: `challenge-reminder:${tag}:${i}` }))));
  res = await out.client.from("suggestions").insert(challenge(out, gone));
  check("reminders and other people's challenges do not count", !res.error, got(res));
  must(await db.from("notifications").update({ created_at: new Date(Date.now() - 25 * 3_600_000).toISOString() }).eq("actor_id", mate.id));
  next = await send();
  check("a day later they can send again", next.ok === true, next);
} catch (err) {
  console.error("probe error:", err.message);
  fail++;
} finally {
  for (const [table, { by }] of Object.entries(POSTS)) await db.from(table).delete().in(by, people);
  for (const id of squads) await db.from("squads").delete().eq("id", id);
  for (const id of people) {
    await db.from("profiles").delete().eq("id", id);
    await db.auth.admin.deleteUser(id);
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
