-- Question lists: questions from any site, sharing with several squads, and an
-- alert when one is shared. It can be run twice.

-- 1. A question that isn't in our library keeps its own link.
alter table public.list_problems add column if not exists url text;
alter table public.list_problems drop constraint if exists list_problems_url_check;
alter table public.list_problems add constraint list_problems_url_check
  check (char_length(url) <= 500 and url ~ '^https://[^[:space:]]+$');

-- 2. One row for each squad a list is shared with. Both keys hold the person who
-- shared it: only a list's maker can share it, only with a squad they are in, and
-- leaving the squad, or being removed from it, ends the sharing by itself.
create unique index if not exists custom_lists_id_created_by_key on public.custom_lists (id, created_by);

create table if not exists public.list_squads (
  list_id uuid not null,
  squad_id uuid not null,
  shared_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (list_id, squad_id),
  constraint list_squads_own_list foreign key (list_id, shared_by)
    references public.custom_lists (id, created_by) on delete cascade,
  constraint list_squads_member foreign key (squad_id, shared_by)
    references public.squad_members (squad_id, user_id) on delete cascade
);
create index if not exists list_squads_member_idx on public.list_squads (squad_id, shared_by);

alter table public.list_squads enable row level security;
revoke all on public.list_squads from public, anon, authenticated;
grant select, delete on public.list_squads to authenticated;
grant insert (list_id, squad_id) on public.list_squads to authenticated;

drop policy if exists "Shares readable by the squad" on public.list_squads;
create policy "Shares readable by the squad" on public.list_squads
  for select to authenticated
  using (
    (select auth.uid()) = shared_by
    or exists (
      select 1 from public.squad_members m
      where m.squad_id = list_squads.squad_id and m.user_id = (select auth.uid())
    )
  );
drop policy if exists "Makers share their lists" on public.list_squads;
create policy "Makers share their lists" on public.list_squads
  for insert to authenticated with check ((select auth.uid()) = shared_by);
drop policy if exists "Makers stop sharing their lists" on public.list_squads;
create policy "Makers stop sharing their lists" on public.list_squads
  for delete to authenticated using ((select auth.uid()) = shared_by);

drop policy if exists "Lists readable when ready-made, yours or your squad's" on public.custom_lists;
create policy "Lists readable when ready-made, yours or your squad's" on public.custom_lists
  for select to authenticated
  using (
    is_curated
    or (select auth.uid()) = created_by
    or exists (
      select 1 from public.list_squads s
      join public.squad_members m on m.squad_id = s.squad_id
      where s.list_id = custom_lists.id and m.user_id = (select auth.uid())
    )
  );

-- The one-squad column from 20270101000005 moves into the table and goes.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'custom_lists' and column_name = 'squad_id') then
    execute 'insert into public.list_squads (list_id, squad_id, shared_by)
             select id, squad_id, created_by from public.custom_lists where squad_id is not null
             on conflict do nothing';
  end if;
end $$;
alter table public.custom_lists drop constraint if exists custom_lists_shared_by_member;
alter table public.custom_lists drop column if exists squad_id;

-- As it was, with every squad you share with its maker instead of the one.
-- Anyone else with the link still isn't told a squad or a name.
create or replace function public.list_by_link(p_slug text)
returns jsonb
language sql stable security definer set search_path to 'public'
as $$
  select jsonb_build_object(
    'list', jsonb_build_object(
      'id', l.id, 'slug', l.slug, 'title', l.title, 'emoji', l.emoji, 'description', l.description,
      'is_curated', coalesce(l.is_curated, false),
      'created_by', case when l.created_by = (select auth.uid()) then l.created_by end,
      'created_at', l.created_at,
      'squads', (
        select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'by', p.username) order by s.name, s.id), '[]')
        from public.list_squads ls
        join public.squads s on s.id = ls.squad_id
        join public.squad_members m on m.squad_id = s.id and m.user_id = (select auth.uid())
        join public.profiles p on p.id = ls.shared_by
        where ls.list_id = l.id)),
    'problems', (
      select coalesce(jsonb_agg(to_jsonb(p) order by p.order_index), '[]')
      from public.list_problems p where p.list_id = l.id))
  from public.custom_lists l
  where l.slug = p_slug and (select auth.uid()) is not null
$$;
revoke all on function public.list_by_link(text) from public, anon, authenticated;
grant execute on function public.list_by_link(text) to authenticated;

-- 3. The squad gets an alert when a list is shared.
alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('challenge', 'challenge_completed', 'goal', 'revenge', 'recap', 'contest', 'nudge', 'list'));

-- One alert a day for each person and list, however many squads they share with
-- its maker and however often it is shared again. Nobody hears from a person they
-- blocked. A person can share 20 times a day.
create or replace function public.notify_list_shared()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (user_id, kind, title, body, deep_link, actor_id, dedupe_key)
  select m.user_id, 'list',
         left(coalesce(p.username, 'Someone') || ' shared a list with ' || s.name, 140),
         left(l.title, 200),
         '/sheets/' || l.slug || '?tab=squad&squad=' || new.squad_id,
         new.shared_by,
         'list:' || new.list_id || ':' || new.squad_id
  from public.squad_members m
  join public.squads s on s.id = m.squad_id
  join public.custom_lists l on l.id = new.list_id
  join public.profiles p on p.id = new.shared_by
  where m.squad_id = new.squad_id and m.user_id <> new.shared_by
    and not exists (
      select 1 from public.user_blocks b
      where b.blocker_id = m.user_id and b.blocked_id = new.shared_by)
    and not exists (
      select 1 from public.notifications n
      where n.user_id = m.user_id and n.kind = 'list'
        and n.dedupe_key like 'list:' || new.list_id || ':%'
        and n.created_at > now() - interval '1 day')
  on conflict do nothing;

  if (select count(distinct dedupe_key) from public.notifications
      where actor_id = new.shared_by and kind = 'list' and created_at > now() - interval '1 day') > 20 then
    raise exception 'Daily limit reached' using errcode = '54000';
  end if;
  return null;
end $$;
revoke all on function public.notify_list_shared() from public, anon, authenticated;

drop trigger if exists notify_list_shared on public.list_squads;
create trigger notify_list_shared after insert on public.list_squads
  for each row execute function public.notify_list_shared();

-- When the sharing ends, its alerts lose the list's name and link. They are kept,
-- not deleted, so that sharing again and again can't send more of them.
create or replace function public.withdraw_list_alerts()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.notifications
  set body = 'It isn''t shared any more.', deep_link = null, read_at = coalesce(read_at, now())
  where kind = 'list' and dedupe_key = 'list:' || old.list_id || ':' || old.squad_id;
  return null;
end $$;
revoke all on function public.withdraw_list_alerts() from public, anon, authenticated;

drop trigger if exists withdraw_list_alerts on public.list_squads;
create trigger withdraw_list_alerts after delete on public.list_squads
  for each row execute function public.withdraw_list_alerts();
