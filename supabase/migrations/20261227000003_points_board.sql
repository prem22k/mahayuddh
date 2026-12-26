-- The points board: easy 1, medium 3, hard 5, the same on every site, for
-- solves a site itself confirmed, on the day they were solved, one week at a
-- time (Monday to Sunday in India).
--
-- It only adds. leaderboard(), squad_leaderboard() and the rank snapshots stay,
-- so the page that is live keeps working until the new one replaces it.

-- No column grant on purpose: your college is read and written through the
-- functions below, so nobody can list who typed which one.
alter table public.profiles
  add column if not exists college text
  constraint profiles_college_length check (college is null or char_length(college) between 2 and 80);

-- "VNR VJIET" and "vnr-vjiet" are one college. Letters of any script are kept.
create or replace function public.college_key(p_name text)
returns text
language sql
immutable
set search_path = public
as $$
  select nullif(lower(regexp_replace(coalesce(p_name, ''), '[[:space:][:punct:]]+', '', 'g')), '')
$$;

-- Who is on a board, as the signed-in person sees it. A block in either
-- direction hides people from the wide lists, never from a squad they share.
create or replace function public.board_people(p_scope text, p_squad uuid default null)
returns table (id uuid)
language sql
stable
set search_path = public
as $$
  with me as (
    select p.id, coalesce(p_squad, p.active_squad_id) as squad_id, public.college_key(p.college) as college
    from public.profiles p
    where p.id = (select auth.uid())
  ),
  classmates as (
    select p.id
    from public.profiles p
    join me on public.college_key(p.college) = me.college
    where p_scope = 'college'
  ),
  wide as (
    select p.id from public.profiles p where p_scope = 'global'
    union all
    select c.id from classmates c where (select count(*) from classmates) >= 5
  )
  select m.user_id
  from me
  join public.squad_members m on m.squad_id = me.squad_id
  where p_scope = 'squad'
    and exists (select 1 from public.squad_members x where x.squad_id = me.squad_id and x.user_id = me.id)
  union all
  select w.id
  from wide w
  cross join me
  where not exists (
    select 1 from public.user_blocks b
    where (b.blocker_id = me.id and b.blocked_id = w.id)
       or (b.blocker_id = w.id and b.blocked_id = me.id)
  )
$$;

-- Each question once, the first time a site confirmed it, if that was between
-- the two instants. LeetCode counts only for a name whose owner passed the
-- check. An imported history row has no real day, but it shows the question
-- was solved before, so solving it again gives nothing.
create or replace function public.proven_solves(p_ids uuid[], p_since timestamptz, p_until timestamptz)
returns table (user_id uuid, site text, question_key text, level text, solved_at timestamptz)
language sql
stable
set search_path = public
as $$
  select f.user_id, 'leetcode'::text, f.problem_slug, pr.difficulty, f.created_at
  from (
    select distinct on (e.user_id, e.problem_slug) e.user_id, e.problem_slug, e.created_at
    from public.problem_events e
    join public.profiles p on p.id = e.user_id
    where e.user_id = any(p_ids)
      and p.leetcode_username is not null
      and p.leetcode_verified_at is not null
      and e.kind in ('solved', 'revisited')
      and e.metadata->>'source' = 'leetcode'
      and e.metadata->>'imported' is distinct from 'true'
      and e.created_at >= p_since
      and e.created_at < p_until
      and e.created_at <= now()
    order by e.user_id, e.problem_slug, e.created_at
  ) f
  left join public.problems pr on pr.title_slug = f.problem_slug
  where not exists (
    select 1 from public.problem_events o
    where o.user_id = f.user_id
      and o.problem_slug = f.problem_slug
      and o.kind in ('solved', 'revisited')
      and ((o.metadata->>'source' = 'leetcode' and o.created_at < p_since) or o.metadata->>'imported' = 'true')
  )
  union all
  select s.user_id, s.site, s.question_key, s.level, s.solved_at
  from public.site_solves s
  where s.user_id = any(p_ids)
    and s.site in ('codeforces', 'atcoder')
    and s.solved_at >= p_since
    and s.solved_at < p_until
$$;

