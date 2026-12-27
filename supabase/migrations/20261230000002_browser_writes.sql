-- Browsers read and write only what the app needs them to.
--
-- Goes after 20261230000001_squad_writes.sql, in the same release.
-- No row is changed or deleted, and the file can be run twice.
--
-- On suggestions, problem_events, feed_events, stuck_requests, stuck_replies,
-- approaches and shared_resources the browser now has a list of columns it may
-- write. A new column on those tables needs its own grant.

-- ── 1. Practice history is for you and the squads you can see ───────────────
-- The subquery runs under the read policy of squad_members, so it lists your
-- squad mates and the members of public squads.
-- shortcut: it checks every membership row, about 23 ms at 5,000 of them; use an
-- owner-run function that lists only your squads when that shows. The second policy keeps the
-- "solved" box on a public write-up: its author's events on that one question.
drop policy if exists "Problem events publicly readable" on public.problem_events;
drop policy if exists "Problem events readable by you and visible squads" on public.problem_events;
create policy "Problem events readable by you and visible squads" on public.problem_events
  for select to authenticated
  using ((select auth.uid()) = user_id or user_id in (select m.user_id from public.squad_members m));

drop policy if exists "Problem events readable beside a public approach" on public.problem_events;
create policy "Problem events readable beside a public approach" on public.problem_events
  for select to authenticated
  using (exists (
    select 1 from public.approaches a
    where a.user_id = problem_events.user_id
      and a.problem_slug = problem_events.problem_slug
      and a.visibility = 'public'));

drop policy if exists "Allow public read access for user_problem_status" on public.user_problem_status;
drop policy if exists "Statuses readable by you and visible squads" on public.user_problem_status;
create policy "Statuses readable by you and visible squads" on public.user_problem_status
  for select to authenticated
  using ((select auth.uid()) = user_id or user_id in (select m.user_id from public.squad_members m));

-- Three older ways to the same numbers for any person. The app stopped using
-- them when the points board and profile_record() replaced them.
revoke select on public.teacher_stats from authenticated;
revoke execute on function public.leaderboard(text, text, text, text, boolean, uuid, integer, integer) from authenticated;
revoke execute on function public.squad_leaderboard(text, integer, integer) from authenticated;

-- Why someone practises, who invited them and when their LeetCode session was
-- read. Only the server reads these. The squad_referrals policy needs
-- joined_via_referral, and browsers do not read that table either.
revoke select (objective, invited_by, joined_via_referral, streak_updated_at, leetcode_session_synced_at)
  on public.profiles from authenticated;

-- ── 2. Tables the browser never writes ──────────────────────────────────────
-- Lessons, new profiles, usage events, push addresses and invite links are
-- written by our server, which checks them first. Discussions go through
-- create_discussion() and create_discussion_reply(), which hold their limits.
revoke insert, update on public.primers from authenticated;
revoke insert on public.profiles from authenticated;
revoke all on public.analytics_events, public.push_subscriptions, public.squad_referrals from authenticated;
revoke insert, update on public.discussions, public.discussion_replies from authenticated;

-- The app has no button for these, and any one member could wipe the squad's
-- goals and seasons, or repeat a recap to notify everyone again.
revoke delete on public.squad_goals, public.squad_seasons, public.squad_recaps from authenticated;

-- ── 3. Columns only the server fills ────────────────────────────────────────
-- Times, counters, "accepted" and "completed" cannot be sent with a new row.
revoke insert, update on public.suggestions from authenticated;
grant insert (from_user, to_user, problem_slug, problem_title, difficulty, status, message, note,
              sender_time_sec, beat_time, deadline_at, parent_id, spoiler) on public.suggestions to authenticated;
grant update (status, accepted_at, completed_at) on public.suggestions to authenticated;

revoke insert on public.problem_events from authenticated;
grant insert (user_id, problem_slug, kind, battle_id, duration_sec, metadata) on public.problem_events to authenticated;

revoke insert, update on public.feed_events from authenticated;
grant insert (user_id, event_type, squad_id, problem_title, problem_slug, difficulty, object_type, object_id, metadata)
  on public.feed_events to authenticated;

revoke insert on public.stuck_requests from authenticated;
grant insert (user_id, problem_slug, battle_id, level, visibility, squad_id) on public.stuck_requests to authenticated;

