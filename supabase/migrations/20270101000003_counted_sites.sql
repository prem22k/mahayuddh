-- Five more sites people can prove and connect. They show how many questions
-- someone solved but not which, so nothing goes into site_solves and they stay
-- out of streaks, points and the leaderboard. Their numbers are for the profile.
alter table public.site_accounts drop constraint site_accounts_site_check;
alter table public.site_accounts add constraint site_accounts_site_check
  check (site in ('codeforces', 'atcoder', 'github', 'codechef', 'hackerrank', 'gfg', 'code360', 'interviewbit'));
-- What the site showed at the last read: SiteStats in lib/siteAccounts.ts. Only the server writes it.
alter table public.site_accounts add column if not exists stats jsonb;