-- Points in one week: 'last_week', or anything else for this week. A question
-- its site hasn't rated yet counts as an easy one.
create or replace function public.week_points(p_ids uuid[], p_window text)
returns table (user_id uuid, points int, easy int, medium int, hard int)
language sql
stable
set search_path = public
as $$
  with w as (
    select
      case when p_window = 'last_week' then m.monday - interval '168 hours' else m.monday end as since,
      case when p_window = 'last_week' then m.monday else 'infinity'::timestamptz end as until
    from (select date_trunc('week', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' as monday) m
  )
  select
    s.user_id,
    sum(case s.level when 'Hard' then 5 when 'Medium' then 3 else 1 end)::int,
    (count(*) filter (where coalesce(s.level, 'Easy') = 'Easy'))::int,
    (count(*) filter (where s.level = 'Medium'))::int,
    (count(*) filter (where s.level = 'Hard'))::int
  from w
  cross join lateral public.proven_solves(p_ids, w.since, w.until) s
  group by s.user_id
$$;

revoke all on function public.college_key(text) from public, anon, authenticated;
revoke all on function public.board_people(text, uuid) from public, anon, authenticated;
revoke all on function public.proven_solves(uuid[], timestamptz, timestamptz) from public, anon, authenticated;
revoke all on function public.week_points(uuid[], text) from public, anon, authenticated;

-- p_scope: 'squad' (the active one, or p_squad if you're in it), 'global' or
-- 'college'. A squad shows everyone in it; the wide lists show the first 50
-- people with points. Your own row is always there. Nobody has a place at zero.
create or replace function public.points_board(p_scope text default 'squad', p_window text default 'week', p_squad uuid default null)
returns table (user_id uuid, username text, avatar_url text, points int, easy int, medium int, hard int, place int)
language sql
stable
security definer
set search_path = public
as $$
  with people as (
    select b.id from public.board_people(p_scope, p_squad) b
  ),
  scored as (
    select pe.id,
      coalesce(w.points, 0) as points,
      coalesce(w.easy, 0) as easy,
      coalesce(w.medium, 0) as medium,
      coalesce(w.hard, 0) as hard
    from people pe
    left join public.week_points((select coalesce(array_agg(x.id), '{}'::uuid[]) from people x), p_window) w on w.user_id = pe.id
  ),
  ranked as (
    select s.*,
      case when s.points > 0 then (rank() over (order by s.points desc))::int end as place,
      row_number() over (order by s.points desc, s.id) as n
    from scored s
  )
  select r.id, p.username, p.avatar_url, r.points, r.easy, r.medium, r.hard, r.place
  from ranked r
  join public.profiles p on p.id = r.id
  where r.id = (select auth.uid())
     or p_scope = 'squad'
     or (r.points > 0 and r.n <= 50)
  order by r.points desc, lower(p.username), r.id
$$;

-- Squads against squads: points per member, so a big squad doesn't win by
-- being big. An outsider gets a private squad's name and place, not its id or
-- its size, as in squad_leaderboard().
create or replace function public.squad_points(p_window text default 'week')
returns table (squad_id uuid, name text, avatar_url text, is_public boolean, is_mine boolean, member_count int, value numeric, place int)
language sql
stable
security definer
set search_path = public
as $$
  with members as (
    select m.squad_id, m.user_id
    from public.squad_members m
    join public.squads s on s.id = m.squad_id
    where not s.is_demo
  ),
  scored as (
    select s.id, s.name, s.avatar_url,
      s.visibility = 'public' as is_public,
      coalesce(bool_or(m.user_id = (select auth.uid())), false) as is_mine,
      count(*)::int as members,
      round(coalesce(sum(w.points), 0)::numeric / count(*), 1) as value
    from public.squads s
    join members m on m.squad_id = s.id
    left join public.week_points((select coalesce(array_agg(distinct x.user_id), '{}'::uuid[]) from members x), p_window) w on w.user_id = m.user_id
    group by s.id
  ),
  ranked as (
    select sc.*,
      case when sc.value > 0 then (rank() over (order by sc.value desc))::int end as place,
      row_number() over (order by sc.value desc, sc.id) as n
    from scored sc
    where sc.value > 0 or sc.is_mine
  )
  select
    case when r.is_public or r.is_mine then r.id end,
    r.name, r.avatar_url, r.is_public, r.is_mine,
    case when r.is_public or r.is_mine then r.members end,
    r.value, r.place
  from ranked r
  where (r.n <= 25 or r.is_mine)
    and (select auth.uid()) is not null
  order by r.value desc, lower(r.name)
$$;

-- One list for each site. Every site rates on its own scale, so ratings are
-- never added up or compared across sites, and they give no points.
create or replace function public.site_ratings(p_scope text default 'squad')
returns table (site text, user_id uuid, username text, avatar_url text, rating int, place int)
language sql
stable
security definer
set search_path = public
as $$
  with people as (
    select b.id from public.board_people(p_scope) b
  ),
  rated as (
    select 'leetcode'::text as site, p.id, round(p.contest_rating)::int as rating
    from people pe
    join public.profiles p on p.id = pe.id
    where p.leetcode_username is not null
      and p.leetcode_verified_at is not null
      and p.contest_rating > 0
      and p.contest_attended > 0
    union all
    select a.site, a.user_id, a.rating
    from people pe
    join public.site_accounts a on a.user_id = pe.id
    where a.site in ('codeforces', 'atcoder') and a.rating > 0
  ),
  ranked as (
    select r.*,
      (rank() over (partition by r.site order by r.rating desc))::int as place,
      row_number() over (partition by r.site order by r.rating desc, r.id) as n
    from rated r
  )
  select k.site, k.id, p.username, p.avatar_url, k.rating, k.place
  from ranked k
  join public.profiles p on p.id = k.id
  where k.n <= 10 or k.id = (select auth.uid())
  order by k.site, k.place, lower(p.username)
$$;

-- Your college, and how many people typed the same one, you included.
create or replace function public.my_college()
returns table (college text, people int)
language sql
stable
security definer
set search_path = public
as $$
  select p.college,
    (select count(*) from public.profiles c where public.college_key(c.college) = public.college_key(p.college))::int
  from public.profiles p
  where p.id = (select auth.uid())
$$;

-- An empty name takes you off the list.
create or replace function public.set_my_college(p_college text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := nullif(btrim(regexp_replace(coalesce(p_college, ''), '\s+', ' ', 'g')), '');
begin
  if auth.uid() is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  if v_name is not null and (char_length(v_name) not between 2 and 80 or public.college_key(v_name) is null) then
    raise exception 'Write your college name in 2 to 80 letters.' using errcode = '22023';
  end if;
  update public.profiles set college = v_name where id = auth.uid();
end $$;

revoke all on function public.points_board(text, text, uuid) from public, anon;
revoke all on function public.squad_points(text) from public, anon;
revoke all on function public.site_ratings(text) from public, anon;
revoke all on function public.my_college() from public, anon;
revoke all on function public.set_my_college(text) from public, anon;
grant execute on function public.points_board(text, text, uuid) to authenticated;
grant execute on function public.squad_points(text) to authenticated;
grant execute on function public.site_ratings(text) to authenticated;
grant execute on function public.my_college() to authenticated;
grant execute on function public.set_my_college(text) to authenticated;

-- Every session is written by the server (/api/battles), so a browser only
-- needs to read its own.
revoke insert, update, delete on public.battles from anon, authenticated;

-- Points come from history rows, so only the server may say that a site
-- confirmed one. A browser's own row keeps everything but that label. A feed
-- post is only a post: it keeps the label when a checked session backs it.
create or replace function public.guard_client_evidence_label()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_battle_id uuid;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if not (coalesce(new.metadata->>'source', '') = 'leetcode'
       or coalesce(new.metadata->>'evidence', '') = 'leetcode'
       or coalesce(new.metadata->>'verified', '') in ('true', 'leetcode', 'verified')) then
    return new;
  end if;

  if tg_table_name = 'feed_events' then
    if new.object_type = 'battle' and new.object_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      v_battle_id := new.object_id::uuid;
    end if;
    if v_battle_id is not null and exists (
      select 1 from public.battles b
      where b.id = v_battle_id and b.user_id = new.user_id and b.evidence = 'leetcode'
    ) then
      return new;
    end if;
    if new.problem_slug is not null and exists (
      select 1 from public.battles b
      where b.user_id = new.user_id
        and lower(b.problem_slug) = lower(new.problem_slug)
        and b.evidence = 'leetcode'
        and b.started_at > now() - interval '1 day'
    ) then
      return new;
    end if;
  end if;

  if new.metadata->>'source' = 'leetcode' then
    new.metadata := jsonb_set(new.metadata, '{source}', '"self"');
  end if;
  if new.metadata ? 'evidence' then
    new.metadata := jsonb_set(new.metadata, '{evidence}', '"none"');
  end if;
  if new.metadata ? 'verified' then
    new.metadata := jsonb_set(new.metadata, '{verified}', 'false');
  end if;
  return new;
end $$;

revoke all on function public.guard_client_evidence_label() from public, anon, authenticated;