revoke insert, update on public.stuck_replies from authenticated;
grant insert (request_id, author_id, level, body_md) on public.stuck_replies to authenticated;
grant update (accepted) on public.stuck_replies to authenticated;

revoke insert, update on public.approaches from authenticated;
grant insert (user_id, problem_slug, pattern, core_idea, complexity_time, complexity_space, key_detail, edge_cases,
              mistakes, code, related_slugs, visibility, squad_id, fork_of) on public.approaches to authenticated;
grant update (pattern, core_idea, complexity_time, complexity_space, key_detail, edge_cases,
              mistakes, code, related_slugs, visibility, squad_id, updated_at) on public.approaches to authenticated;

revoke insert, update on public.shared_resources from authenticated;
grant insert (title, category, content, external_url, author_id, visibility, squad_id, fork_of) on public.shared_resources to authenticated;
grant update (title, category, content, external_url, visibility, squad_id) on public.shared_resources to authenticated;

-- actor_id and kind feed the daily challenge limit of squad_writes: with them
-- writable, anyone could use up another person's limit.
revoke insert, update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ── 4. Challenges ───────────────────────────────────────────────────────────
-- A new one is open, and a finished one stays as it ended.
alter policy "Users can insert suggestions" on public.suggestions
  with check ((select auth.uid()) = from_user and status = 'pending');
alter policy "Users can manage own suggestions" on public.suggestions
  using (((select auth.uid()) = from_user or (select auth.uid()) = to_user) and status = 'pending');

-- A block, in either direction, stops challenges and their reminders.
create or replace function public.refuse_blocked_challenge()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from public.user_blocks
    where (blocker_id = new.to_user and blocked_id = new.from_user)
       or (blocker_id = new.from_user and blocked_id = new.to_user)) then
    raise exception 'This challenge cannot be sent' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.refuse_blocked_challenge() from public, anon, authenticated;

drop trigger if exists refuse_blocked_challenge on public.suggestions;
create trigger refuse_blocked_challenge before insert or update of reminded_at on public.suggestions
  for each row execute function public.refuse_blocked_challenge();

-- As in squad_writes, plus the lock: requests sent at the same moment did not
-- see each other's challenges, so together they went past the limit.
create or replace function public.limit_challenges()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('limit_challenges:' || (select auth.uid())::text, 0));
  if (select count(*) from public.notifications
      where actor_id = (select auth.uid())
        and kind = 'challenge' and dedupe_key like 'challenge:%'
        and created_at > now() - interval '1 day') > 30 then
    raise exception 'Daily limit reached' using errcode = '54000';
  end if;
  return null;
end $$;
revoke all on function public.limit_challenges() from public, anon, authenticated;

-- ── 5. "Checked with LeetCode" is said by our server only ───────────────────
-- The feed shows the badge for any of three values under any of three names;
-- this used to refuse only some of the pairs ("evidence": "verified" passed).
create or replace function public.guard_client_evidence_label()
returns trigger language plpgsql set search_path = public as $$
declare
  k text;
begin
  if current_user not in ('anon', 'authenticated') or not exists (
       select 1 from unnest(array['source', 'evidence', 'verified']) as name
       where new.metadata->>name in ('true', 'leetcode', 'verified')) then
    return new;
  end if;

  -- Sharing a solve LeetCode confirmed in one of your own battles. On its own
  -- line, because problem_events has no object_type to read.
  if tg_table_name = 'feed_events' then
    if exists (
       select 1 from public.battles b
       where b.user_id = new.user_id and b.evidence = 'leetcode'
         and (b.id::text = case when new.object_type = 'battle' then lower(new.object_id) end
              or (lower(b.problem_slug) = lower(new.problem_slug) and b.started_at > now() - interval '1 day'))) then
      return new;
    end if;
  end if;

  foreach k in array array['source', 'evidence', 'verified'] loop
    if new.metadata ? k and (k <> 'source' or new.metadata->>k in ('true', 'leetcode', 'verified')) then
      new.metadata := jsonb_set(new.metadata, array[k],
        case k when 'source' then '"self"' when 'evidence' then '"none"' else 'false' end::jsonb);
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.guard_client_evidence_label() from public, anon, authenticated;

