-- The contest timetable now covers four sites, so a contest says which one and
-- how long it lasts, and a reminder goes only to people who use that site and
-- haven't turned contest reminders off. Safe to run twice; no row is changed.

alter table public.contests drop constraint if exists contests_platform_check;
alter table public.contests add constraint contests_platform_check
  check (platform in ('leetcode', 'codeforces', 'atcoder', 'codechef', 'other'));
alter table public.contests add column if not exists duration_min int check (duration_min between 1 and 20160);

create or replace function public.notify_contest_reminders(p_within interval default interval '24 hours')
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  sent int;
begin
  -- One per person and contest, however often this runs.
  insert into public.notifications (user_id, kind, title, body, deep_link, dedupe_key)
  select p.id, 'contest', c.title || ' starts soon',
         -- The time itself: "in 20 hours" would be wrong by the time it's read.
         to_char(c.starts_at at time zone 'Asia/Kolkata', 'FMDay FMDD FMMonth, FMHH12:MI am') || '. Even one question is a good result.',
         '/contests', 'contest:' || c.id::text
  from public.contests c
  join public.profiles p on (c.platform = 'leetcode' and p.leetcode_username is not null)
    or exists (select 1 from public.site_accounts a where a.user_id = p.id and a.site = c.platform)
  where c.starts_at > now() and c.starts_at <= now() + p_within
    and not exists (select 1 from public.user_notification_prefs s where s.user_id = p.id and not s.contests)
    -- The unique index only covers unread ones: without this, reading a reminder would bring it back.
    and not exists (
      select 1 from public.notifications n
      where n.user_id = p.id and n.kind = 'contest' and n.dedupe_key = 'contest:' || c.id::text
    )
  on conflict do nothing;
  get diagnostics sent = row_count;
  return sent;
end $$;

revoke all on function public.notify_contest_reminders(interval) from public, anon, authenticated;
grant execute on function public.notify_contest_reminders(interval) to service_role;
