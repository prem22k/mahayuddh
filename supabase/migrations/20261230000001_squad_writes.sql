-- Squad posts are written by members, names go through the server, and a person
-- sends at most 30 challenges a day.
--
-- No row is changed or deleted, and the file can be run twice.

-- ── 1. A post names a squad only while its author is in that squad ──────────
-- Write-ups, lessons, help requests, shared resources and notes, on insert and
-- on update. The restrictive policies add membership on top of the own-row
-- policies, as 20261117000000 does for feed events. A post without a squad
-- follows the own-row policies alone. Someone who left the squad can delete
-- their old post or take it out of the squad.

drop policy if exists "Squad approaches come from members" on public.approaches;
create policy "Squad approaches come from members" on public.approaches
  as restrictive for insert
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = approaches.squad_id and m.user_id = (select auth.uid())));

drop policy if exists "Squad approaches stay with members" on public.approaches;
create policy "Squad approaches stay with members" on public.approaches
  as restrictive for update
  using (true)
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = approaches.squad_id and m.user_id = (select auth.uid())));

drop policy if exists "Squad primers come from members" on public.primers;
create policy "Squad primers come from members" on public.primers
  as restrictive for insert
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = primers.squad_id and m.user_id = (select auth.uid())));

drop policy if exists "Squad primers stay with members" on public.primers;
create policy "Squad primers stay with members" on public.primers
  as restrictive for update
  using (true)
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = primers.squad_id and m.user_id = (select auth.uid())));

drop policy if exists "Squad stuck requests come from members" on public.stuck_requests;
create policy "Squad stuck requests come from members" on public.stuck_requests
  as restrictive for insert
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = stuck_requests.squad_id and m.user_id = (select auth.uid())));

drop policy if exists "Squad stuck requests stay with members" on public.stuck_requests;
create policy "Squad stuck requests stay with members" on public.stuck_requests
  as restrictive for update
  using (true)
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = stuck_requests.squad_id and m.user_id = (select auth.uid())));

drop policy if exists "Squad resources come from members" on public.shared_resources;
create policy "Squad resources come from members" on public.shared_resources
  as restrictive for insert
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = shared_resources.squad_id and m.user_id = (select auth.uid())));

drop policy if exists "Squad resources stay with members" on public.shared_resources;
create policy "Squad resources stay with members" on public.shared_resources
  as restrictive for update
  using (true)
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = shared_resources.squad_id and m.user_id = (select auth.uid())));

-- Deleting a row needs read access to it. Authors read their own resources, as
-- they do in the other four tables, so they can delete one after leaving.
drop policy if exists "Authors see own shared resources" on public.shared_resources;
create policy "Authors see own shared resources" on public.shared_resources
  for select using ((select auth.uid()) = author_id);

drop policy if exists "Squad notes come from members" on public.notebook_notes;
create policy "Squad notes come from members" on public.notebook_notes
  as restrictive for insert
  with check (squad_id is null or exists (
    select 1 from public.squad_members m
    where m.squad_id = notebook_notes.squad_id and m.user_id = (select auth.uid())));

-- A person the owner gave edit access may be outside the squad and still edits
-- the text; guard_note_owner_fields keeps the squad and sharing with the owner.
drop policy if exists "Squad notes stay with members" on public.notebook_notes;
create policy "Squad notes stay with members" on public.notebook_notes
  as restrictive for update
  using (true)
  with check (squad_id is null or (select auth.uid()) <> owner_id or exists (
    select 1 from public.squad_members m
    where m.squad_id = notebook_notes.squad_id and m.user_id = (select auth.uid())));

-- An answer goes to a help request its writer can see. The subquery runs under
-- the read policy of stuck_requests, so a public request is open to everyone
-- and a squad request to its members. The asker still accepts any answer.
drop policy if exists "Stuck replies go to requests you can see" on public.stuck_replies;
create policy "Stuck replies go to requests you can see" on public.stuck_replies
  as restrictive for insert
  with check (exists (select 1 from public.stuck_requests r where r.id = stuck_replies.request_id));

drop policy if exists "Stuck replies stay on requests you can see" on public.stuck_replies;
create policy "Stuck replies stay on requests you can see" on public.stuck_replies
  as restrictive for update
  using (true)
  with check (exists (select 1 from public.stuck_requests r where r.id = stuck_replies.request_id));

-- ── 2. Names and pictures are changed through the server ────────────────────
-- /api/auth/profile checks a new name and saves it with the service role, and
-- the LeetCode sync does the same for the picture. The update policy stays for
-- the columns a browser may still change.
revoke update (username, avatar_url) on public.profiles from authenticated;

-- ── 3. A person sends at most 30 challenges a day ───────────────────────────
-- Anyone can be challenged, from the leaderboard, search or a profile. A squad
-- holds 30 people, so one challenge to every squad mate fits in a day.
--
-- What is counted is the notice each challenge gives its receiver
-- (notify_challenge_received), because the sender cannot remove it. The check
-- runs once per request, after those notices are written. auth.uid() is empty
-- for the service role, so the limit is for people only.
create or replace function public.limit_challenges()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.notifications
      where actor_id = (select auth.uid())
        and kind = 'challenge' and dedupe_key like 'challenge:%'
        and created_at > now() - interval '1 day') > 30 then
    raise exception 'Daily limit reached' using errcode = '54000';
  end if;
  return null;
end $$;

revoke all on function public.limit_challenges() from public, anon, authenticated;

drop trigger if exists limit_challenges on public.suggestions;
create trigger limit_challenges after insert on public.suggestions
  for each statement execute function public.limit_challenges();
