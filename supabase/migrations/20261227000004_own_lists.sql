-- Ready-made lists come from the server: every question picker is filled from
-- them. A list someone makes is theirs, and is never marked ready-made.

drop policy if exists "Users can create custom lists" on public.custom_lists;
create policy "Users can create custom lists" on public.custom_lists
  for insert
  with check ((select auth.uid()) = created_by and is_curated is false);

drop policy if exists "Users can update own custom lists" on public.custom_lists;
create policy "Users can update own custom lists" on public.custom_lists
  for update
  using ((select auth.uid()) = created_by)
  with check ((select auth.uid()) = created_by and is_curated is false);
