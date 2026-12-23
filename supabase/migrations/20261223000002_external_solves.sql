-- Questions solved on other sites (GeeksforGeeks, Codeforces, HackerRank...).
--
-- Self-reported: nobody can check them, so they're visible only to the person
-- who logged them and never reach a leaderboard, a squad or the feed. They do
-- count as practice for that person's own streak (my_streak, below).
--
-- Clients may set only the four columns granted here. user_id and created_at
-- come from the defaults, so a solve can't be logged for someone else or on a
-- past day to repair a streak.

create table if not exists public.external_solves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  platform text not null check (platform in
    ('geeksforgeeks', 'codeforces', 'codechef', 'hackerrank', 'hackerearth', 'atcoder', 'cses', 'spoj', 'interviewbit', 'code360', 'other')),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  url text check (char_length(url) <= 500 and url ~ '^https://[^[:space:]]+$'),
  difficulty text check (difficulty in ('Easy', 'Medium', 'Hard')),
  created_at timestamptz not null default now(),
  unique (user_id, url)
);

create index if not exists external_solves_user_created_idx on public.external_solves (user_id, created_at desc);

alter table public.external_solves enable row level security;

drop policy if exists "Own external solves readable" on public.external_solves;
create policy "Own external solves readable" on public.external_solves
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Own external solves insertable" on public.external_solves;
create policy "Own external solves insertable" on public.external_solves
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Own external solves deletable" on public.external_solves;
create policy "Own external solves deletable" on public.external_solves
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.external_solves from public, anon, authenticated;
grant select, delete on public.external_solves to authenticated;
grant insert (platform, title, url, difficulty) on public.external_solves to authenticated;

-- Nobody solves 50 questions a day; this stops a script filling the table.
create or replace function public.limit_external_solves()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if (select count(*) from public.external_solves
      where user_id = new.user_id and created_at > now() - interval '1 day') >= 50 then
    raise exception 'Daily limit reached' using errcode = '54000';
  end if;
  return new;
end
$$;

drop trigger if exists limit_external_solves on public.external_solves;
create trigger limit_external_solves before insert on public.external_solves
  for each row execute function public.limit_external_solves();

-- Same function as 20261114000005_my_streak.sql, with days from external_solves added.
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
