-- Three more sites people can prove and connect. Like the ones before them they
-- don't say which questions someone solved, so their numbers are for the profile.
alter table public.site_accounts drop constraint site_accounts_site_check;
alter table public.site_accounts add constraint site_accounts_site_check
  check (site in ('codeforces', 'atcoder', 'github', 'codechef', 'hackerrank', 'gfg', 'code360', 'interviewbit', 'hackerearth', 'kaggle', 'tensortonic'));
