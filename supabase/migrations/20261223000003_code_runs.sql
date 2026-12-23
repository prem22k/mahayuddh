-- How many C++ and Java programs were run today, by each person and by everyone.
--
-- Each run starts a Vercel Sandbox, and the free plan has a fixed number a
-- month for the whole site. The count lives here because a limit kept in one
-- server's memory resets whenever a new server starts.
--
-- Only the server (service role) reads or writes this. user_id has no foreign
-- key on purpose: deleting an account must not give its runs back. Rows are
-- removed the next day.

create table if not exists public.code_runs (
  user_id uuid not null,
  day date not null default current_date,
  runs integer not null default 1,
  primary key (user_id, day)
);

alter table public.code_runs enable row level security;
revoke all on public.code_runs from public, anon, authenticated;
grant select, insert, update, delete on public.code_runs to service_role;

-- Counts one run. Returns 'ok', or whose limit is reached: 'person' or 'site'.
-- The lock makes runs count one at a time, so no two take the last place.
create or replace function public.take_code_run(p_user uuid, p_person integer, p_site integer)
returns text
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.code_runs'));
  delete from public.code_runs where day < current_date;
  if (select coalesce(sum(runs), 0) from public.code_runs) >= p_site then
    return 'site';
  end if;
  insert into public.code_runs as c (user_id) values (p_user)
  on conflict (user_id, day) do update set runs = c.runs + 1 where c.runs < p_person;
  return case when found then 'ok' else 'person' end;
end;
$$;

revoke all on function public.take_code_run(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.take_code_run(uuid, integer, integer) to service_role;
