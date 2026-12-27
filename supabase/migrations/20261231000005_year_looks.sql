-- How many LeetCode names each person looked up today, and everyone together.
--
-- /rewind can show the public year of a name before it is proven. Each look may
-- ask LeetCode, so they are counted here: a limit kept in one server's memory
-- resets whenever a new server starts. The name itself is never written down.
--
-- Only the server (service role) reads or writes this. user_id has no foreign
-- key on purpose: deleting an account must not give its looks back. Rows are
-- removed the next day.

create table if not exists public.year_looks (
  user_id uuid not null,
  day date not null default current_date,
  looks integer not null default 1,
  primary key (user_id, day)
);

alter table public.year_looks enable row level security;
revoke all on public.year_looks from public, anon, authenticated;
grant select, insert, update, delete on public.year_looks to service_role;

-- Counts one look, as take_code_run counts a run. Returns 'ok', or whose limit is reached: 'person' or 'site'.
-- The lock makes looks count one at a time, so no two take the last place.
create or replace function public.take_year_look(p_user uuid, p_person integer, p_site integer)
returns text
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.year_looks'));
  delete from public.year_looks where day < current_date;
  if (select coalesce(sum(looks), 0) from public.year_looks) >= p_site then
    return 'site';
  end if;
  insert into public.year_looks as c (user_id) values (p_user)
  on conflict (user_id, day) do update set looks = c.looks + 1 where c.looks < p_person;
  return case when found then 'ok' else 'person' end;
end;
$$;

revoke all on function public.take_year_look(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.take_year_look(uuid, integer, integer) to service_role;
