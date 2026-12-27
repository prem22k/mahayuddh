-- What people keep to themselves is readable by themselves only.
--
-- Run it after the app that reads through 20261231000002_privacy_prepare.sql is
-- live, and give open pages time to reload. No row is deleted. It can be run twice.
--
-- A new column on profiles, feed_events or discussions is not readable by
-- browsers until the migration that adds it grants select on it.

-- ── 1. Help requests carry a name ───────────────────────────────────────────
-- An old "anon" request, if there is one, becomes visible to its author only.
update public.stuck_requests set visibility = 'squad', squad_id = null where visibility = 'anon';
alter table public.stuck_requests drop constraint if exists stuck_requests_visibility_check;
alter table public.stuck_requests add constraint stuck_requests_visibility_check check (visibility in ('squad', 'public'));

-- ── 2. Your LeetCode name, ranks and squad ──────────────────────────────────
-- Your own page reads these through my_profile(). What you choose to show others
-- comes from profile_record().
revoke select (leetcode_username, leetcode_verified_at, active_squad_id, contest_rating, global_rank,
               contest_attended, contest_global_rank, contest_top_percentage, last_synced_at,
               onboarded_at, tour_completed_at)
  on public.profiles from authenticated;

create or replace function public.get_challenge(p_id uuid)
returns jsonb
language sql stable security definer set search_path to 'public'
as $$
  select to_jsonb(s)
      || jsonb_build_object(
           'from_profile', (select jsonb_build_object('id', p.id, 'username', p.username, 'avatar_url', p.avatar_url)
                            from public.profiles p where p.id = s.from_user),
           'to_profile', (select jsonb_build_object('id', p.id, 'username', p.username, 'avatar_url', p.avatar_url)
                          from public.profiles p where p.id = s.to_user))
  from public.suggestions s
  where s.id = p_id
$$;
revoke all on function public.get_challenge(uuid) from public, anon, authenticated;
grant execute on function public.get_challenge(uuid) to authenticated, service_role;

-- While your sites are hidden, a picture filed under your LeetCode name is not
-- used; the one before it stays.
create or replace function public.keep_picture_nameless()
returns trigger
language plpgsql set search_path to 'public'
as $$
declare
  named constant text := '^https://(assets\.)?leetcode\.com/users/(?!avatars/|images/)[^/]+/';
begin
  if 'sites' = any(new.hidden_parts) and new.avatar_url ~* named then
    new.avatar_url := case when tg_op = 'UPDATE' and old.avatar_url !~* named then old.avatar_url end;
  end if;
  return new;
end $$;
revoke all on function public.keep_picture_nameless() from public, anon, authenticated;

drop trigger if exists keep_picture_nameless on public.profiles;
create trigger keep_picture_nameless before insert or update of avatar_url, hidden_parts on public.profiles
  for each row execute function public.keep_picture_nameless();
-- Runs the trigger on the pictures already saved.
update public.profiles set avatar_url = avatar_url where avatar_url ~* '^https://(assets\.)?leetcode\.com/users/';

-- ── 3. Your own question lists ──────────────────────────────────────────────
-- Someone with the link opens a list through list_by_link().
drop policy if exists "Allow public read access for lists" on public.custom_lists;
drop policy if exists "Lists readable when ready-made or yours" on public.custom_lists;
create policy "Lists readable when ready-made or yours" on public.custom_lists
  for select to authenticated
  using (is_curated or (select auth.uid()) = created_by);

-- The subquery runs under the policy above.
drop policy if exists "list_problems_public_read" on public.list_problems;
drop policy if exists "Questions readable with their list" on public.list_problems;
create policy "Questions readable with their list" on public.list_problems
  for select to authenticated
  using (list_id in (select l.id from public.custom_lists l));

