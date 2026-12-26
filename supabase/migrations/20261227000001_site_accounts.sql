-- Accounts on other sites that their owner has proved, and what they solved there.
--
-- A row in site_accounts means its owner put our one-time code in their public
-- profile on that site (/api/connect), so unlike a typed-in name it can count
-- in front of other people. Only the server writes here. People see only their
-- own rows; what others may see comes through functions that check first.
-- Disconnecting deletes the account row, and its solves go with it.

create table if not exists public.site_accounts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  site text not null check (site in ('codeforces', 'atcoder', 'github')),
  handle text not null check (handle ~ '^[A-Za-z0-9_.-]{1,40}$'),
  rating int,
  max_rating int,
  connected_at timestamptz not null default now(),
  -- When its solves were last read. Null until that has worked once.
  synced_at timestamptz,
  primary key (user_id, site)
);

create unique index if not exists site_accounts_one_owner on public.site_accounts (site, lower(handle));

create table if not exists public.site_solves (
  user_id uuid not null,
  site text not null,
  -- The key in lib/platforms.ts: codeforces-4-a, atcoder-abc086-a.
  question_key text not null check (question_key ~ '^[a-z0-9-]{1,80}$'),
  -- Null while the site hasn't rated the question.
  level text check (level in ('Easy', 'Medium', 'Hard')),
  -- The first accepted answer, by the site's own clock.
  solved_at timestamptz not null,
  primary key (user_id, question_key),
  foreign key (user_id, site) references public.site_accounts (user_id, site) on delete cascade
);

create index if not exists site_solves_user_day_idx on public.site_solves (user_id, solved_at desc);
create index if not exists site_solves_account_idx on public.site_solves (user_id, site);

alter table public.site_accounts enable row level security;
alter table public.site_solves enable row level security;

drop policy if exists "Own site accounts readable" on public.site_accounts;
create policy "Own site accounts readable" on public.site_accounts
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Own site accounts deletable" on public.site_accounts;
create policy "Own site accounts deletable" on public.site_accounts
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Own site solves readable" on public.site_solves;
create policy "Own site solves readable" on public.site_solves
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.site_accounts, public.site_solves from public, anon, authenticated;
grant select, delete on public.site_accounts to authenticated;
grant select on public.site_solves to authenticated;
grant all on public.site_accounts, public.site_solves to service_role;

-- The owner is whoever last proved it. Anyone else holding the name loses it,
-- and so does an older name of your own; their solves go by cascade. Returns
-- how many other people lost it.
create or replace function public.claim_site_account(p_user_id uuid, p_site text, p_handle text, p_rating int, p_max_rating int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_released int;
begin
  delete from public.site_accounts
   where site = p_site and lower(handle) = lower(p_handle) and user_id <> p_user_id;
  get diagnostics v_released = row_count;

  delete from public.site_accounts
   where site = p_site and user_id = p_user_id and lower(handle) <> lower(p_handle);

  insert into public.site_accounts (user_id, site, handle, rating, max_rating)
  values (p_user_id, p_site, p_handle, p_rating, p_max_rating)
  on conflict (user_id, site) do update
    set handle = excluded.handle, rating = excluded.rating, max_rating = excluded.max_rating;
  return v_released;
end $$;

-- Saves one read of an account: its rating, a new spelling of its name (sites
-- let people rename), and its solves as [{key, level, at}]. Null solves mean
-- they couldn't be read this time. Returns how many are new. Does nothing if
-- the account was disconnected or changed while the site was being read. If the
-- new name already belongs to someone here, they proved it later, so it's theirs.
create or replace function public.save_site_read(
  p_user_id uuid, p_site text, p_handle text, p_new_handle text, p_rating int, p_max_rating int, p_solves jsonb
)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new int;
begin
  delete from public.site_accounts a
   where a.user_id = p_user_id and a.site = p_site and a.handle = p_handle
     and exists (
       select 1 from public.site_accounts o
       where o.site = p_site and lower(o.handle) = lower(p_new_handle) and o.user_id <> p_user_id
     );

  update public.site_accounts
     set handle = p_new_handle,
         rating = p_rating,
         max_rating = p_max_rating,
         synced_at = case when p_solves is null then synced_at else now() end
   where user_id = p_user_id and site = p_site and handle = p_handle;
  if not found or p_solves is null then
    return 0;
  end if;

  with saved as (
    insert into public.site_solves as s (user_id, site, question_key, level, solved_at)
    select distinct on (r.key) p_user_id, p_site, r.key, r.level, least(r.at, now())
    from jsonb_to_recordset(p_solves) as r(key text, level text, at timestamptz)
    order by r.key, r.at
    on conflict (user_id, question_key) do update
      set solved_at = least(s.solved_at, excluded.solved_at),
          level = coalesce(excluded.level, s.level)
      where excluded.solved_at < s.solved_at or coalesce(excluded.level, s.level) is distinct from s.level
    returning (xmax = 0) as is_new
  )
  select count(*) filter (where is_new) into v_new from saved;
  return v_new;
end $$;

revoke all on function public.claim_site_account(uuid, text, text, int, int) from public, anon, authenticated;
revoke all on function public.save_site_read(uuid, text, text, text, int, int, jsonb) from public, anon, authenticated;
grant execute on function public.claim_site_account(uuid, text, text, int, int) to service_role;
grant execute on function public.save_site_read(uuid, text, text, text, int, int, jsonb) to service_role;

-- Same function as 20261223000002_external_solves.sql, with days from site_solves added.
create or replace function public.my_streak()
returns table (current_streak int, best_streak int, solved_today boolean)
language sql
stable
security definer
set search_path = public
as $$
  with days as (
    select (e.created_at at time zone 'Asia/Kolkata')::date as d
    from public.problem_events e
    where e.user_id = (select auth.uid())
      and e.kind in ('solved', 'revisited')
      and coalesce(e.metadata->>'imported', 'false') <> 'true'
    union
    select (x.created_at at time zone 'Asia/Kolkata')::date
    from public.external_solves x
    where x.user_id = (select auth.uid())
    union
    select (s.solved_at at time zone 'Asia/Kolkata')::date
    from public.site_solves s
    where s.user_id = (select auth.uid())
  ),
  today as (
    select (now() at time zone 'Asia/Kolkata')::date as t
  ),
  -- Consecutive days share d - row_number(): each group is one run.
  runs as (
    select max(d) as last_day, count(*)::int as len
    from (select d, d - (row_number() over (order by d))::int as grp from days) x
    group by grp
  )
  select
    coalesce((select r.len from runs r, today where r.last_day >= today.t - 1 order by r.last_day desc limit 1), 0),
    coalesce((select max(len) from runs), 0),
    exists (select 1 from days, today where days.d = today.t)
$$;

revoke all on function public.my_streak() from public, anon;
grant execute on function public.my_streak() to authenticated;