-- ── 6. Squads ───────────────────────────────────────────────────────────────
-- Whoever made a squad manages it while they are in it, not after they left.
alter policy "Squad creator can update" on public.squads
  using ((select auth.uid()) = created_by and exists (
    select 1 from public.squad_members m where m.squad_id = squads.id and m.user_id = (select auth.uid())));
alter policy "Squad creator can delete" on public.squads
  using ((select auth.uid()) = created_by and exists (
    select 1 from public.squad_members m where m.squad_id = squads.id and m.user_id = (select auth.uid())));
alter policy "Members can leave, creator can remove" on public.squad_members
  using ((select auth.uid()) = user_id or exists (
    select 1 from public.squads s
    join public.squad_members me on me.squad_id = s.id and me.user_id = (select auth.uid())
    where s.id = squad_members.squad_id and s.created_by = (select auth.uid())));

create or replace function public.set_squad_visibility(p_squad uuid, p_visibility text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if p_visibility not in ('private', 'public') then
    raise exception 'Visibility is private or public.';
  end if;
  if not exists (
       select 1 from public.squad_members m join public.squads s on s.id = m.squad_id
       where m.squad_id = p_squad and m.user_id = auth.uid()
         and (m.role = 'admin' or s.created_by = auth.uid())) then
    raise exception 'Only a squad admin can change who sees the squad.';
  end if;
  update public.squads set visibility = p_visibility where id = p_squad;
  return p_visibility;
end $$;
revoke all on function public.set_squad_visibility(uuid, text) from public, anon;
grant execute on function public.set_squad_visibility(uuid, text) to authenticated;

-- A recap is of this week (Monday to Sunday in India) and carries its writer's
-- name. Each new one notifies the whole squad.
alter policy "Squad members create recaps" on public.squad_recaps
  with check (
    generated_by = (select auth.uid())
    and week_start = date_trunc('week', now() at time zone 'Asia/Kolkata')::date
    and week_end = week_start + 6
    and exists (select 1 from public.squad_members m
                where m.squad_id = squad_recaps.squad_id and m.user_id = (select auth.uid())));

-- A reply goes to a discussion its writer can read, as the read policy has it.
create or replace function public.create_discussion_reply(p_discussion_id uuid, p_body_md text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  recent int;
  new_id uuid;
begin
  if me is null then
    raise exception 'Log in to reply.';
  end if;

  if not exists (
    select 1 from public.discussions d
    where d.id = p_discussion_id and d.deleted_at is null
      and (d.visibility = 'global' or d.author_id = me or exists (
        select 1 from public.squad_members m where m.squad_id = d.squad_id and m.user_id = me))
  ) then
    raise exception 'That discussion is gone.';
  end if;

  select count(*) into recent
  from public.discussion_replies r
  where r.author_id = me and r.deleted_at is null
    and r.created_at > now() - interval '10 minutes';
  if recent >= public.reply_rate_limit() then
    raise exception 'Slow down a little.';
  end if;

  insert into public.discussion_replies (discussion_id, author_id, body_md)
  values (p_discussion_id, me, p_body_md)
  returning id into new_id;

  return new_id;
end $$;
revoke all on function public.create_discussion_reply(uuid, text) from public, anon;
grant execute on function public.create_discussion_reply(uuid, text) to authenticated;

-- ── 7. One person cannot fill the database ──────────────────────────────────
-- The free plan stops accepting writes at 500 MB. A person writes at most
-- 10 MB a day through the browser, all tables together, counted as text plus
-- 200 bytes a row for the row itself and its indexes. auth.uid() is empty for
-- the server, so syncs and imports are not counted.
create table if not exists public.daily_writes (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  day date not null,
  bytes bigint not null
);
alter table public.daily_writes enable row level security;
revoke all on public.daily_writes from public, anon, authenticated;

create or replace function public.limit_daily_writes()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_bytes bigint;
begin
  if auth.uid() is null then
    return null;
  end if;
  select sum(octet_length(n::text) + 200) into v_bytes from new_rows n;
  if v_bytes is null then
    return null;
  end if;
  insert into public.daily_writes as d (user_id, day, bytes) values (auth.uid(), current_date, v_bytes)
  on conflict (user_id) do update
    set bytes = excluded.bytes + case when d.day = excluded.day then d.bytes else 0 end, day = excluded.day
  returning bytes into v_bytes;
  if v_bytes > 10 * 1024 * 1024 then
    raise exception 'Daily limit reached' using errcode = '54000';
  end if;
  return null;
end $$;
revoke all on function public.limit_daily_writes() from public, anon, authenticated;

-- Posts other people see in their lists: 50 a day each, like external_solves.
-- Arguments: the author's column, the limit.
create or replace function public.limit_daily_posts()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  n int;
begin
  if auth.uid() is null then
    return null;
  end if;
  execute format('select count(*) from public.%I where %I = $1 and created_at > now() - interval ''1 day''',
                 tg_table_name, tg_argv[0]) into n using auth.uid();
  if n > tg_argv[1]::int then
    raise exception 'Daily limit reached' using errcode = '54000';
  end if;
  return null;
end $$;
revoke all on function public.limit_daily_posts() from public, anon, authenticated;

do $$
declare
  t text;
begin
  foreach t in array array[
    'approaches', 'custom_lists', 'daily_battles', 'discussion_replies', 'discussions', 'external_solves',
    'feature_triage', 'feed_events', 'feed_reports', 'follows', 'list_problems', 'note_shares', 'notebook_notes',
    'primer_progress', 'problem_events', 'recommendation_log', 'review_queue', 'shared_resources', 'squad_goals',
    'squad_recaps', 'squad_seasons', 'stuck_replies', 'stuck_requests', 'suggestions', 'user_blocks',
    'user_problem_status'
  ] loop
    execute format('drop trigger if exists limit_daily_writes_insert on public.%I', t);
    execute format('create trigger limit_daily_writes_insert after insert on public.%I
                    referencing new table as new_rows for each statement execute function public.limit_daily_writes()', t);
    execute format('drop trigger if exists limit_daily_writes_update on public.%I', t);
    execute format('create trigger limit_daily_writes_update after update on public.%I
                    referencing new table as new_rows for each statement execute function public.limit_daily_writes()', t);
  end loop;
end $$;

-- Triggers run in name order: limit_daily_writes locks the person's row first, so
-- posts sent at the same moment are counted one after the other.
drop trigger if exists limit_posts on public.feed_events;
create trigger limit_posts after insert on public.feed_events
  for each statement execute function public.limit_daily_posts('user_id', '50');
drop trigger if exists limit_posts on public.stuck_replies;
create trigger limit_posts after insert on public.stuck_replies
  for each statement execute function public.limit_daily_posts('author_id', '50');
drop trigger if exists limit_posts on public.shared_resources;
create trigger limit_posts after insert on public.shared_resources
  for each statement execute function public.limit_daily_posts('author_id', '50');
drop trigger if exists limit_posts on public.approaches;
create trigger limit_posts after insert on public.approaches
  for each statement execute function public.limit_daily_posts('user_id', '50');

-- ── 8. A squad holds 30 people ──────────────────────────────────────────────
-- The join route counts first, but people joining at the same moment did not
-- see each other. The lock makes them wait for one another.
create or replace function public.refuse_full_squad()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('squad_members:' || new.squad_id::text, 0));
  if (select count(*) from public.squad_members where squad_id = new.squad_id) >= 30 then
    raise exception 'This squad is full' using errcode = '54000';
  end if;
  return new;
end $$;
revoke all on function public.refuse_full_squad() from public, anon, authenticated;

drop trigger if exists refuse_full_squad on public.squad_members;
create trigger refuse_full_squad before insert on public.squad_members
  for each row execute function public.refuse_full_squad();

-- ── 9. Every AI call that reached the model counts towards the hour ─────────
-- An answer thrown away afterwards still cost a call: it carries the time the
-- model took. lib/ai/gate.ts counts a person's calls the same way.
create or replace function public.ai_calls_remaining(p_squad uuid)
returns integer language sql stable security definer set search_path = public as $$
  select greatest(0, 30 - count(*)::int)
  from public.ai_calls
  where squad_id = p_squad
    and created_at > now() - interval '1 hour'
    and (latency_ms is not null or outcome not in ('refused', 'disabled', 'no_provider', 'rate_limited'));
$$;
revoke all on function public.ai_calls_remaining(uuid) from public, anon, authenticated;