-- ── 4. Which squad a post came from ─────────────────────────────────────────
-- A post for everyone also shows in its author's squad, so the row keeps the
-- squad. Members read it through squad_feed_since() and squad_discussions().
revoke select on public.feed_events, public.discussions from authenticated;
grant select (id, user_id, event_type, problem_title, problem_slug, difficulty, metadata, created_at, object_type, object_id)
  on public.feed_events to authenticated;
grant select (id, author_id, problem_slug, pattern_tags, body_md, visibility, deleted_at, created_at)
  on public.discussions to authenticated;

-- As it was, except that only the squad's own tab says which squad a post is from.
create or replace function public.get_ranked_feed(p_scope text, p_squad_id uuid DEFAULT NULL::uuid, p_viewer uuid DEFAULT NULL::uuid, p_limit integer DEFAULT 30)
 RETURNS TABLE(id uuid, user_id uuid, event_type text, problem_title text, problem_slug text, difficulty text, squad_id uuid, object_type text, object_id text, metadata jsonb, created_at timestamp with time zone, usefulness numeric, score numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with viewer as (
    select (select auth.uid()) as id
  ),
  scoped as (
    select fe.*
    from public.feed_events fe, viewer v
    where fe.event_type <> 'squad_milestone'
      and (
        case p_scope
          -- Squad: only for members of that squad.
          when 'squad' then fe.squad_id = p_squad_id
            and exists (
              select 1 from public.squad_members m
              where m.squad_id = p_squad_id and m.user_id = v.id
            )
          when 'global' then public.feed_event_is_global(fe.event_type, fe.metadata)
          when 'following' then exists (
            select 1 from public.follows f
            where f.follower_id = v.id and f.followed_id = fe.user_id
          )
          else false
        end
      )
      -- Every scope: a row from a squad you are not in shows only when it is
      -- meant for everyone. Following someone does not open their squad.
      and (
        fe.user_id = v.id
        or public.feed_event_is_global(fe.event_type, fe.metadata)
        or (fe.squad_id is not null and exists (
          select 1 from public.squad_members m
          where m.squad_id = fe.squad_id and m.user_id = v.id
        ))
      )
      -- Blocks are applied here, in the database. Blocking in the client would
      -- still deliver the blocked activity to the device.
      and not exists (
        select 1 from public.user_blocks b
        where b.blocker_id = v.id and b.blocked_id = fe.user_id
      )
      and not exists (
        select 1 from public.feed_reports r
        where r.reporter_id = v.id and r.event_id = fe.id
      )
    order by fe.created_at desc
    limit least(greatest(coalesce(p_limit, 30), 1), 100)
  ),
  ranked as (
  select
    s.id, s.user_id, s.event_type, s.problem_title, s.problem_slug, s.difficulty,
    s.squad_id, s.object_type, s.object_id, s.metadata, s.created_at,
    public.feed_usefulness(s) as usefulness,
    -- Recency: a post's usefulness decays over days so the feed stays live
    -- without discarding a genuinely useful resource. 7-day half-life-ish
    -- curve via exp(-age_hours / 168).
    public.feed_usefulness(s) * exp(-greatest(extract(epoch from (now() - s.created_at)) / 3600, 0) / 168)
    -- Squad events keep a flat floor so a fresh squad is never empty (§50).
    + case when p_scope = 'squad' then 0.5 else 0 end
    as score
  from scoped s
  )
  select r.id, r.user_id, r.event_type, r.problem_title, r.problem_slug, r.difficulty,
         case when p_scope = 'squad' then r.squad_id end, r.object_type, r.object_id, r.metadata, r.created_at, r.usefulness, r.score
  from ranked r
  -- Squad is chronological (§19: "Activity, mostly chronological"): the
  -- people you chose, newest first. Other scopes rank by score.
  order by case when p_scope = 'squad' then 0 else r.score end desc, r.created_at desc
$function$;
revoke all on function public.get_ranked_feed(text, uuid, uuid, integer) from public, anon, authenticated;
grant execute on function public.get_ranked_feed(text, uuid, uuid, integer) to authenticated, service_role;
