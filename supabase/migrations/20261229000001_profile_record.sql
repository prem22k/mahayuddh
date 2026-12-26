-- The profile page in one read that obeys what each person lets others see.
-- Nothing ticked by hand is ever in it: solves come from Codeforces, AtCoder,
-- and LeetCode for a name whose owner passed the check.

alter table public.profiles
  add column if not exists hidden_parts text[] not null default array['sites']
  constraint profiles_hidden_parts_known check (hidden_parts <@ array['activity', 'solved', 'patterns', 'ratings', 'sites']);

-- Update only: which parts somebody hides is theirs to know, and the function
-- below tells them. The own-row policy limits who can change it.
grant update (hidden_parts) on public.profiles to authenticated;

-- p_as_others: your own profile the way other people get it. In the answer a
-- null part is hidden; an empty list is shown, with nothing in it.
-- keys, the exact questions, are only for their owner and for our server, which
-- counts them. To anyone else `patterns` says whether that part is shown.
create or replace function public.profile_record(p_user uuid, p_as_others boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_own boolean := coalesce(v_me = p_user, false) and not coalesce(p_as_others, false);
  v_p record;
  v_hide text[];
  v_patterns boolean;
  v_lc boolean;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_from date := (date_trunc('month', v_today::timestamp) - interval '11 months')::date;
  v_days jsonb;
  v_keys jsonb;
  v_solved jsonb;
  v_ratings jsonb;
  v_sites jsonb;
begin
  -- Without a person asking, only the server may: it draws the link preview.
  if v_me is null and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;

  select username, avatar_url, created_at, leetcode_username, leetcode_verified_at,
         total_easy, total_medium, total_hard, contest_rating, contest_attended, hidden_parts
    into v_p
    from public.profiles
   where id = p_user;
  if not found then return null; end if;

  -- Blocked in either direction: as if there is no such person.
  if v_me <> p_user and exists (
    select 1 from public.user_blocks
     where (blocker_id = v_me and blocked_id = p_user)
        or (blocker_id = p_user and blocked_id = v_me)
  ) then
    return null;
  end if;

  v_hide := case when v_own then '{}'::text[] else v_p.hidden_parts end;
  v_patterns := not ('patterns' = any(v_hide));
  v_lc := v_p.leetcode_username is not null and v_p.leetcode_verified_at is not null;

  -- An imported LeetCode solve has no real day, so it counts for the patterns only.
  -- Old syncs didn't mark them, but gave a whole history one instant (lib/rewind.ts).
  with seen as (
    select e.problem_slug as key, true as lc, e.created_at as at,
           e.metadata->>'imported' is distinct from 'true'
             and (e.kind <> 'solved' or count(*) filter (where e.kind = 'solved') over (partition by e.created_at) < 5) as dated
      from public.problem_events e
     where v_lc and e.user_id = p_user
       and e.kind in ('solved', 'revisited')
       and e.metadata->>'source' = 'leetcode'
    union all
    select s.question_key, false, s.solved_at, true
      from public.site_solves s
     where s.user_id = p_user and s.site in ('codeforces', 'atcoder')
  )
  select
    case when not ('activity' = any(v_hide)) then
      (select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'leetcode', d.lc) order by d.day, d.lc), '[]')
         from (select distinct lc, (at at time zone 'Asia/Kolkata')::date as day from seen where dated) d
        where d.day between v_from and v_today)
    end,
    case when v_patterns and (v_me is null or v_me = p_user) and not coalesce(p_as_others, false) then
      (select coalesce(jsonb_agg(distinct key), '[]') from seen)
    end
    into v_days, v_keys;

  if not ('solved' = any(v_hide)) then
    select coalesce(jsonb_agg(t.r order by t.n), '[]') into v_solved
      from (
        select 1 as n, jsonb_build_object('site', 'leetcode', 'easy', coalesce(v_p.total_easy, 0), 'medium', coalesce(v_p.total_medium, 0),
                                          'hard', coalesce(v_p.total_hard, 0), 'unrated', 0, 'waiting', false) as r
         where v_lc
        union all
        select case a.site when 'codeforces' then 2 else 3 end,
               jsonb_build_object('site', a.site,
                                  'easy', count(*) filter (where s.level = 'Easy'),
                                  'medium', count(*) filter (where s.level = 'Medium'),
                                  'hard', count(*) filter (where s.level = 'Hard'),
                                  'unrated', count(s.question_key) filter (where s.level is null),
                                  'waiting', a.synced_at is null)
          from public.site_accounts a
          left join public.site_solves s on s.user_id = a.user_id and s.site = a.site
         where a.user_id = p_user and a.site in ('codeforces', 'atcoder')
         group by a.site, a.synced_at
      ) t;
  end if;

  if not ('ratings' = any(v_hide)) then
    select coalesce(jsonb_agg(t.r order by t.n), '[]') into v_ratings
      from (
        select 1 as n, jsonb_build_object('site', 'leetcode', 'rating', round(v_p.contest_rating)::int, 'best', null) as r
         where v_lc and v_p.contest_attended > 0 and v_p.contest_rating > 0
        union all
        select case a.site when 'codeforces' then 2 else 3 end, jsonb_build_object('site', a.site, 'rating', a.rating, 'best', a.max_rating)
          from public.site_accounts a
         where a.user_id = p_user and a.site in ('codeforces', 'atcoder') and a.rating > 0
      ) t;
  end if;

  if not ('sites' = any(v_hide)) then
    select coalesce(jsonb_agg(t.r order by t.n), '[]') into v_sites
      from (
        select 1 as n, jsonb_build_object('site', 'leetcode', 'handle', v_p.leetcode_username) as r where v_lc
        union all
        select case a.site when 'codeforces' then 2 else 3 end, jsonb_build_object('site', a.site, 'handle', a.handle)
          from public.site_accounts a
         where a.user_id = p_user and a.site in ('codeforces', 'atcoder')
      ) t;
  end if;

  return jsonb_build_object(
    'name', v_p.username, 'avatar', v_p.avatar_url, 'joined', v_p.created_at,
    'from', v_from, 'today', v_today,
    'days', v_days, 'patterns', v_patterns, 'keys', v_keys, 'solved', v_solved, 'ratings', v_ratings, 'sites', v_sites,
    'hidden', case when v_own then to_jsonb(v_p.hidden_parts) end
  );
end $$;

revoke all on function public.profile_record(uuid, boolean) from public, anon;
grant execute on function public.profile_record(uuid, boolean) to authenticated, service_role;
