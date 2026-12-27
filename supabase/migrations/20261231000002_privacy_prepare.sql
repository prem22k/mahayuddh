-- Functions the app reads through before 20261231000003_privacy_lock.sql.
--
-- Adds functions only, so the version of the app that is live keeps working.
-- Order: this file, then the app, then the lock. It can be run twice.

-- The signed-in person's own profile: OWN_PROFILE_COLUMNS in
-- lib/data/profileColumns.ts. /api/health compares the two.
create or replace function public.my_profile()
returns table (
  id uuid, username text, avatar_url text, streak integer,
  total_easy integer, total_medium integer, total_hard integer, created_at timestamptz,
  leetcode_username text, leetcode_verified_at timestamptz, active_squad_id uuid,
  contest_rating double precision, global_rank integer, contest_attended integer,
  contest_global_rank integer, contest_top_percentage double precision,
  last_synced_at timestamptz, onboarded_at timestamptz, tour_completed_at timestamptz
)
language sql stable security definer set search_path to 'public'
as $$
  select p.id, p.username, p.avatar_url, p.streak,
         p.total_easy, p.total_medium, p.total_hard, p.created_at,
         p.leetcode_username, p.leetcode_verified_at, p.active_squad_id,
         p.contest_rating, p.global_rank, p.contest_attended,
         p.contest_global_rank, p.contest_top_percentage,
         p.last_synced_at, p.onboarded_at, p.tour_completed_at
  from public.profiles p
  where p.id = (select auth.uid())
$$;
revoke all on function public.my_profile() from public, anon, authenticated;
grant execute on function public.my_profile() to authenticated, service_role;

-- One question list and its questions, for whoever has its link. It never says
-- whose list it is, except to the owner.
create or replace function public.list_by_link(p_slug text)
returns jsonb
language sql stable security definer set search_path to 'public'
as $$
  select jsonb_build_object(
    'list', jsonb_build_object(
      'id', l.id, 'slug', l.slug, 'title', l.title, 'emoji', l.emoji, 'description', l.description,
      'is_curated', coalesce(l.is_curated, false),
      'created_by', case when l.created_by = (select auth.uid()) then l.created_by end,
      'created_at', l.created_at),
    'problems', (
      select coalesce(jsonb_agg(to_jsonb(p) order by p.order_index), '[]')
      from public.list_problems p where p.list_id = l.id))
  from public.custom_lists l
  where l.slug = p_slug and (select auth.uid()) is not null
$$;
revoke all on function public.list_by_link(text) from public, anon, authenticated;
grant execute on function public.list_by_link(text) to authenticated;

-- A squad's own posts and discussions, for its members only.
create or replace function public.squad_feed_since(p_squad uuid, p_from timestamptz)
returns setof public.feed_events
language sql stable security definer set search_path to 'public'
as $$
  select e.* from public.feed_events e
  where e.squad_id = p_squad and e.created_at >= p_from
    and exists (select 1 from public.squad_members m where m.squad_id = p_squad and m.user_id = (select auth.uid()))
$$;
revoke all on function public.squad_feed_since(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.squad_feed_since(uuid, timestamptz) to authenticated;

create or replace function public.squad_discussions(p_squad uuid)
returns setof public.discussions
language sql stable security definer set search_path to 'public'
as $$
  select d.* from public.discussions d
  where d.squad_id = p_squad and d.deleted_at is null
    and exists (select 1 from public.squad_members m where m.squad_id = p_squad and m.user_id = (select auth.uid()))
$$;
revoke all on function public.squad_discussions(uuid) from public, anon, authenticated;
grant execute on function public.squad_discussions(uuid) to authenticated;

-- Is this sign-in still open? "Sign out everywhere" and deleting the account
-- both remove it. For our server only.
create or replace function public.session_is_open(p_user uuid, p_session uuid)
returns boolean
language sql stable security definer set search_path to 'public'
as $$
  select exists (
    select 1 from auth.sessions s
    where s.id = p_session and s.user_id = p_user
      and (s.not_after is null or s.not_after > now()))
$$;
revoke all on function public.session_is_open(uuid, uuid) from public, anon, authenticated;
grant execute on function public.session_is_open(uuid, uuid) to service_role;

-- Fail here, not in the app, if this project may not read auth.sessions.
do $$ begin perform public.session_is_open(gen_random_uuid(), gen_random_uuid()); end $$;
