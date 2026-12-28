-- A question list can be shared with one squad its maker is in.
--
-- The squad and the maker together must be a row in squad_members, so leaving the
-- squad, or being removed from it, ends the sharing by itself. It can be run twice.

alter table public.custom_lists add column if not exists squad_id uuid;

alter table public.custom_lists drop constraint if exists custom_lists_shared_by_member;
alter table public.custom_lists add constraint custom_lists_shared_by_member
  foreign key (squad_id, created_by) references public.squad_members (squad_id, user_id)
  on delete set null (squad_id);

create index if not exists custom_lists_squad_id_idx on public.custom_lists (squad_id) where squad_id is not null;

-- A deleted account takes its lists with it. They used to stay, with no owner.
alter table public.custom_lists drop constraint if exists custom_lists_created_by_fkey;
alter table public.custom_lists add constraint custom_lists_created_by_fkey
  foreign key (created_by) references public.profiles (id) on delete cascade;

-- The list's questions follow this policy too (20261231000003_privacy_lock.sql).
-- Changing and deleting stay with the maker.
drop policy if exists "Lists readable when ready-made or yours" on public.custom_lists;
drop policy if exists "Lists readable when ready-made, yours or your squad's" on public.custom_lists;
create policy "Lists readable when ready-made, yours or your squad's" on public.custom_lists
  for select to authenticated
  using (
    is_curated
    or (select auth.uid()) = created_by
    or exists (
      select 1 from public.squad_members m
      where m.squad_id = custom_lists.squad_id and m.user_id = (select auth.uid())
    )
  );

-- As it was, and members of the squad it is shared with also learn which squad
-- and who shared it. Anyone else with the link still doesn't.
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
      'squad', (
        select jsonb_build_object('id', s.id, 'name', s.name, 'by', p.username)
        from public.squads s
        join public.squad_members m on m.squad_id = s.id and m.user_id = (select auth.uid())
        join public.profiles p on p.id = l.created_by
        where s.id = l.squad_id)),
    'problems', (
      select coalesce(jsonb_agg(to_jsonb(p) order by p.order_index), '[]')
      from public.list_problems p where p.list_id = l.id))
  from public.custom_lists l
  where l.slug = p_slug and (select auth.uid()) is not null
$$;
revoke all on function public.list_by_link(text) from public, anon, authenticated;
grant execute on function public.list_by_link(text) to authenticated;
